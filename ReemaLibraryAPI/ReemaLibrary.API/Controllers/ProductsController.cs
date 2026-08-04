using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ReemaLibrary.Core.DTOs.Common;
using ReemaLibrary.Core.DTOs.Products;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.API.Controllers;

/// <summary>Products & Categories endpoints</summary>
[ApiController]
[Route("api/products")]
[Produces("application/json")]
[Authorize]
public sealed class ProductsController(IProductRepository repo) : ControllerBase
{
    // ── GET /api/products/categories ─────────────────────────
    [HttpGet("categories")]
    [AllowAnonymous]
    public async Task<IActionResult> GetCategories()
    {
        var cats = await repo.GetCategoriesAsync();
        return Ok(ApiResponse<object>.Ok(cats));
    }

    // ── GET /api/products ─────────────────────────────────────
    [HttpGet]
    public async Task<IActionResult> GetProducts([FromQuery] ProductsQueryRequest query)
    {
        var (items, total) = await repo.GetProductsAsync(query);
        var result = new ProductsResponse
        {
            Items    = items.Select(p => MapToDto(p)).ToList(),
            Total    = total,
            Page     = query.Page,
            PageSize = query.PageSize,
        };
        return Ok(ApiResponse<ProductsResponse>.Ok(result));
    }

    // ── GET /api/products/{id} ────────────────────────────────
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetProduct(int id)
    {
        var product = await repo.GetProductByIdAsync(id);
        if (product is null) return NotFound(ApiResponse.Fail("المنتج غير موجود"));
        return Ok(ApiResponse<ProductDto>.Ok(MapToDto(product)));
    }

    // ── POST /api/products ────────────────────────────────────
    [HttpPost]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> CreateProduct([FromBody] CreateProductRequest request)
    {
        var productId = await repo.CreateProductAsync(request);
        var product   = await repo.GetProductByIdAsync(productId);
        return CreatedAtAction(
            nameof(GetProduct),
            new { id = productId },
            ApiResponse<ProductDto>.Ok(MapToDto(product!), "تم إضافة المنتج بنجاح"));
    }

    // ── PUT /api/products/{id} ────────────────────────────────
    [HttpPut("{id:int}")]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> UpdateProduct(int id, [FromBody] UpdateProductRequest request)
    {
        await repo.UpdateProductAsync(id, request);
        return Ok(ApiResponse.Ok("تم تحديث المنتج بنجاح"));
    }

    // ── DELETE /api/products/{id} ─────────────────────────────
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        await repo.DeleteProductAsync(id);
        return Ok(ApiResponse.Ok("تم حذف المنتج"));
    }

    // ── PATCH /api/products/{id}/stock ───────────────────────
    [HttpPatch("{id:int}/stock")]
    [Authorize(Roles = "Administrator,Manager,Inventory Manager")]
    public async Task<IActionResult> UpdateStock(int id, [FromBody] UpdateStockRequest request)
    {
        await repo.UpdateStockAsync(id, request.Quantity);
        return Ok(ApiResponse.Ok("تم تحديث المخزون"));
    }

    // ── Mapper ────────────────────────────────────────────────
    private static ProductDto MapToDto(Core.Entities.Product p) => new()
    {
        ProductId    = p.ProductId,
        Name         = p.Name,
        SKU          = p.SKU,
        Barcode      = p.Barcode,
        CategoryId   = p.CategoryId,
        CategoryName = p.CategoryName,
        Description  = p.Description,
        Price        = p.Price,
        CostPrice    = p.CostPrice,
        Stock        = p.Stock,
        MinStock     = p.MinStock,
        Unit         = p.Unit,
        ImageUrl     = p.ImageUrl,
        StockStatus  = p.StockStatus,
        IsActive     = p.IsActive,
        CreatedAt    = p.CreatedAt,
    };
}

public sealed class UpdateStockRequest
{
    public int Quantity { get; set; } // positive = add, negative = remove
}
