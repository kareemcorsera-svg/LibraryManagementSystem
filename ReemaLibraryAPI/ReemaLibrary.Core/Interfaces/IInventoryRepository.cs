using ReemaLibrary.Core.DTOs.Inventory;
using ReemaLibrary.Core.Entities;

namespace ReemaLibrary.Core.Interfaces;

public interface IInventoryRepository
{
    Task<(List<InventoryLog> items, int total)> GetLogsAsync(InventoryLogsQuery query);
    Task AdjustStockAsync(AdjustStockRequest req);
}
