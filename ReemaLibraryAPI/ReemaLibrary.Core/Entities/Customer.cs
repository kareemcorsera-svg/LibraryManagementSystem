namespace ReemaLibrary.Core.Entities;

public sealed class Customer
{
    public int      CustomerId      { get; init; }
    public string   FullName        { get; set; } = string.Empty;
    public string?  Phone           { get; set; }
    public string?  Email           { get; set; }
    public string?  Address         { get; set; }
    public string   MembershipType  { get; set; } = "new";
    public int      LoyaltyPoints   { get; set; }
    public decimal  TotalPurchases  { get; set; }
    public bool     IsActive        { get; set; }
    public DateTime CreatedAt       { get; init; }
}
