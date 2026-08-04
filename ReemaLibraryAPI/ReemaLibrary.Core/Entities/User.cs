namespace ReemaLibrary.Core.Entities;

/// <summary>
/// Maps to auth.Users table in ReemaLibraryDB.
/// </summary>
public sealed class User
{
    public int      UserId       { get; init; }
    public string   FullName     { get; set; } = string.Empty;
    public string   Username     { get; set; } = string.Empty;
    public string   Email        { get; set; } = string.Empty;
    public string?  PhoneNumber  { get; set; }
    public string   PasswordHash { get; set; } = string.Empty;
    public string?  PasswordSalt { get; set; }
    public string?  ProfileImage { get; set; }
    public int      RoleId       { get; set; }
    public string   RoleName     { get; set; } = string.Empty;
    public bool     IsActive     { get; set; }
    public DateTime? LastLogin   { get; set; }
    public DateTime CreatedAt    { get; init; }
    public DateTime UpdatedAt    { get; set; }
}
