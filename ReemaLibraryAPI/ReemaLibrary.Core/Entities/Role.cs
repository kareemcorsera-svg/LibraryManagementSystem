namespace ReemaLibrary.Core.Entities;

public sealed class Role
{
    public int     RoleId      { get; init; }
    public string  RoleName    { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt  { get; init; }
}
