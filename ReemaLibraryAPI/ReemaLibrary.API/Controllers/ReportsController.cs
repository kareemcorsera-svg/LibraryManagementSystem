using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ReemaLibrary.Core.DTOs.Common;
using ReemaLibrary.Core.DTOs.Reports;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.API.Controllers;

[ApiController]
[Route("api/reports")]
[Produces("application/json")]
[Authorize]
public sealed class ReportsController(IReportRepository repo) : ControllerBase
{
    // GET /api/reports/dashboard
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard()
    {
        var kpis = await repo.GetDashboardKpisAsync();
        return Ok(ApiResponse<DashboardKpiDto>.Ok(kpis));
    }

    // GET /api/reports/sales-trend?days=7
    [HttpGet("sales-trend")]
    public async Task<IActionResult> GetSalesTrend([FromQuery] int days = 7)
    {
        var trend = await repo.GetSalesTrendAsync(days);
        return Ok(ApiResponse<List<SalesTrendDto>>.Ok(trend));
    }

    // GET /api/reports/top-products?topN=10&dateFrom=...&dateTo=...
    [HttpGet("top-products")]
    public async Task<IActionResult> GetTopProducts([FromQuery] ReportsQueryRequest query)
    {
        var products = await repo.GetTopProductsAsync(query.TopN, query.DateFrom, query.DateTo);
        return Ok(ApiResponse<List<TopProductDto>>.Ok(products));
    }

    // GET /api/reports/category-stats
    [HttpGet("category-stats")]
    public async Task<IActionResult> GetCategoryStats([FromQuery] ReportsQueryRequest query)
    {
        var stats = await repo.GetCategoryStatsAsync(query.DateFrom, query.DateTo);
        return Ok(ApiResponse<List<CategoryStatDto>>.Ok(stats));
    }

    // GET /api/reports/inventory
    [HttpGet("inventory")]
    public async Task<IActionResult> GetInventory()
    {
        var report = await repo.GetInventoryReportAsync();
        return Ok(ApiResponse<InventoryReportDto>.Ok(report));
    }

    // GET /api/reports/sales-detailed?dateFrom=...&dateTo=...
    [HttpGet("sales-detailed")]
    public async Task<IActionResult> GetDetailedSalesReport([FromQuery] DetailedReportRequest query)
    {
        var report = await repo.GetDetailedSalesReportAsync(query.DateFrom, query.DateTo);
        return Ok(ApiResponse<DetailedSalesReportDto>.Ok(report));
    }

    // GET /api/reports/profit-loss?dateFrom=...&dateTo=...
    [HttpGet("profit-loss")]
    public async Task<IActionResult> GetProfitLossReport([FromQuery] DetailedReportRequest query)
    {
        var report = await repo.GetProfitLossReportAsync(query.DateFrom, query.DateTo);
        return Ok(ApiResponse<ProfitLossReportDto>.Ok(report));
    }

    // GET /api/reports/employees?dateFrom=...&dateTo=...
    [HttpGet("employees")]
    public async Task<IActionResult> GetEmployeePerformance([FromQuery] DetailedReportRequest query)
    {
        var report = await repo.GetEmployeePerformanceAsync(query.DateFrom, query.DateTo);
        return Ok(ApiResponse<List<EmployeePerformanceDto>>.Ok(report));
    }

    // GET /api/reports/customers-top?topN=10&dateFrom=...&dateTo=...
    [HttpGet("customers-top")]
    public async Task<IActionResult> GetTopCustomers([FromQuery] ReportsQueryRequest query)
    {
        var customers = await repo.GetTopCustomersAsync(query.TopN, query.DateFrom, query.DateTo);
        return Ok(ApiResponse<List<TopCustomerDto>>.Ok(customers));
    }

    // GET /api/reports/low-stock
    [HttpGet("low-stock")]
    public async Task<IActionResult> GetLowStockReport()
    {
        var report = await repo.GetLowStockReportAsync();
        return Ok(ApiResponse<List<LowStockItemDto>>.Ok(report));
    }
}
