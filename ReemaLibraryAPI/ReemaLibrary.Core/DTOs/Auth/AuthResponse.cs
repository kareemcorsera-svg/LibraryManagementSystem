namespace ReemaLibrary.Core.DTOs.Auth;

public sealed class AuthResponse
{
    public string AccessToken   { get; set; } = string.Empty;
    public string RefreshToken  { get; set; } = string.Empty;
    public DateTime ExpiresAt   { get; set; }
    public UserDto  User        { get; set; } = null!;
}

public sealed class UserDto
{
    public int     UserId       { get; set; }
    public string  FullName     { get; set; } = string.Empty;
    public string  Username     { get; set; } = string.Empty;
    public string  Email        { get; set; } = string.Empty;
    public string? PhoneNumber  { get; set; }
    public string? ProfileImage { get; set; }
    public string  RoleName     { get; set; } = string.Empty;
    public int     RoleId       { get; set; }
}
