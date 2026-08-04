using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using ReemaLibrary.API.Middleware;
using ReemaLibrary.Infrastructure;
using Serilog;

// ── Serilog bootstrap ────────────────────────────────────────
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    var builder = WebApplication.CreateBuilder(args);

    // ── Serilog ──────────────────────────────────────────────
    builder.Host.UseSerilog((ctx, lc) => lc
        .ReadFrom.Configuration(ctx.Configuration)
        .WriteTo.Console());

    // ── Services ─────────────────────────────────────────────
    var services = builder.Services;
    var config   = builder.Configuration;

    // Infrastructure (Repos, Services, JWT)
    services.AddInfrastructure();

    // Rate limiting — protect login from brute force
    services.AddRateLimiter(opt =>
    {
        opt.AddFixedWindowLimiter("LoginPolicy", o =>
        {
            o.PermitLimit         = 10;
            o.Window              = TimeSpan.FromMinutes(1);
            o.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
            o.QueueLimit          = 0;
        });
        opt.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
        opt.OnRejected = async (ctx, _) =>
        {
            ctx.HttpContext.Response.ContentType = "application/json";
            await ctx.HttpContext.Response.WriteAsync(
                """{"success":false,"message":"طلبات كثيرة جداً. حاول مجدداً بعد دقيقة.","errors":[]}""");
        };
    });

    // Controllers
    services.AddControllers();

    // CORS — allow all origins in development
    services.AddCors(opt => opt.AddPolicy("FrontendPolicy", p => p
        .SetIsOriginAllowed(_ => true)  // Allow any origin in development
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials()));         // needed for HttpOnly cookie

    // JWT Authentication
    var jwtSecret = config["Jwt:Secret"]
        ?? throw new InvalidOperationException("Jwt:Secret is not configured.");

    services
        .AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme    = JwtBearerDefaults.AuthenticationScheme;
        })
        .AddJwtBearer(options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
                ValidateIssuer           = true,
                ValidIssuer              = config["Jwt:Issuer"],
                ValidateAudience         = true,
                ValidAudience            = config["Jwt:Audience"],
                ValidateLifetime         = true,
                ClockSkew                = TimeSpan.Zero,    // strict expiry
            };

            // Return 401 JSON instead of redirect
            options.Events = new JwtBearerEvents
            {
                OnChallenge = ctx =>
                {
                    ctx.HandleResponse();
                    ctx.Response.StatusCode  = 401;
                    ctx.Response.ContentType = "application/json";
                    return ctx.Response.WriteAsync(
                        """{"success":false,"message":"غير مصرح. يرجى تسجيل الدخول.","errors":[]}""");
                },
                OnForbidden = ctx =>
                {
                    ctx.Response.StatusCode  = 403;
                    ctx.Response.ContentType = "application/json";
                    return ctx.Response.WriteAsync(
                        """{"success":false,"message":"ليس لديك صلاحية للوصول.","errors":[]}""");
                }
            };
        });

    services.AddAuthorization();

    // Swagger / OpenAPI
    services.AddEndpointsApiExplorer();
    services.AddSwaggerGen(c =>
    {
        c.SwaggerDoc("v1", new OpenApiInfo
        {
            Title       = "مكتبة ريما — Reema Library API",
            Version     = "v1",
            Description = "نظام إدارة مكتبة ريما — Authentication Module",
            Contact     = new OpenApiContact { Name = "Reema Library", Email = "admin@reema-library.sy" }
        });

        // JWT Bearer in Swagger UI
        c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Name         = "Authorization",
            Type         = SecuritySchemeType.Http,
            Scheme       = "Bearer",
            BearerFormat = "JWT",
            In           = ParameterLocation.Header,
            Description  = "أدخل: Bearer {token}"
        });

        c.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference
                    {
                        Type = ReferenceType.SecurityScheme,
                        Id   = "Bearer"
                    }
                },
                []
            }
        });
    });

    // ── Build ────────────────────────────────────────────────
    var app = builder.Build();

    // ── Middleware pipeline ──────────────────────────────────
    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI(c =>
        {
            c.SwaggerEndpoint("/swagger/v1/swagger.json", "Reema Library API v1");
            c.RoutePrefix = string.Empty; // Swagger at root
        });
    }

    app.UseSerilogRequestLogging();
    app.UseMiddleware<GlobalExceptionMiddleware>();
    app.UseRateLimiter();
    app.UseCors("FrontendPolicy");
    app.UseHttpsRedirection();
    app.UseStaticFiles(); // Serve static files (uploaded images)
    app.UseAuthentication();
    app.UseAuthorization();
    app.MapControllers();

    // Health check
    app.MapGet("/health", () => Results.Ok(new
    {
        status    = "healthy",
        timestamp = DateTime.UtcNow,
        service   = "ReemaLibrary.API"
    }));

    Log.Information("🚀  Reema Library API starting on {Env}", app.Environment.EnvironmentName);
    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application failed to start");
}
finally
{
    Log.CloseAndFlush();
}
