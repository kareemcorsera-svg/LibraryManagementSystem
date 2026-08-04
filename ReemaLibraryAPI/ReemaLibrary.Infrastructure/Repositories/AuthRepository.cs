using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using ReemaLibrary.Core.Entities;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.Infrastructure.Repositories;

public sealed class AuthRepository(IConfiguration config) : IAuthRepository
{
    private readonly string _connStr = config.GetConnectionString("ReemaLibraryDB")
        ?? throw new InvalidOperationException("Connection string 'ReemaLibraryDB' not found.");

    private SqlConnection Conn() => new(_connStr);

    // ── Login ─────────────────────────────────────────────────
    public async Task<User?> GetUserForLoginAsync(string usernameOrEmail)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@UsernameOrEmail", usernameOrEmail, DbType.String, size: 254);
        p.Add("@ResultCode", dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@Message",    dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        var user = await conn.QueryFirstOrDefaultAsync<User>(
            "auth.usp_Login", p, commandType: CommandType.StoredProcedure);

        return p.Get<int>("@ResultCode") == 0 ? user : null;
    }

    // ── Get by ID ─────────────────────────────────────────────
    public async Task<User?> GetUserByIdAsync(int userId)
    {
        await using var conn = Conn();
        return await conn.QueryFirstOrDefaultAsync<User>(
            @"SELECT u.UserId, u.FullName, u.Username, u.Email, u.PhoneNumber,
                     u.PasswordHash, u.PasswordSalt, u.ProfileImage,
                     u.RoleId, r.RoleName, u.IsActive, u.LastLogin, u.CreatedAt, u.UpdatedAt
              FROM auth.Users u
              JOIN auth.Roles r ON r.RoleId = u.RoleId
              WHERE u.UserId = @UserId AND u.IsDeleted = 0",
            new { UserId = userId });
    }

    // ── Register ──────────────────────────────────────────────
    public async Task<int> RegisterAsync(
        string fullName, string username, string email,
        string? phoneNumber, string passwordHash,
        string? passwordSalt, int roleId)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@FullName",     fullName,     DbType.String, size: 150);
        p.Add("@Username",     username,     DbType.String, size: 80);
        p.Add("@Email",        email,        DbType.String, size: 254);
        p.Add("@PhoneNumber",  phoneNumber,  DbType.String, size: 20);
        p.Add("@PasswordHash", passwordHash, DbType.String, size: 256);
        p.Add("@PasswordSalt", passwordSalt, DbType.String, size: 256);
        p.Add("@ProfileImage", null,         DbType.String, size: 500);
        p.Add("@RoleId",       roleId,       DbType.Int32);
        p.Add("@UserId",      dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@ResultCode",  dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@Message",     dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("auth.usp_Register", p, commandType: CommandType.StoredProcedure);

        var code    = p.Get<int>("@ResultCode");
        var message = p.Get<string>("@Message");
        var userId  = p.Get<int>("@UserId");

        return code switch
        {
            0  => userId,
            -1 => throw new InvalidOperationException("اسم المستخدم مستخدم بالفعل."),
            -2 => throw new InvalidOperationException("البريد الإلكتروني مسجّل بالفعل."),
            -3 => throw new InvalidOperationException("الدور المحدد غير موجود."),
            _  => throw new Exception($"خطأ غير متوقع: {message}")
        };
    }

    // ── LastLogin ─────────────────────────────────────────────
    public async Task UpdateLastLoginAsync(int userId)
    {
        await using var conn = Conn();
        await conn.ExecuteAsync(
            "auth.usp_UpdateLastLogin",
            new { UserId = userId, IpAddress = (string?)null },
            commandType: CommandType.StoredProcedure);
    }

    // ── Session ───────────────────────────────────────────────
    public async Task<long> SaveSessionAsync(
        int userId, string tokenHash,
        string? userAgent, string? ipAddress, DateTime expiresAt)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@UserId",    userId,    DbType.Int32);
        p.Add("@TokenHash", tokenHash, DbType.AnsiStringFixedLength, size: 64);
        p.Add("@UserAgent", userAgent, DbType.String, size: 500);
        p.Add("@IpAddress", ipAddress, DbType.String, size: 45);
        p.Add("@ExpiresAt", expiresAt, DbType.DateTime2);
        p.Add("@SessionId", dbType: DbType.Int64, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("auth.usp_SaveSession", p, commandType: CommandType.StoredProcedure);
        return p.Get<long>("@SessionId");
    }

    public async Task<bool> RevokeSessionAsync(string tokenHash)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@TokenHash",  tokenHash, DbType.AnsiStringFixedLength, size: 64);
        p.Add("@ResultCode", dbType: DbType.Int32, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("auth.usp_RevokeSession", p, commandType: CommandType.StoredProcedure);
        return p.Get<int>("@ResultCode") == 0;
    }

    // ── Validate Refresh Token ────────────────────────────────
    public async Task<int?> ValidateRefreshTokenAsync(string tokenHash)
    {
        await using var conn = Conn();
        var userId = await conn.ExecuteScalarAsync<int?>(
            @"SELECT UserId
              FROM auth.UserSessions
              WHERE TokenHash = @TokenHash
                AND IsRevoked = 0
                AND ExpiresAt > SYSUTCDATETIME()",
            new { TokenHash = tokenHash });
        return userId;
    }

    // ── Change Password ───────────────────────────────────────
    public async Task ChangePasswordAsync(int userId, string newPasswordHash, string? newPasswordSalt)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@UserId",          userId,          DbType.Int32);
        p.Add("@NewPasswordHash", newPasswordHash, DbType.String, size: 256);
        p.Add("@NewPasswordSalt", newPasswordSalt, DbType.String, size: 256);
        p.Add("@ResultCode",      dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@Message",         dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("auth.usp_ChangePassword", p, commandType: CommandType.StoredProcedure);

        if (p.Get<int>("@ResultCode") != 0)
            throw new InvalidOperationException(p.Get<string>("@Message"));
    }

    // ── Existence checks ──────────────────────────────────────
    public async Task<bool> UsernameExistsAsync(string username)
    {
        await using var conn = Conn();
        return await conn.ExecuteScalarAsync<int>(
            "SELECT COUNT(1) FROM auth.Users WHERE Username = @Username AND IsDeleted = 0",
            new { Username = username }) > 0;
    }

    public async Task<bool> EmailExistsAsync(string email)
    {
        await using var conn = Conn();
        return await conn.ExecuteScalarAsync<int>(
            "SELECT COUNT(1) FROM auth.Users WHERE Email = @Email AND IsDeleted = 0",
            new { Email = email }) > 0;
    }

    // ── Get Users Count ───────────────────────────────────────
    public async Task<int> GetUsersCountAsync()
    {
        await using var conn = Conn();
        return await conn.ExecuteScalarAsync<int>(
            "SELECT COUNT(1) FROM auth.Users WHERE IsDeleted = 0");
    }

    // ── Password Reset Token ──────────────────────────────────
    public async Task CreateResetTokenAsync(string email, string token, DateTime expiresAt)
    {
        await using var conn = Conn();
        await conn.ExecuteAsync(
            @"INSERT INTO auth.PasswordResetTokens (Email, Token, ExpiresAt, IsUsed)
              VALUES (@Email, @Token, @ExpiresAt, 0)",
            new { Email = email, Token = token, ExpiresAt = expiresAt });
    }

    public async Task<bool> ValidateResetTokenAsync(string token)
    {
        await using var conn = Conn();
        var count = await conn.ExecuteScalarAsync<int>(
            @"SELECT COUNT(1)
              FROM auth.PasswordResetTokens
              WHERE Token = @Token
                AND IsUsed = 0
                AND ExpiresAt > GETDATE()",
            new { Token = token });
        return count > 0;
    }

    public async Task ResetPasswordAsync(string token, string newPasswordHash)
    {
        await using var conn = Conn();
        
        // Get email from token
        var email = await conn.ExecuteScalarAsync<string>(
            "SELECT Email FROM auth.PasswordResetTokens WHERE Token = @Token",
            new { Token = token });

        if (string.IsNullOrEmpty(email))
            throw new InvalidOperationException("Invalid token");

        // Update password
        await conn.ExecuteAsync(
            @"UPDATE auth.Users
              SET PasswordHash = @PasswordHash,
                  UpdatedAt = GETDATE()
              WHERE Email = @Email",
            new { Email = email, PasswordHash = newPasswordHash });

        // Mark token as used
        await conn.ExecuteAsync(
            "UPDATE auth.PasswordResetTokens SET IsUsed = 1 WHERE Token = @Token",
            new { Token = token });
    }
}
