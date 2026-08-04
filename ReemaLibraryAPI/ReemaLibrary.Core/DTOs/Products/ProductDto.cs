using System.ComponentModel.DataAnnotations;

namespace ReemaLibrary.Core.DTOs.Products;

public sealed class ProductDto
{
    public int      ProductId    { get; set; }
    public string   Name         { get; set; } = string.Empty;
    public string   SKU          { get; set; } = string.Empty;
    public string?  Barcode      { get; set; }
    public int      CategoryId   { get; set; }
    public string   CategoryName { get; set; } = string.Empty;
    public string?  Description  { get; set; }
    public decimal  Price        { get; set; }
    public decimal  CostPrice    { get; set; }
    public int      Stock        { get; set; }
    public int      MinStock     { get; set; }
    public string   Unit         { get; set; } = string.Empty;
    public string?  ImageUrl     { get; set; }
    public string   StockStatus  { get; set; } = string.Empty;
    public bool     IsActive     { get; set; }
    public DateTime CreatedAt    { get; set; }
}

public class CreateProductRequest
{
    [Required(ErrorMessage = "اسم المنتج مطلوب")]
    [MaxLength(200)]
    public string   Name        { get; set; } = string.Empty;

    [Required(ErrorMessage = "كود SKU مطلوب")]
    [MaxLength(50)]
    public string   SKU         { get; set; } = string.Empty;

    [MaxLength(50)]
    public string?  Barcode     { get; set; }

    [Required(ErrorMessage = "الفئة مطلوبة")]
    public int      CategoryId  { get; set; }

    [MaxLength(1000)]
    public string?  Description { get; set; }

    [Range(0, double.MaxValue, ErrorMessage = "السعر يجب أن يكون أكبر من أو يساوي 0")]
    public decimal  Price       { get; set; }

    [Range(0, double.MaxValue)]
    public decimal  CostPrice   { get; set; }

    public int      Stock       { get; set; } = 0;
    public int      MinStock    { get; set; } = 5;
    public string   Unit        { get; set; } = "قطعة";
    public string?  ImageUrl    { get; set; }
}

public sealed class UpdateProductRequest : CreateProductRequest
{
    public bool IsActive { get; set; } = true;
}

public sealed class ProductsQueryRequest
{
    public string? Search     { get; set; }
    public int?    CategoryId { get; set; }
    public bool?   IsActive   { get; set; }
    public bool    LowStock   { get; set; } = false;
    public int     Page       { get; set; } = 1;
    public int     PageSize   { get; set; } = 20;
}

public sealed class ProductsResponse
{
    public List<ProductDto> Items      { get; set; } = [];
    public int              Total      { get; set; }
    public int              Page       { get; set; }
    public int              PageSize   { get; set; }
    public int              TotalPages => (int)Math.Ceiling((double)Total / PageSize);
}
