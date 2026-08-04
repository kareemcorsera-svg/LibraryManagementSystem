namespace ReemaLibrary.Core.Entities;

public sealed class Sale
{
    public int      SaleId         { get; init; }
    public string   InvoiceNumber  { get; set; } = string.Empty;
    public int?     CustomerId     { get; set; }
    public string?  CustomerName   { get; set; }
    public int      EmployeeId     { get; set; }
    public string   EmployeeName   { get; set; } = string.Empty;
    public decimal  Subtotal       { get; set; }
    public decimal  Discount       { get; set; }
    public decimal  Tax            { get; set; }
    public decimal  Total          { get; set; }
    public string   PaymentMethod  { get; set; } = "cash";
    public string   Status         { get; set; } = "completed";
    public string?  Notes          { get; set; }
    public DateTime CreatedAt      { get; init; }
    public List<SaleItem> Items    { get; set; } = [];
}

public sealed class SaleItem
{
    public int      SaleItemId   { get; init; }
    public int      SaleId       { get; set; }
    public int      ProductId    { get; set; }
    public string   ProductName  { get; set; } = string.Empty;
    public string   SKU          { get; set; } = string.Empty;
    public int      Quantity     { get; set; }
    public decimal  UnitPrice    { get; set; }
    public decimal  Discount     { get; set; }
    public decimal  TaxAmount    { get; set; }
    public decimal  Total        { get; set; }
}
