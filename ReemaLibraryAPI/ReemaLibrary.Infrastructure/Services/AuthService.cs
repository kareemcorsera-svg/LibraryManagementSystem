using ReemaLibrary.Core.DTOs.Auth;
using ReemaLibrary.Core.Entities;
using ReemaLibrary.Core.Interfaces;
using Microsoft.Extensions.Configuration;

namespace ReemaLibrary.Infrastructure.Services;

public sealed class AuthService(
    IAuthRepository authRepo,
    IJwtService     jwtService,
    IConfiguration  config) : IAuthService
{
    private readonly int _refreshDays =
        int.Parse(config["Jwt:RefreshTokenExpiryDays"] ?? "30");

    // ── LOGIN ─────────────────────────────────────────────────
    public async Task<AuthResponse> LoginAsync(
        LoginRequest request, string? ipAddress, string? userAgent)
    {
        // 1. Fetch user (SP verifies active + not deleted)
        var user = await authRepo.GetUserForLoginAsync(request.UsernameOrEmail)
            ?? throw new UnauthorizedAccessException("اسم المستخدم أو كلمة المرور غير صحيحة.");

        // 2. Verify password — BCrypt is intentionally slow
        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("اسم المستخدم أو كلمة المرور غير صحيحة.");

        return await IssueTokensAsync(user, ipAddress, userAgent);
    }

    // ── REGISTER ──────────────────────────────────────────────
    public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
    {
        // Hash password before storing
        var hash = BCrypt.Net.BCrypt.HashPassword(request.Password, workFactor: 12);

        var userId = await authRepo.RegisterAsync(
            request.FullName, request.Username, request.Email,
            request.PhoneNumber, hash, null, request.RoleId);

        var user = await authRepo.GetUserByIdAsync(userId)
            ?? throw new Exception("فشل في جلب بيانات المستخدم بعد التسجيل.");

        return await IssueTokensAsync(user, null, null);
    }

    // ── INITIAL SETUP ─────────────────────────────────────────
    /// <summary>
    /// Creates the first Administrator account if no users exist.
    /// This endpoint is only available when the system is empty.
    /// </summary>
    public async Task<AuthResponse> InitialSetupAsync(RegisterRequest request)
    {
        // Check if any users already exist
        var usersCount = await authRepo.GetUsersCountAsync();
        if (usersCount > 0)
            throw new InvalidOperationException("النظام يحتوي على مستخدمين بالفعل. استخدم /register للتسجيل.");

        // Force Administrator role for initial setup
        request.RoleId = 1; // Administrator role

        // Hash password before storing
        var hash = BCrypt.Net.BCrypt.HashPassword(request.Password, workFactor: 12);

        var userId = await authRepo.RegisterAsync(
            request.FullName, request.Username, request.Email,
            request.PhoneNumber, hash, null, request.RoleId);

        var user = await authRepo.GetUserByIdAsync(userId)
            ?? throw new Exception("فشل في جلب بيانات المستخدم بعد التسجيل.");

        return await IssueTokensAsync(user, null, null);
    }

    // ── LOGOUT ────────────────────────────────────────────────
    public async Task LogoutAsync(string refreshToken)
    {
        var hashed = jwtService.HashToken(refreshToken);
        await authRepo.RevokeSessionAsync(hashed);
    }

    // ── REFRESH TOKEN ─────────────────────────────────────────
    public async Task<AuthResponse> RefreshTokenAsync(string rawRefreshToken)
    {
        var hashed = jwtService.HashToken(rawRefreshToken);

        // 1. Validate token exists and is not expired
        var userId = await authRepo.ValidateRefreshTokenAsync(hashed)
            ?? throw new UnauthorizedAccessException(
                "الـ Refresh Token غير صالح أو منتهي الصلاحية. يرجى تسجيل الدخول مجدداً.");

        // 2. Revoke the old token (rotation — one-time use)
        await authRepo.RevokeSessionAsync(hashed);

        // 3. Get fresh user data
        var user = await authRepo.GetUserByIdAsync(userId)
            ?? throw new UnauthorizedAccessException("المستخدم غير موجود.");

        if (!user.IsActive)
            throw new UnauthorizedAccessException("الحساب موقوف مؤقتاً.");

        // 4. Issue new tokens
        return await IssueTokensAsync(user, null, null);
    }

    // ── CHANGE PASSWORD ───────────────────────────────────────
    public async Task ChangePasswordAsync(int userId, string currentPassword, string newPassword)
    {
        var user = await authRepo.GetUserByIdAsync(userId)
            ?? throw new KeyNotFoundException("المستخدم غير موجود.");

        if (!BCrypt.Net.BCrypt.Verify(currentPassword, user.PasswordHash))
            throw new UnauthorizedAccessException("كلمة المرور الحالية غير صحيحة.");

        var newHash = BCrypt.Net.BCrypt.HashPassword(newPassword, workFactor: 12);
        await authRepo.ChangePasswordAsync(userId, newHash, null);
    }

    // ── PRIVATE: Issue access + refresh tokens ────────────────
    private async Task<AuthResponse> IssueTokensAsync(
        User user, string? ipAddress, string? userAgent)
    {
        var (accessToken, expiresAt) = jwtService.GenerateAccessToken(user);
        var rawRefresh    = jwtService.GenerateRefreshToken();
        var hashedRefresh = jwtService.HashToken(rawRefresh);
        var refreshExpiry = DateTime.UtcNow.AddDays(_refreshDays);

        await authRepo.SaveSessionAsync(
            user.UserId, hashedRefresh, userAgent, ipAddress, refreshExpiry);

        await authRepo.UpdateLastLoginAsync(user.UserId);

        return new AuthResponse
        {
            AccessToken  = accessToken,
            RefreshToken = rawRefresh,     // raw — caller puts in HttpOnly cookie
            ExpiresAt    = expiresAt,
            User = new UserDto
            {
                UserId       = user.UserId,
                FullName     = user.FullName,
                Username     = user.Username,
                Email        = user.Email,
                PhoneNumber  = user.PhoneNumber,
                ProfileImage = user.ProfileImage,
                RoleName     = user.RoleName,
                RoleId       = user.RoleId,
            }
        };
    }

    // ── PASSWORD RESET ────────────────────────────────────────
    public async Task RequestPasswordResetAsync(string email)
    {
        // Generate reset token
        var token = Guid.NewGuid().ToString("N");
        var expiresAt = DateTime.UtcNow.AddHours(1);
        
        await authRepo.CreateResetTokenAsync(email, token, expiresAt);
        
        // TODO: Send email with reset link
        // For now, just log the token (in production, send email)
        Console.WriteLine($"Password reset token for {email}: {token}");
    }

    public async Task<bool> ValidateResetTokenAsync(string token)
    {
        return await authRepo.ValidateResetTokenAsync(token);
    }

    public async Task ResetPasswordAsync(string token, string newPassword)
    {
        // Hash the new password
        var hash = BCrypt.Net.BCrypt.HashPassword(newPassword, workFactor: 12);
        
        await authRepo.ResetPasswordAsync(token, hash);
    }
}
