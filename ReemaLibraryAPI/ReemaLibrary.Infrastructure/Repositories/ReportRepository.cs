using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using ReemaLibrary.Core.DTOs.Reports;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.Infrastructure.Repositories;

public sealed class ReportRepository(IConfiguration config) : IReportRepository
{
    private readonly string _conn = config.GetConnectionString("ReemaLibraryDB")!;
    private SqlConnection Conn() => new(_conn);

    public async Task<DashboardKpiDto> GetDashboardKpisAsync()
    {
        await using var conn = Conn();
        return await conn.QueryFirstAsync<DashboardKpiDto>(
            "dbo.usp_GetDashboardKPIs", commandType: CommandType.StoredProcedure);
    }

    public async Task<List<SalesTrendDto>> GetSalesTrendAsync(int days = 7)
    {
        await using var conn = Conn();
        var result = await conn.QueryAsync<SalesTrendDto>(
            "dbo.usp_GetSalesTrend", new { Days = days }, commandType: CommandType.StoredProcedure);
        return result.ToList();
    }

    public async Task<List<TopProductDto>> GetTopProductsAsync(int topN = 10, DateTime? from = null, DateTime? to = null)
    {
        await using var conn = Conn();
        var result = await conn.QueryAsync<TopProductDto>(
            "dbo.usp_GetTopProducts",
            new { TopN = topN, DateFrom = from, DateTo = to },
            commandType: CommandType.StoredProcedure);
        return result.ToList();
    }

    public async Task<List<CategoryStatDto>> GetCategoryStatsAsync(DateTime? from = null, DateTime? to = null)
    {
        await using var conn = Conn();
        var result = await conn.QueryAsync<CategoryStatDto>(
            "dbo.usp_GetCategoryStats",
            new { DateFrom = from, DateTo = to },
            commandType: CommandType.StoredProcedure);
        return result.ToList();
    }

    public async Task<InventoryReportDto> GetInventoryReportAsync()
    {
        await using var conn = Conn();
        using var multi = await conn.QueryMultipleAsync(
            "dbo.usp_GetInventoryReport", commandType: CommandType.StoredProcedure);

        var items   = await multi.ReadAsync<InventoryItemDto>();
        var summary = await multi.ReadFirstOrDefaultAsync<InventorySummaryDto>();

        return new InventoryReportDto
        {
            Items   = items.ToList(),
            Summary = summary ?? new InventorySummaryDto(),
        };
    }

    // ── New Detailed Reports ──────────────────────────────────────
    public async Task<DetailedSalesReportDto> GetDetailedSalesReportAsync(DateTime? from = null, DateTime? to = null)
    {
        await using var conn = Conn();
        using var multi = await conn.QueryMultipleAsync(
            "dbo.usp_GetDetailedSalesReport",
            new { DateFrom = from, DateTo = to },
            commandType: CommandType.StoredProcedure);

        var sales   = await multi.ReadAsync<SaleItemDto>();
        var summary = await multi.ReadFirstOrDefaultAsync<SalesSummaryDto>();

        return new DetailedSalesReportDto
        {
            Sales   = sales.ToList(),
            Summary = summary ?? new SalesSummaryDto(),
        };
    }

    public async Task<ProfitLossReportDto> GetProfitLossReportAsync(DateTime? from = null, DateTime? to = null)
    {
        await using var conn = Conn();
        using var multi = await conn.QueryMultipleAsync(
            "dbo.usp_GetProfitLossReport",
            new { DateFrom = from, DateTo = to },
            commandType: CommandType.StoredProcedure);

        var summary = await multi.ReadFirstAsync<ProfitLossReportDto>();
        var byCategory = await multi.ReadAsync<CategoryProfitDto>();
        summary.ByCategory = byCategory.ToList();

        return summary;
    }

    public async Task<List<EmployeePerformanceDto>> GetEmployeePerformanceAsync(DateTime? from = null, DateTime? to = null)
    {
        await using var conn = Conn();
        var result = await conn.QueryAsync<EmployeePerformanceDto>(
            "dbo.usp_GetEmployeePerformance",
            new { DateFrom = from, DateTo = to },
            commandType: CommandType.StoredProcedure);
        return result.ToList();
    }

    public async Task<List<TopCustomerDto>> GetTopCustomersAsync(int topN = 10, DateTime? from = null, DateTime? to = null)
    {
        await using var conn = Conn();
        var result = await conn.QueryAsync<TopCustomerDto>(
            "dbo.usp_GetTopCustomers",
            new { TopN = topN, DateFrom = from, DateTo = to },
            commandType: CommandType.StoredProcedure);
        return result.ToList();
    }

    public async Task<List<LowStockItemDto>> GetLowStockReportAsync()
    {
        await using var conn = Conn();
        var result = await conn.QueryAsync<LowStockItemDto>(
            "dbo.usp_GetLowStockReport",
            commandType: CommandType.StoredProcedure);
        return result.ToList();
    }
}
