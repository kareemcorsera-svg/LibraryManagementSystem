using System.Net;
using System.Text.Json;
using ReemaLibrary.Core.DTOs.Common;

namespace ReemaLibrary.API.Middleware;

/// <summary>
/// Catches all unhandled exceptions and returns a consistent JSON response.
/// Prevents stack traces leaking to the client in production.
/// </summary>
public sealed class GlobalExceptionMiddleware(
    RequestDelegate next,
    ILogger<GlobalExceptionMiddleware> logger,
    IHostEnvironment env)
{
    private static readonly JsonSerializerOptions _jsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    };

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception on {Method} {Path}",
                context.Request.Method,
                context.Request.Path);

            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception ex)
    {
        context.Response.ContentType = "application/json";

        var (statusCode, message) = ex switch
        {
            UnauthorizedAccessException => (HttpStatusCode.Unauthorized, ex.Message),
            KeyNotFoundException        => (HttpStatusCode.NotFound,     ex.Message),
            InvalidOperationException   => (HttpStatusCode.BadRequest,   ex.Message),
            ArgumentException           => (HttpStatusCode.BadRequest,   ex.Message),
            _                           => (HttpStatusCode.InternalServerError, "حدث خطأ داخلي في الخادم.")
        };

        context.Response.StatusCode = (int)statusCode;

        var errors = env.IsDevelopment()
            ? new List<string> { ex.ToString() }
            : new List<string>();

        var response = ApiResponse.Fail(message, errors);
        var json     = JsonSerializer.Serialize(response, _jsonOpts);

        await context.Response.WriteAsync(json);
    }
}
