using System.ComponentModel.DataAnnotations;

namespace ReemaLibrary.Core.DTOs.Suppliers;

public sealed class SupplierDto
{
    public int      SupplierId    { get; set; }
    public string   Name          { get; set; } = string.Empty;
    public string?  ContactPerson { get; set; }
    public string?  Phone         { get; set; }
    public string?  Email         { get; set; }
    public string?  Address       { get; set; }
    public decimal  DebtAmount    { get; set; }
    public string   Status        { get; set; } = "active";
    public List<string> Tags      { get; set; } = [];
    public DateTime CreatedAt     { get; set; }
}

public class CreateSupplierRequest
{
    [Required(ErrorMessage = "اسم المورد مطلوب")]
    [MaxLength(200)]
    public string   Name          { get; set; } = string.Empty;
    [MaxLength(150)]
    public string?  ContactPerson { get; set; }
    [MaxLength(20)]
    public string?  Phone         { get; set; }
    [MaxLength(254)]
    public string?  Email         { get; set; }
    [MaxLength(300)]
    public string?  Address       { get; set; }
    public List<string> Tags      { get; set; } = [];
}

public sealed class UpdateSupplierRequest : CreateSupplierRequest
{
    public string Status { get; set; } = "active";
}

public sealed class SuppliersQueryRequest
{
    public string? Search   { get; set; }
    public string? Status   { get; set; }
    public int     Page     { get; set; } = 1;
    public int     PageSize { get; set; } = 20;
}

public sealed class SuppliersResponse
{
    public List<SupplierDto> Items      { get; set; } = [];
    public int               Total      { get; set; }
    public int               Page       { get; set; }
    public int               PageSize   { get; set; }
    public int               TotalPages => (int)Math.Ceiling((double)Total / PageSize);
}

public sealed class UpdateDebtRequest
{
    public decimal Amount { get; set; } // positive=add, negative=pay
}
