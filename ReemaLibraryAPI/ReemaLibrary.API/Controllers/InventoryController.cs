using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ReemaLibrary.Core.DTOs.Common;
using ReemaLibrary.Core.DTOs.Inventory;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.API.Controllers;

[ApiController]
[Route("api/inventory")]
[Produces("application/json")]
[Authorize]
public sealed class InventoryController(IInventoryRepository repo, IProductRepository products) : ControllerBase
{
    // GET /api/inventory/logs
    [HttpGet("logs")]
    public async Task<IActionResult> GetLogs([FromQuery] InventoryLogsQuery query)
    {
        var (items, total) = await repo.GetLogsAsync(query);
        return Ok(ApiResponse<InventoryLogsResponse>.Ok(new InventoryLogsResponse
        {
            Items    = items.Select(l => new InventoryLogDto
            {
                LogId         = l.LogId,
                ProductId     = l.ProductId,
                ProductName   = l.ProductName,
                Type          = l.Type,
                Quantity      = l.Quantity,
                PreviousStock = l.PreviousStock,
                NewStock      = l.NewStock,
                Reason        = l.Reason,
                PerformedBy   = l.PerformedBy,
                CreatedAt     = l.CreatedAt,
            }).ToList(),
            Total    = total,
            Page     = query.Page,
            PageSize = query.PageSize,
        }));
    }

    // GET /api/inventory/products — products with stock status
    [HttpGet("products")]
    public async Task<IActionResult> GetInventoryProducts([FromQuery] string? search, [FromQuery] bool lowStock = false)
    {
        var (items, total) = await products.GetProductsAsync(new Core.DTOs.Products.ProductsQueryRequest
        {
            Search   = search,
            LowStock = lowStock,
            PageSize = 200,
        });
        return Ok(ApiResponse<object>.Ok(new { items, total }));
    }

    // POST /api/inventory/adjust
    [HttpPost("adjust")]
    [Authorize(Roles = "Administrator,Manager,Inventory Manager")]
    public async Task<IActionResult> AdjustStock([FromBody] AdjustStockRequest req)
    {
        try
        {
            // Use username (ASCII) instead of fullName (Arabic) to avoid encoding issues in DB
            var usernameClaim = User.FindFirst("username")
                             ?? User.FindFirst(System.Security.Claims.ClaimTypes.Name)
                             ?? User.FindFirst("unique_name");
            var idClaim = User.FindFirst("sub");
            req.PerformedBy   = usernameClaim?.Value ?? "system";
            req.PerformedById = idClaim is not null && int.TryParse(idClaim.Value, out var uid) ? uid : null;

            await repo.AdjustStockAsync(req);
            return Ok(ApiResponse.Ok("Stock adjusted successfully"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse.Fail(ex.Message));
        }
    }
}
