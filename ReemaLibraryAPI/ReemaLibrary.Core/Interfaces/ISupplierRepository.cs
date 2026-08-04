using ReemaLibrary.Core.DTOs.Suppliers;
using ReemaLibrary.Core.Entities;

namespace ReemaLibrary.Core.Interfaces;

public interface ISupplierRepository
{
    Task<(List<Supplier> items, int total)> GetSuppliersAsync(SuppliersQueryRequest query);
    Task<Supplier?> GetSupplierByIdAsync(int id);
    Task<int> CreateSupplierAsync(CreateSupplierRequest req);
    Task UpdateSupplierAsync(int id, UpdateSupplierRequest req);
    Task DeleteSupplierAsync(int id);
    Task UpdateDebtAsync(int id, decimal amount);
}
