using ReemaLibrary.Core.DTOs.Auth;

namespace ReemaLibrary.Core.Interfaces;

public interface IAuthService
{
    Task<AuthResponse> LoginAsync(LoginRequest request, string? ipAddress, string? userAgent);
    Task<AuthResponse> RegisterAsync(RegisterRequest request);
    Task<AuthResponse> InitialSetupAsync(RegisterRequest request);
    Task LogoutAsync(string refreshToken);
    Task<AuthResponse> RefreshTokenAsync(string refreshToken);
    Task ChangePasswordAsync(int userId, string currentPassword, string newPassword);
    Task RequestPasswordResetAsync(string email);
    Task<bool> ValidateResetTokenAsync(string token);
    Task ResetPasswordAsync(string token, string newPassword);
}
