using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ReemaLibrary.Core.DTOs.Auth;
using ReemaLibrary.Core.DTOs.Common;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.API.Controllers;

/// <summary>
/// Authentication endpoints — Login, Register, Logout, Refresh, Change Password.
/// </summary>
[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public sealed class AuthController(IAuthService authService) : ControllerBase
{
    // ── POST /api/auth/login ─────────────────────────────────
    /// <summary>Authenticate user and receive JWT + Refresh Token.</summary>
    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("LoginPolicy")]
    [ProducesResponseType(typeof(ApiResponse<AuthResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse),               StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        try
        {
            var ip        = HttpContext.Connection.RemoteIpAddress?.ToString();
            var userAgent = Request.Headers.UserAgent.ToString();
            var result    = await authService.LoginAsync(request, ip, userAgent);

            // Store refresh token in HttpOnly cookie (more secure than response body)
            SetRefreshTokenCookie(result.RefreshToken);

            // Return access token in body (no refresh token in body)
            result.RefreshToken = string.Empty;

            return Ok(ApiResponse<AuthResponse>.Ok(result, "تم تسجيل الدخول بنجاح"));
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(ApiResponse.Fail(ex.Message));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponse.Fail("حدث خطأ في الخادم", [ex.Message]));
        }
    }

    // ── POST /api/auth/register ──────────────────────────────
    /// <summary>
    /// Register a new user.
    /// Anyone can register - open registration.
    /// </summary>
    [HttpPost("register")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<AuthResponse>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse),               StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiResponse),               StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        try
        {
            var result = await authService.RegisterAsync(request);
            SetRefreshTokenCookie(result.RefreshToken);
            result.RefreshToken = string.Empty;

            return CreatedAtAction(
                nameof(Login),
                ApiResponse<AuthResponse>.Ok(result, "تم إنشاء الحساب بنجاح"));
        }
        catch (InvalidOperationException ex) when (
            ex.Message.Contains("مستخدم") || ex.Message.Contains("بريد"))
        {
            return Conflict(ApiResponse.Fail(ex.Message));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse.Fail(ex.Message));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponse.Fail("حدث خطأ في الخادم", [ex.Message]));
        }
    }

    // ── POST /api/auth/initial-setup ─────────────────────────
    /// <summary>
    /// Initial system setup - creates first Administrator account.
    /// Only works if no users exist in the system.
    /// </summary>
    [HttpPost("initial-setup")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<AuthResponse>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse),               StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiResponse),               StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> InitialSetup([FromBody] RegisterRequest request)
    {
        try
        {
            var result = await authService.InitialSetupAsync(request);
            SetRefreshTokenCookie(result.RefreshToken);
            result.RefreshToken = string.Empty;

            return CreatedAtAction(
                nameof(Login),
                ApiResponse<AuthResponse>.Ok(result, "تم إنشاء حساب المدير الأول بنجاح"));
        }
        catch (InvalidOperationException ex) when (
            ex.Message.Contains("النظام يحتوي على مستخدمين"))
        {
            return StatusCode(403, ApiResponse.Fail(ex.Message));
        }
        catch (InvalidOperationException ex) when (
            ex.Message.Contains("مستخدم") || ex.Message.Contains("بريد"))
        {
            return Conflict(ApiResponse.Fail(ex.Message));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse.Fail(ex.Message));
        }
        catch (Exception ex)
        {
            return StatusCode(500, ApiResponse.Fail("حدث خطأ في الخادم", [ex.Message]));
        }
    }

    // ── POST /api/auth/logout ────────────────────────────────
    /// <summary>Revoke the current refresh token and clear the cookie.</summary>
    [HttpPost("logout")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Logout()
    {
        var token = Request.Cookies["refreshToken"];
        if (!string.IsNullOrEmpty(token))
            await authService.LogoutAsync(token);

        Response.Cookies.Delete("refreshToken");
        return Ok(ApiResponse.Ok("تم تسجيل الخروج بنجاح"));
    }

    // ── POST /api/auth/refresh ───────────────────────────────
    /// <summary>Issue a new Access Token using the Refresh Token cookie.</summary>
    [HttpPost("refresh")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<AuthResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse),               StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> RefreshToken()
    {
        var token = Request.Cookies["refreshToken"];
        if (string.IsNullOrEmpty(token))
            return Unauthorized(ApiResponse.Fail("لا يوجد Refresh Token."));

        try
        {
            var result = await authService.RefreshTokenAsync(token);
            SetRefreshTokenCookie(result.RefreshToken);
            result.RefreshToken = string.Empty;
            return Ok(ApiResponse<AuthResponse>.Ok(result, "تم تجديد الجلسة بنجاح"));
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(ApiResponse.Fail(ex.Message));
        }
    }

    // ── POST /api/auth/change-password ───────────────────────
    /// <summary>Change password for the currently authenticated user.</summary>
    [HttpPost("change-password")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        try
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)
                           ?? User.FindFirst("sub");
            if (userIdClaim is null || !int.TryParse(userIdClaim.Value, out var userId))
                return Unauthorized(ApiResponse.Fail("جلسة غير صالحة."));

            await authService.ChangePasswordAsync(userId, request.CurrentPassword, request.NewPassword);
            Response.Cookies.Delete("refreshToken");
            return Ok(ApiResponse.Ok("تم تغيير كلمة المرور. يرجى تسجيل الدخول مجدداً."));
        }
        catch (UnauthorizedAccessException ex)
        {
            return BadRequest(ApiResponse.Fail(ex.Message));
        }
    }

    // ── GET /api/auth/me ─────────────────────────────────────
    /// <summary>Return current authenticated user info from JWT claims.</summary>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(ApiResponse<UserDto>), StatusCodes.Status200OK)]
    public IActionResult Me()
    {
        var claims = User.Claims.ToDictionary(c => c.Type, c => c.Value);

        var userDto = new UserDto
        {
            UserId   = int.Parse(claims.GetValueOrDefault("sub", "0")!),
            Username = claims.GetValueOrDefault("unique_name", "")!,
            Email    = claims.GetValueOrDefault("email", "")!,
            FullName = claims.GetValueOrDefault("fullName", "")!,
            RoleName = claims.GetValueOrDefault(System.Security.Claims.ClaimTypes.Role, "")!,
            RoleId   = int.Parse(claims.GetValueOrDefault("roleId", "0")!),
        };

        return Ok(ApiResponse<UserDto>.Ok(userDto));
    }

    // ── Helper: HttpOnly cookie ───────────────────────────────
    private void SetRefreshTokenCookie(string rawToken)
    {
        Response.Cookies.Append("refreshToken", rawToken, new CookieOptions
        {
            HttpOnly  = true,
            Secure    = false,       // Set to true for HTTPS in production
            SameSite  = SameSiteMode.Lax,  // Changed from Strict to Lax for development
            Expires   = DateTimeOffset.UtcNow.AddDays(30),
        });
    }
}

// ── Inline DTO for change password ───────────────────────────
public sealed class ChangePasswordRequest
{
    public string CurrentPassword { get; set; } = string.Empty;
    public string NewPassword     { get; set; } = string.Empty;
}
