using ReemaLibrary.Core.DTOs.Sales;
using ReemaLibrary.Core.Entities;

namespace ReemaLibrary.Core.Interfaces;

public interface ISaleRepository
{
    Task<(List<Sale> items, int total)> GetSalesAsync(SalesQueryRequest query);
    Task<Sale?> GetSaleByIdAsync(int saleId);
    Task<(int saleId, string invoiceNumber)> CreateSaleAsync(CreateSaleRequest req);
    Task UpdateSaleStatusAsync(int saleId, string status);
    Task RefundSaleAsync(int saleId);
}
