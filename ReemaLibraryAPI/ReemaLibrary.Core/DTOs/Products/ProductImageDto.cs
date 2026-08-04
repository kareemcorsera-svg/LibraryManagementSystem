using System.ComponentModel.DataAnnotations;

namespace ReemaLibrary.Core.DTOs.Products;

/// <summary>صورة المنتج</summary>
public sealed class ProductImageDto
{
    public int      ImageId       { get; set; }
    public int      ProductId     { get; set; }
    public string   ImageUrl      { get; set; } = string.Empty;
    public string   ImageType     { get; set; } = "gallery"; // 'main', 'gallery', 'variant'
    public int      DisplayOrder  { get; set; }
    public string?  AltText       { get; set; }
    public string?  Caption       { get; set; }
    public string?  VariantName   { get; set; }
    public bool     IsActive      { get; set; }
    public DateTime CreatedAt     { get; set; }
    public DateTime UpdatedAt     { get; set; }
}

/// <summary>طلب إضافة صورة منتج</summary>
public sealed class AddProductImageRequest
{
    [Required(ErrorMessage = "رابط الصورة مطلوب")]
    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;

    [Required(ErrorMessage = "نوع الصورة مطلوب")]
    [RegularExpression("^(main|gallery|variant)$", ErrorMessage = "نوع الصورة غير صحيح")]
    public string ImageType { get; set; } = "gallery";

    public int DisplayOrder { get; set; } = 0;

    [MaxLength(200)]
    public string? AltText { get; set; }

    [MaxLength(500)]
    public string? Caption { get; set; }

    [MaxLength(100)]
    public string? VariantName { get; set; }
}

/// <summary>طلب تحديث صورة منتج</summary>
public sealed class UpdateProductImageRequest
{
    [RegularExpression("^(main|gallery|variant)$", ErrorMessage = "نوع الصورة غير صحيح")]
    public string? ImageType { get; set; }

    public int? DisplayOrder { get; set; }

    [MaxLength(200)]
    public string? AltText { get; set; }

    [MaxLength(500)]
    public string? Caption { get; set; }

    [MaxLength(100)]
    public string? VariantName { get; set; }

    public bool? IsActive { get; set; }
}

/// <summary>طلب إعادة ترتيب الصور</summary>
public sealed class ReorderImagesRequest
{
    [Required(ErrorMessage = "قائمة معرفات الصور مطلوبة")]
    public List<int> ImageIds { get; set; } = [];
}
