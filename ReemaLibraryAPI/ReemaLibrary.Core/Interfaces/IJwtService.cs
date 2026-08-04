using ReemaLibrary.Core.Entities;

namespace ReemaLibrary.Core.Interfaces;

public interface IJwtService
{
    /// <summary>Generate a short-lived JWT access token.</summary>
    (string token, DateTime expiresAt) GenerateAccessToken(User user);

    /// <summary>Generate a cryptographically-secure refresh token (raw, not hashed).</summary>
    string GenerateRefreshToken();

    /// <summary>Hash a refresh token with SHA-256 for DB storage.</summary>
    string HashToken(string rawToken);

    /// <summary>Validate an expired/active access token and return the UserId claim.</summary>
    int? ValidateTokenAndGetUserId(string token);
}
