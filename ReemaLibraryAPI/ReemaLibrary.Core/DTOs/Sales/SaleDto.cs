using System.ComponentModel.DataAnnotations;
using System.Xml.Linq;

namespace ReemaLibrary.Core.DTOs.Sales;

public sealed class SaleDto
{
    public int           SaleId        { get; set; }
    public string        InvoiceNumber { get; set; } = string.Empty;
    public int?          CustomerId    { get; set; }
    public string?       CustomerName  { get; set; }
    public string        EmployeeName  { get; set; } = string.Empty;
    public decimal       Subtotal      { get; set; }
    public decimal       Discount      { get; set; }
    public decimal       Tax           { get; set; }
    public decimal       Total         { get; set; }
    public string        PaymentMethod { get; set; } = string.Empty;
    public string        Status        { get; set; } = string.Empty;
    public string?       Notes         { get; set; }
    public DateTime      CreatedAt     { get; set; }
    public List<SaleItemDto> Items     { get; set; } = [];
}

public sealed class SaleItemDto
{
    public int     ProductId   { get; set; }
    public string  ProductName { get; set; } = string.Empty;
    public string  SKU         { get; set; } = string.Empty;
    public int     Quantity    { get; set; }
    public decimal UnitPrice   { get; set; }
    public decimal Discount    { get; set; }
    public decimal TaxAmount   { get; set; }
    public decimal Total       { get; set; }
}

// ── Request: item line ────────────────────────────────────────
public sealed class SaleItemRequest
{
    [Required]
    public int     ProductId { get; set; }
    [Range(1, int.MaxValue)]
    public int     Quantity  { get; set; }
    [Range(0, double.MaxValue)]
    public decimal UnitPrice { get; set; }
    public decimal Discount  { get; set; } = 0;

    // Convert to XML element for the stored procedure
    public XElement ToXElement() => new("Item",
        new XElement("ProductId", ProductId),
        new XElement("Quantity",  Quantity),
        new XElement("UnitPrice", UnitPrice),
        new XElement("Discount",  Discount));
}

// ── Request: create sale ──────────────────────────────────────
public sealed class CreateSaleRequest
{
    public int?     CustomerId    { get; set; }
    public string?  CustomerName  { get; set; }

    [Required(ErrorMessage = "يجب تحديد موظف")]
    public int      EmployeeId    { get; set; }
    public string   EmployeeName  { get; set; } = string.Empty;

    [Required(ErrorMessage = "يجب إضافة منتج واحد على الأقل")]
    [MinLength(1)]
    public List<SaleItemRequest> Items { get; set; } = [];

    public decimal  Discount      { get; set; } = 0;
    public string   PaymentMethod { get; set; } = "cash";
    public string?  Notes         { get; set; }
    public decimal  TaxRate       { get; set; } = 0.15m;

    public string ToItemsXml()
    {
        var xml = new XElement("Items", Items.Select(i => i.ToXElement()));
        return xml.ToString();
    }
}

public sealed class SalesQueryRequest
{
    public string?   Search     { get; set; }
    public string?   Status     { get; set; }
    public DateTime? DateFrom   { get; set; }
    public DateTime? DateTo     { get; set; }
    public int       Page       { get; set; } = 1;
    public int       PageSize   { get; set; } = 20;
}

public sealed class SalesResponse
{
    public List<SaleDto> Items      { get; set; } = [];
    public int           Total      { get; set; }
    public int           Page       { get; set; }
    public int           PageSize   { get; set; }
    public int           TotalPages => (int)Math.Ceiling((double)Total / PageSize);
}

public sealed class UpdateSaleStatusRequest
{
    [Required]
    public string Status { get; set; } = string.Empty;
}
