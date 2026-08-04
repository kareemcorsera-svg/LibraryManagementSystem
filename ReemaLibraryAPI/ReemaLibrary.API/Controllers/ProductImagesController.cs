using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ReemaLibrary.Core.DTOs.Common;
using ReemaLibrary.Core.DTOs.Products;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.API.Controllers;

/// <summary>Product Images endpoints - إدارة صور المنتج المتعددة</summary>
[ApiController]
[Route("api/products/{productId:int}/images")]
[Produces("application/json")]
[Authorize]
public sealed class ProductImagesController(IProductRepository repo) : ControllerBase
{
    // ── GET /api/products/{productId}/images ─────────────────
    /// <summary>جلب جميع صور المنتج</summary>
    [HttpGet]
    public async Task<IActionResult> GetProductImages(
        int productId,
        [FromQuery] string? type = null)
    {
        var images = await repo.GetProductImagesAsync(productId, type);
        return Ok(ApiResponse<object>.Ok(images));
    }

    // ── POST /api/products/{productId}/images ────────────────
    /// <summary>إضافة صورة جديدة للمنتج</summary>
    [HttpPost]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> AddProductImage(
        int productId,
        [FromBody] AddProductImageRequest request)
    {
        var image = await repo.AddProductImageAsync(productId, request);
        return CreatedAtAction(
            nameof(GetProductImages),
            new { productId },
            ApiResponse<object>.Ok(image, "تم إضافة الصورة بنجاح"));
    }

    // ── PUT /api/products/{productId}/images/{imageId} ───────
    /// <summary>تحديث معلومات صورة المنتج</summary>
    [HttpPut("{imageId:int}")]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> UpdateProductImage(
        int productId,
        int imageId,
        [FromBody] UpdateProductImageRequest request)
    {
        await repo.UpdateProductImageAsync(imageId, request);
        return Ok(ApiResponse.Ok("تم تحديث الصورة بنجاح"));
    }

    // ── DELETE /api/products/{productId}/images/{imageId} ────
    /// <summary>حذف صورة المنتج</summary>
    [HttpDelete("{imageId:int}")]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> DeleteProductImage(
        int productId,
        int imageId,
        [FromQuery] bool hardDelete = false)
    {
        await repo.DeleteProductImageAsync(imageId, hardDelete);
        return Ok(ApiResponse.Ok("تم حذف الصورة"));
    }

    // ── PUT /api/products/{productId}/images/{imageId}/set-main
    /// <summary>تعيين صورة كصورة رئيسية للمنتج</summary>
    [HttpPut("{imageId:int}/set-main")]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> SetMainImage(
        int productId,
        int imageId)
    {
        await repo.SetMainProductImageAsync(imageId);
        return Ok(ApiResponse.Ok("تم تعيين الصورة الرئيسية"));
    }

    // ── PUT /api/products/{productId}/images/reorder ─────────
    /// <summary>إعادة ترتيب صور المنتج</summary>
    [HttpPut("reorder")]
    [Authorize(Roles = "Administrator,Manager")]
    public async Task<IActionResult> ReorderImages(
        int productId,
        [FromBody] ReorderImagesRequest request)
    {
        await repo.ReorderProductImagesAsync(productId, request.ImageIds);
        return Ok(ApiResponse.Ok("تم إعادة ترتيب الصور"));
    }
}
