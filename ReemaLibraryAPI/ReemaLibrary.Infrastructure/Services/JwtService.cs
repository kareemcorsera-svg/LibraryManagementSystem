using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using ReemaLibrary.Core.Entities;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.Infrastructure.Services;

public sealed class JwtService(IConfiguration config) : IJwtService
{
    private readonly string _secret      = config["Jwt:Secret"]      ?? throw new InvalidOperationException("Jwt:Secret missing");
    private readonly string _issuer      = config["Jwt:Issuer"]      ?? "ReemaLibraryAPI";
    private readonly string _audience    = config["Jwt:Audience"]    ?? "ReemaLibraryClient";
    private readonly int    _expMinutes  = int.Parse(config["Jwt:AccessTokenExpiryMinutes"]  ?? "60");

    // ── Access Token ─────────────────────────────────────────
    public (string token, DateTime expiresAt) GenerateAccessToken(User user)
    {
        var key       = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_secret));
        var creds     = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiresAt = DateTime.UtcNow.AddMinutes(_expMinutes);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub,      user.UserId.ToString()),
            new Claim(JwtRegisteredClaimNames.UniqueName, user.Username),
            new Claim(JwtRegisteredClaimNames.Email,    user.Email),
            new Claim(ClaimTypes.Role,                  user.RoleName),
            new Claim("fullName",                       user.FullName),
            new Claim("roleId",                         user.RoleId.ToString()),
            new Claim(JwtRegisteredClaimNames.Jti,      Guid.NewGuid().ToString()),
            new Claim(JwtRegisteredClaimNames.Iat,
                new DateTimeOffset(DateTime.UtcNow).ToUnixTimeSeconds().ToString(),
                ClaimValueTypes.Integer64),
        };

        var token = new JwtSecurityToken(
            issuer:             _issuer,
            audience:           _audience,
            claims:             claims,
            notBefore:          DateTime.UtcNow,
            expires:            expiresAt,
            signingCredentials: creds);

        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAt);
    }

    // ── Refresh Token ─────────────────────────────────────────
    public string GenerateRefreshToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(64);
        return Convert.ToBase64String(bytes);
    }

    // ── Hash for DB storage (SHA-256) ─────────────────────────
    public string HashToken(string rawToken)
    {
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(rawToken));
        return Convert.ToHexString(hash).ToLower(); // 64-char hex
    }

    // ── Validate token (even if expired) — returns UserId ─────
    public int? ValidateTokenAndGetUserId(string token)
    {
        try
        {
            var handler = new JwtSecurityTokenHandler();
            var key     = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_secret));

            handler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey         = key,
                ValidateIssuer           = true,
                ValidIssuer              = _issuer,
                ValidateAudience         = true,
                ValidAudience            = _audience,
                ValidateLifetime         = false, // allow expired for refresh flow
                ClockSkew                = TimeSpan.Zero,
            }, out var validated);

            var jwt    = (JwtSecurityToken)validated;
            var sub    = jwt.Claims.First(c => c.Type == JwtRegisteredClaimNames.Sub).Value;
            return int.Parse(sub);
        }
        catch
        {
            return null;
        }
    }
}
