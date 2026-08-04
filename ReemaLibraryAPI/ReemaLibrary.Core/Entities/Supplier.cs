namespace ReemaLibrary.Core.Entities;

public sealed class Supplier
{
    public int      SupplierId     { get; init; }
    public string   Name           { get; set; } = string.Empty;
    public string?  ContactPerson  { get; set; }
    public string?  Phone          { get; set; }
    public string?  Email          { get; set; }
    public string?  Address        { get; set; }
    public decimal  DebtAmount     { get; set; }
    public string   Status         { get; set; } = "active";
    public string?  Tags           { get; set; }
    public DateTime CreatedAt      { get; init; }

    public List<string> TagList =>
        Tags?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList()
        ?? [];
}
