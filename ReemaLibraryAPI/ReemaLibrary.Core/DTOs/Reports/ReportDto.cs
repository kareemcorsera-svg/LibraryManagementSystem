namespace ReemaLibrary.Core.DTOs.Reports;

public sealed class DashboardKpiDto
{
    public int     TotalProducts      { get; set; }
    public int     OutOfStockProducts { get; set; }
    public int     LowStockProducts   { get; set; }
    public decimal TodaySales         { get; set; }
    public int     TodayInvoices      { get; set; }
    public decimal MonthSales         { get; set; }
    public int     MonthInvoices      { get; set; }
    public decimal LastMonthSales     { get; set; }
    public decimal MonthProfit        { get; set; }
    public int     ActiveCustomers    { get; set; }
    public int     ActiveSuppliers    { get; set; }
    // Calculated
    public double  SalesGrowth => LastMonthSales == 0 ? 0
        : Math.Round(((double)(MonthSales - LastMonthSales) / (double)LastMonthSales) * 100, 1);
}

public sealed class SalesTrendDto
{
    public DateTime SaleDate { get; set; }
    public string   DayName  { get; set; } = string.Empty;
    public decimal  Sales    { get; set; }
    public decimal  Profit   { get; set; }
}

public sealed class TopProductDto
{
    public int     ProductId   { get; set; }
    public string  ProductName { get; set; } = string.Empty;
    public string  SKU         { get; set; } = string.Empty;
    public int     QuantitySold{ get; set; }
    public decimal Revenue     { get; set; }
    public decimal Profit      { get; set; }
}

public sealed class CategoryStatDto
{
    public int     CategoryId   { get; set; }
    public string  CategoryName { get; set; } = string.Empty;
    public decimal Revenue      { get; set; }
    public int     UnitsSold    { get; set; }
    public decimal Percentage   { get; set; }
}

public sealed class InventoryItemDto
{
    public int     ProductId    { get; set; }
    public string  Name         { get; set; } = string.Empty;
    public string  SKU          { get; set; } = string.Empty;
    public string  CategoryName { get; set; } = string.Empty;
    public int     Stock        { get; set; }
    public int     MinStock     { get; set; }
    public string  Unit         { get; set; } = string.Empty;
    public decimal CostPrice    { get; set; }
    public decimal Price        { get; set; }
    public decimal StockValue   { get; set; }
    public string  StockStatus  { get; set; } = string.Empty;
}

public sealed class InventorySummaryDto
{
    public decimal TotalStockValue  { get; set; }
    public int     OutOfStockCount  { get; set; }
    public int     LowStockCount    { get; set; }
    public int     InStockCount     { get; set; }
}

public sealed class InventoryReportDto
{
    public List<InventoryItemDto> Items   { get; set; } = [];
    public InventorySummaryDto    Summary { get; set; } = new();
}

public sealed class ReportsQueryRequest
{
    public DateTime? DateFrom { get; set; }
    public DateTime? DateTo   { get; set; }
    public int       TopN     { get; set; } = 10;
    public int       Days     { get; set; } = 7;
}

public sealed class DetailedReportRequest
{
    public DateTime? DateFrom { get; set; }
    public DateTime? DateTo   { get; set; }
}

// ── Detailed Sales Report ────────────────────────────────────
public sealed class DetailedSalesReportDto
{
    public List<SaleItemDto> Sales       { get; set; } = [];
    public SalesSummaryDto   Summary     { get; set; } = new();
}

public sealed class SaleItemDto
{
    public string   InvoiceNumber { get; set; } = string.Empty;
    public DateTime SaleDate      { get; set; }
    public string   CustomerName  { get; set; } = string.Empty;
    public string   EmployeeName  { get; set; } = string.Empty;
    public decimal  Subtotal      { get; set; }
    public decimal  Discount      { get; set; }
    public decimal  Tax           { get; set; }
    public decimal  Total         { get; set; }
    public string   PaymentMethod { get; set; } = string.Empty;
    public string   Status        { get; set; } = string.Empty;
}

public sealed class SalesSummaryDto
{
    public int     TotalInvoices   { get; set; }
    public decimal TotalSales      { get; set; }
    public decimal TotalDiscount   { get; set; }
    public decimal TotalTax        { get; set; }
    public decimal TotalNet        { get; set; }
    public decimal AverageInvoice  { get; set; }
}

// ── Profit & Loss Report ─────────────────────────────────────
public sealed class ProfitLossReportDto
{
    public decimal TotalRevenue    { get; set; }
    public decimal TotalCost       { get; set; }
    public decimal GrossProfit     { get; set; }
    public decimal TotalDiscount   { get; set; }
    public decimal TotalTax        { get; set; }
    public decimal NetProfit       { get; set; }
    public double  ProfitMargin    { get; set; }
    public int     ItemsSold       { get; set; }
    public int     InvoiceCount    { get; set; }
    public List<CategoryProfitDto> ByCategory { get; set; } = [];
}

public sealed class CategoryProfitDto
{
    public string  CategoryName { get; set; } = string.Empty;
    public decimal Revenue      { get; set; }
    public decimal Cost         { get; set; }
    public decimal Profit       { get; set; }
    public double  Margin       { get; set; }
}

// ── Employee Performance ──────────────────────────────────────
public sealed class EmployeePerformanceDto
{
    public int     UserId         { get; set; }
    public string  EmployeeName   { get; set; } = string.Empty;
    public int     InvoiceCount   { get; set; }
    public decimal TotalSales     { get; set; }
    public decimal TotalProfit    { get; set; }
    public decimal AverageInvoice { get; set; }
    public int     ItemsSold      { get; set; }
}

// ── Top Customers ─────────────────────────────────────────────
public sealed class TopCustomerDto
{
    public int     CustomerId     { get; set; }
    public string  CustomerName   { get; set; } = string.Empty;
    public string  PhoneNumber    { get; set; } = string.Empty;
    public int     PurchaseCount  { get; set; }
    public decimal TotalSpent     { get; set; }
    public decimal AveragePurchase{ get; set; }
    public DateTime LastPurchase  { get; set; }
    public string  MembershipType { get; set; } = string.Empty;
}

// ── Low Stock Report ──────────────────────────────────────────
public sealed class LowStockItemDto
{
    public int     ProductId    { get; set; }
    public string  Name         { get; set; } = string.Empty;
    public string  SKU          { get; set; } = string.Empty;
    public string  CategoryName { get; set; } = string.Empty;
    public int     Stock        { get; set; }
    public int     MinStock     { get; set; }
    public string  Unit         { get; set; } = string.Empty;
    public string  StockStatus  { get; set; } = string.Empty;
    public int     DaysToStockOut { get; set; }
}

