using ReemaLibrary.Core.DTOs.Products;
using ReemaLibrary.Core.Entities;

namespace ReemaLibrary.Core.Interfaces;

public interface IProductRepository
{
    Task<List<Category>> GetCategoriesAsync();
    Task<(List<Product> items, int total)> GetProductsAsync(ProductsQueryRequest query);
    Task<Product?> GetProductByIdAsync(int productId);
    Task<int> CreateProductAsync(CreateProductRequest req);
    Task UpdateProductAsync(int productId, UpdateProductRequest req);
    Task DeleteProductAsync(int productId);
    Task UpdateStockAsync(int productId, int quantity);
    
    // Product Images
    Task<List<ProductImage>> GetProductImagesAsync(int productId, string? imageType = null);
    Task<ProductImage> AddProductImageAsync(int productId, AddProductImageRequest req);
    Task UpdateProductImageAsync(int imageId, UpdateProductImageRequest req);
    Task DeleteProductImageAsync(int imageId, bool hardDelete = false);
    Task SetMainProductImageAsync(int imageId);
    Task ReorderProductImagesAsync(int productId, List<int> imageIds);
}
