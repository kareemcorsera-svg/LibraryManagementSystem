using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ReemaLibrary.Core.DTOs.Common;
using ReemaLibrary.Core.DTOs.Sales;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.API.Controllers;

[ApiController]
[Route("api/sales")]
[Produces("application/json")]
[Authorize]
public sealed class SalesController(ISaleRepository repo) : ControllerBase
{
    // GET /api/sales
    [HttpGet]
    public async Task<IActionResult> GetSales([FromQuery] SalesQueryRequest query)
    {
        var (items, total) = await repo.GetSalesAsync(query);
        return Ok(ApiResponse<SalesResponse>.Ok(new SalesResponse
        {
            Items    = items.Select(MapSale).ToList(),
            Total    = total,
            Page     = query.Page,
            PageSize = query.PageSize,
        }));
    }

    // GET /api/sales/{id}
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetSale(int id)
    {
        var sale = await repo.GetSaleByIdAsync(id);
        if (sale is null) return NotFound(ApiResponse.Fail("الفاتورة غير موجودة"));
        return Ok(ApiResponse<SaleDto>.Ok(MapSale(sale)));
    }

    // POST /api/sales
    [HttpPost]
    public async Task<IActionResult> CreateSale([FromBody] CreateSaleRequest req)
    {
        // Override employee info from JWT — never trust the client
        var idClaim   = User.FindFirst("sub") ?? User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        var nameClaim = User.FindFirst("fullName") ?? User.FindFirst("unique_name") ?? User.FindFirst(System.Security.Claims.ClaimTypes.Name);
        if (idClaim is not null && int.TryParse(idClaim.Value, out var uid))
            req.EmployeeId = uid;
        if (nameClaim is not null && !string.IsNullOrWhiteSpace(nameClaim.Value))
            req.EmployeeName = nameClaim.Value;

        // Guard: empty items list
        if (req.Items is null || req.Items.Count == 0)
            return BadRequest(ApiResponse.Fail("يجب إضافة منتج واحد على الأقل"));

        var (saleId, invoiceNumber) = await repo.CreateSaleAsync(req);
        var sale = await repo.GetSaleByIdAsync(saleId);
        return CreatedAtAction(nameof(GetSale), new { id = saleId },
            ApiResponse<SaleDto>.Ok(MapSale(sale!), $"Sale {invoiceNumber} created successfully"));
    }

    // PATCH /api/sales/{id}/status
    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateSaleStatusRequest req)
    {
        // Validate status values
        var allowed = new[] { "completed", "pending", "refunded", "cancelled" };
        if (!allowed.Contains(req.Status))
            return BadRequest(ApiResponse.Fail($"Invalid status. Allowed: {string.Join(", ", allowed)}"));

        await repo.UpdateSaleStatusAsync(id, req.Status);
        return Ok(ApiResponse.Ok("Sale status updated successfully"));
    }

    // POST /api/sales/{id}/refund — refund sale and restore stock
    [HttpPost("{id:int}/refund")]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> RefundSale(int id)
    {
        try
        {
            await repo.RefundSaleAsync(id);
            var sale = await repo.GetSaleByIdAsync(id);
            return Ok(ApiResponse<SaleDto>.Ok(MapSale(sale!), "Sale refunded — stock restored"));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse.Fail(ex.Message));
        }
    }

    // ── Mapper ────────────────────────────────────────────────
    private static SaleDto MapSale(Core.Entities.Sale s) => new()
    {
        SaleId        = s.SaleId,
        InvoiceNumber = s.InvoiceNumber,
        CustomerId    = s.CustomerId,
        CustomerName  = s.CustomerName,
        EmployeeName  = s.EmployeeName,
        Subtotal      = s.Subtotal,
        Discount      = s.Discount,
        Tax           = s.Tax,
        Total         = s.Total,
        PaymentMethod = s.PaymentMethod,
        Status        = s.Status,
        Notes         = s.Notes,
        CreatedAt     = s.CreatedAt,
        Items         = s.Items.Select(i => new SaleItemDto
        {
            ProductId   = i.ProductId,
            ProductName = i.ProductName,
            SKU         = i.SKU,
            Quantity    = i.Quantity,
            UnitPrice   = i.UnitPrice,
            Discount    = i.Discount,
            TaxAmount   = i.TaxAmount,
            Total       = i.Total,
        }).ToList(),
    };
}
