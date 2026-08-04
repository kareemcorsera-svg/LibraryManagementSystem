using System.ComponentModel.DataAnnotations;

namespace ReemaLibrary.Core.DTOs.Customers;

public sealed class CustomerDto
{
    public int      CustomerId     { get; set; }
    public string   FullName       { get; set; } = string.Empty;
    public string?  Phone          { get; set; }
    public string?  Email          { get; set; }
    public string?  Address        { get; set; }
    public string   MembershipType { get; set; } = "new";
    public int      LoyaltyPoints  { get; set; }
    public decimal  TotalPurchases { get; set; }
    public bool     IsActive       { get; set; }
    public DateTime CreatedAt      { get; set; }
}

public class CreateCustomerRequest
{
    [Required(ErrorMessage = "اسم العميل مطلوب")]
    [MaxLength(150)]
    public string   FullName       { get; set; } = string.Empty;
    [MaxLength(20)]
    public string?  Phone          { get; set; }
    [MaxLength(254), EmailAddress]
    public string?  Email          { get; set; }
    [MaxLength(300)]
    public string?  Address        { get; set; }
    [MaxLength(20)]
    public string   MembershipType { get; set; } = "new";
}

public sealed class UpdateCustomerRequest : CreateCustomerRequest
{
    public bool IsActive { get; set; } = true;
}

public sealed class CustomersQueryRequest
{
    public string? Search         { get; set; }
    public string? MembershipType { get; set; }
    public int     Page           { get; set; } = 1;
    public int     PageSize       { get; set; } = 20;
}

public sealed class CustomersResponse
{
    public List<CustomerDto> Items      { get; set; } = [];
    public int               Total      { get; set; }
    public int               Page       { get; set; }
    public int               PageSize   { get; set; }
    public int               TotalPages => (int)Math.Ceiling((double)Total / PageSize);
}

public sealed class AddPointsRequest
{
    public int     Points      { get; set; }
    public decimal PurchaseAmt { get; set; } = 0;
}
