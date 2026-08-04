namespace ReemaLibrary.Core.Entities;

public sealed class Product
{
    public int      ProductId    { get; init; }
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
    public string   Unit         { get; set; } = "قطعة";
    public string?  ImageUrl     { get; set; }
    public string   StockStatus  { get; set; } = "in_stock";
    public bool     IsActive     { get; set; }
    public DateTime CreatedAt    { get; init; }
    public DateTime UpdatedAt    { get; set; }
}

public sealed class ProductImage
{
    public int      ImageId      { get; init; }
    public int      ProductId    { get; set; }
    public string   ImageUrl     { get; set; } = string.Empty;
    public string   ImageType    { get; set; } = "gallery";
    public int      DisplayOrder { get; set; }
    public string?  AltText      { get; set; }
    public string?  Caption      { get; set; }
    public string?  VariantName  { get; set; }
    public bool     IsActive     { get; set; }
    public DateTime CreatedAt    { get; init; }
    public DateTime UpdatedAt    { get; set; }
}

public sealed class Category
{
    public int     CategoryId   { get; init; }
    public string  NameAr       { get; set; } = string.Empty;
    public string? NameEn       { get; set; }
    public string? Icon         { get; set; }
    public string? Color        { get; set; }
    public bool    IsActive     { get; set; }
    public int     ProductCount { get; set; }
}
