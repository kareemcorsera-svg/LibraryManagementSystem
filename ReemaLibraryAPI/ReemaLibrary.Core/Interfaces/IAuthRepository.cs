using ReemaLibrary.Core.Entities;

namespace ReemaLibrary.Core.Interfaces;

public interface IAuthRepository
{
    Task<User?> GetUserForLoginAsync(string usernameOrEmail);
    Task<User?> GetUserByIdAsync(int userId);
    Task<int> RegisterAsync(
        string fullName, string username, string email,
        string? phoneNumber, string passwordHash,
        string? passwordSalt, int roleId);
    Task UpdateLastLoginAsync(int userId);
    Task<long> SaveSessionAsync(
        int userId, string tokenHash,
        string? userAgent, string? ipAddress, DateTime expiresAt);
    Task<bool> RevokeSessionAsync(string tokenHash);

    /// <summary>Validate a refresh token hash — returns UserId if valid and not expired.</summary>
    Task<int?> ValidateRefreshTokenAsync(string tokenHash);

    Task ChangePasswordAsync(int userId, string newPasswordHash, string? newPasswordSalt);
    Task<bool> UsernameExistsAsync(string username);
    Task<bool> EmailExistsAsync(string email);
    Task<int> GetUsersCountAsync();
    Task CreateResetTokenAsync(string email, string tokenHash, DateTime expiresAt);
    Task<bool> ValidateResetTokenAsync(string tokenHash);
    Task ResetPasswordAsync(string tokenHash, string newPasswordHash);
}
