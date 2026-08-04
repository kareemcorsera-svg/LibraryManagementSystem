using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace ReemaLibrary.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UploadController : ControllerBase
{
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<UploadController> _logger;
    private readonly long _maxFileSize = 5 * 1024 * 1024; // 5MB
    private readonly string[] _allowedExtensions = { ".jpg", ".jpeg", ".png", ".gif", ".webp" };

    public UploadController(IWebHostEnvironment environment, ILogger<UploadController> logger)
    {
        _environment = environment;
        _logger = logger;
    }

    /// <summary>
    /// Upload product image
    /// </summary>
    [HttpPost("product-image")]
    [ProducesResponseType(typeof(UploadResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> UploadProductImage(IFormFile file)
    {
        try
        {
            // Validate file
            if (file == null || file.Length == 0)
                return BadRequest(new { message = "لم يتم اختيار ملف" });

            if (file.Length > _maxFileSize)
                return BadRequest(new { message = $"حجم الملف يجب أن يكون أقل من {_maxFileSize / 1024 / 1024} ميجابايت" });

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!_allowedExtensions.Contains(extension))
                return BadRequest(new { message = "صيغة الملف غير مدعومة. الصيغ المدعومة: jpg, jpeg, png, gif, webp" });

            // Create upload directory if not exists
            var uploadFolder = Path.Combine(_environment.WebRootPath, "uploads", "products");
            if (!Directory.Exists(uploadFolder))
                Directory.CreateDirectory(uploadFolder);

            // Generate unique filename
            var fileName = $"{Guid.NewGuid()}{extension}";
            var filePath = Path.Combine(uploadFolder, fileName);

            // Save file
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Return URL
            var imageUrl = $"/uploads/products/{fileName}";
            _logger.LogInformation("Product image uploaded: {ImageUrl}", imageUrl);

            return Ok(new UploadResponse
            {
                Success = true,
                Message = "تم رفع الصورة بنجاح",
                ImageUrl = imageUrl,
                FileName = fileName
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading product image");
            return StatusCode(500, new { message = "حدث خطأ أثناء رفع الصورة", error = ex.Message });
        }
    }

    /// <summary>
    /// Delete product image
    /// </summary>
    [HttpDelete("product-image")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public IActionResult DeleteProductImage([FromQuery] string imageUrl)
    {
        try
        {
            if (string.IsNullOrEmpty(imageUrl))
                return BadRequest(new { message = "عنوان الصورة مطلوب" });

            // Extract filename from URL
            var fileName = Path.GetFileName(imageUrl);
            var filePath = Path.Combine(_environment.WebRootPath, "uploads", "products", fileName);

            if (System.IO.File.Exists(filePath))
            {
                System.IO.File.Delete(filePath);
                _logger.LogInformation("Product image deleted: {ImageUrl}", imageUrl);
                return Ok(new { success = true, message = "تم حذف الصورة بنجاح" });
            }

            return NotFound(new { message = "الصورة غير موجودة" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting product image");
            return StatusCode(500, new { message = "حدث خطأ أثناء حذف الصورة", error = ex.Message });
        }
    }
}

public class UploadResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
}
