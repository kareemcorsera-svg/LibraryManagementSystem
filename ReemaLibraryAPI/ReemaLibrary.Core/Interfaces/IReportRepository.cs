using ReemaLibrary.Core.DTOs.Reports;

namespace ReemaLibrary.Core.Interfaces;

public interface IReportRepository
{
    Task<DashboardKpiDto>      GetDashboardKpisAsync();
    Task<List<SalesTrendDto>>  GetSalesTrendAsync(int days = 7);
    Task<List<TopProductDto>>  GetTopProductsAsync(int topN = 10, DateTime? from = null, DateTime? to = null);
    Task<List<CategoryStatDto>> GetCategoryStatsAsync(DateTime? from = null, DateTime? to = null);
    Task<InventoryReportDto>   GetInventoryReportAsync();

    // New detailed reports
    Task<DetailedSalesReportDto>      GetDetailedSalesReportAsync(DateTime? from = null, DateTime? to = null);
    Task<ProfitLossReportDto>         GetProfitLossReportAsync(DateTime? from = null, DateTime? to = null);
    Task<List<EmployeePerformanceDto>> GetEmployeePerformanceAsync(DateTime? from = null, DateTime? to = null);
    Task<List<TopCustomerDto>>        GetTopCustomersAsync(int topN = 10, DateTime? from = null, DateTime? to = null);
    Task<List<LowStockItemDto>>       GetLowStockReportAsync();
}
