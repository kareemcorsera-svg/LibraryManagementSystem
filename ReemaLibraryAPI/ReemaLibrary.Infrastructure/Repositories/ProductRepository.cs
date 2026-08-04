using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using ReemaLibrary.Core.DTOs.Products;
using ReemaLibrary.Core.Entities;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.Infrastructure.Repositories;

public sealed class ProductRepository(IConfiguration config) : IProductRepository
{
    private readonly string _conn = config.GetConnectionString("ReemaLibraryDB")
        ?? throw new InvalidOperationException("Connection string missing");

    private SqlConnection Conn() => new(_conn);

    // ── Categories ────────────────────────────────────────────
    public async Task<List<Category>> GetCategoriesAsync()
    {
        await using var conn = Conn();
        var result = await conn.QueryAsync<Category>(
            "dbo.usp_GetAllCategories",
            commandType: CommandType.StoredProcedure);
        return result.ToList();
    }

    // ── Products list ─────────────────────────────────────────
    public async Task<(List<Product> items, int total)> GetProductsAsync(ProductsQueryRequest query)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@Search",     query.Search,     DbType.String,  size: 200);
        p.Add("@CategoryId", query.CategoryId, DbType.Int32);
        p.Add("@IsActive",   query.IsActive,   DbType.Boolean);
        p.Add("@LowStock",   query.LowStock ? 1 : 0, DbType.Int32);
        p.Add("@PageNumber", query.Page,       DbType.Int32);
        p.Add("@PageSize",   query.PageSize,   DbType.Int32);
        p.Add("@TotalCount", dbType: DbType.Int32, direction: ParameterDirection.Output);

        var items = await conn.QueryAsync<Product>(
            "dbo.usp_GetProducts", p,
            commandType: CommandType.StoredProcedure);

        return (items.ToList(), p.Get<int>("@TotalCount"));
    }

    // ── Product by ID ─────────────────────────────────────────
    public async Task<Product?> GetProductByIdAsync(int productId)
    {
        await using var conn = Conn();
        return await conn.QueryFirstOrDefaultAsync<Product>(
            "dbo.usp_GetProductById",
            new { ProductId = productId },
            commandType: CommandType.StoredProcedure);
    }

    // ── Create ────────────────────────────────────────────────
    public async Task<int> CreateProductAsync(CreateProductRequest req)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@Name",        req.Name,        DbType.String,  size: 200);
        p.Add("@SKU",         req.SKU,         DbType.String,  size: 50);
        p.Add("@Barcode",     req.Barcode,     DbType.String,  size: 50);
        p.Add("@CategoryId",  req.CategoryId,  DbType.Int32);
        p.Add("@Description", req.Description, DbType.String,  size: 1000);
        p.Add("@Price",       req.Price,       DbType.Decimal);
        p.Add("@CostPrice",   req.CostPrice,   DbType.Decimal);
        p.Add("@Stock",       req.Stock,       DbType.Int32);
        p.Add("@MinStock",    req.MinStock,    DbType.Int32);
        p.Add("@Unit",        req.Unit,        DbType.String,  size: 20);
        p.Add("@ImageUrl",    req.ImageUrl,    DbType.String,  size: 500);
        p.Add("@ProductId",   dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@ResultCode",  dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@Message",     dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("dbo.usp_CreateProduct", p, commandType: CommandType.StoredProcedure);

        var code = p.Get<int>("@ResultCode");
        if (code != 0) throw new InvalidOperationException(p.Get<string>("@Message"));
        return p.Get<int>("@ProductId");
    }

    // ── Update ────────────────────────────────────────────────
    public async Task UpdateProductAsync(int productId, UpdateProductRequest req)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@ProductId",   productId,       DbType.Int32);
        p.Add("@Name",        req.Name,        DbType.String,  size: 200);
        p.Add("@SKU",         req.SKU,         DbType.String,  size: 50);
        p.Add("@Barcode",     req.Barcode,     DbType.String,  size: 50);
        p.Add("@CategoryId",  req.CategoryId,  DbType.Int32);
        p.Add("@Description", req.Description, DbType.String,  size: 1000);
        p.Add("@Price",       req.Price,       DbType.Decimal);
        p.Add("@CostPrice",   req.CostPrice,   DbType.Decimal);
        p.Add("@MinStock",    req.MinStock,    DbType.Int32);
        p.Add("@Unit",        req.Unit,        DbType.String,  size: 20);
        p.Add("@ImageUrl",    req.ImageUrl,    DbType.String,  size: 500);
        p.Add("@IsActive",    req.IsActive,    DbType.Boolean);
        p.Add("@ResultCode",  dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@Message",     dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("dbo.usp_UpdateProduct", p, commandType: CommandType.StoredProcedure);

        var code = p.Get<int>("@ResultCode");
        if (code == -1) throw new KeyNotFoundException(p.Get<string>("@Message"));
        if (code != 0)  throw new InvalidOperationException(p.Get<string>("@Message"));
    }

    // ── Delete ────────────────────────────────────────────────
    public async Task DeleteProductAsync(int productId)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@ProductId",  productId, DbType.Int32);
        p.Add("@ResultCode", dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@Message",    dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("dbo.usp_DeleteProduct", p, commandType: CommandType.StoredProcedure);
        if (p.Get<int>("@ResultCode") != 0)
            throw new KeyNotFoundException(p.Get<string>("@Message"));
    }

    // ── Stock ─────────────────────────────────────────────────
    public async Task UpdateStockAsync(int productId, int quantity)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@ProductId",  productId, DbType.Int32);
        p.Add("@Quantity",   quantity,  DbType.Int32);
        p.Add("@ResultCode", dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@Message",    dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("dbo.usp_UpdateProductStock", p, commandType: CommandType.StoredProcedure);

        var code = p.Get<int>("@ResultCode");
        if (code == -2) throw new InvalidOperationException(p.Get<string>("@Message")); // insufficient stock
        if (code != 0)  throw new KeyNotFoundException(p.Get<string>("@Message"));
    }

    // ══════════════════════════════════════════════════════════
    // Product Images Methods
    // ══════════════════════════════════════════════════════════

    public async Task<List<ProductImage>> GetProductImagesAsync(int productId, string? imageType = null)
    {
        await using var conn = Conn();
        var result = await conn.QueryAsync<ProductImage>(
            "dbo.usp_GetProductImages",
            new { ProductId = productId, ImageType = imageType },
            commandType: CommandType.StoredProcedure);
        return result.ToList();
    }

    public async Task<ProductImage> AddProductImageAsync(int productId, AddProductImageRequest req)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@ProductId",     productId,        DbType.Int32);
        p.Add("@ImageUrl",      req.ImageUrl,     DbType.String, size: 500);
        p.Add("@ImageType",     req.ImageType,    DbType.String, size: 50);
        p.Add("@DisplayOrder",  req.DisplayOrder, DbType.Int32);
        p.Add("@AltText",       req.AltText,      DbType.String, size: 200);
        p.Add("@Caption",       req.Caption,      DbType.String, size: 500);
        p.Add("@VariantName",   req.VariantName,  DbType.String, size: 100);

        var result = await conn.QueryFirstAsync<ProductImage>(
            "dbo.usp_AddProductImage", p,
            commandType: CommandType.StoredProcedure);
        
        return result;
    }

    public async Task UpdateProductImageAsync(int imageId, UpdateProductImageRequest req)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@ImageId",       imageId,          DbType.Int32);
        p.Add("@ImageType",     req.ImageType,    DbType.String, size: 50);
        p.Add("@DisplayOrder",  req.DisplayOrder, DbType.Int32);
        p.Add("@AltText",       req.AltText,      DbType.String, size: 200);
        p.Add("@Caption",       req.Caption,      DbType.String, size: 500);
        p.Add("@VariantName",   req.VariantName,  DbType.String, size: 100);
        p.Add("@IsActive",      req.IsActive,     DbType.Boolean);

        await conn.ExecuteAsync("dbo.usp_UpdateProductImage", p, commandType: CommandType.StoredProcedure);
    }

    public async Task DeleteProductImageAsync(int imageId, bool hardDelete = false)
    {
        await using var conn = Conn();
        await conn.ExecuteAsync(
            "dbo.usp_DeleteProductImage",
            new { ImageId = imageId, HardDelete = hardDelete },
            commandType: CommandType.StoredProcedure);
    }

    public async Task SetMainProductImageAsync(int imageId)
    {
        await using var conn = Conn();
        await conn.ExecuteAsync(
            "dbo.usp_SetMainProductImage",
            new { ImageId = imageId },
            commandType: CommandType.StoredProcedure);
    }

    public async Task ReorderProductImagesAsync(int productId, List<int> imageIds)
    {
        await using var conn = Conn();
        var imageIdsStr = string.Join(",", imageIds);
        await conn.ExecuteAsync(
            "dbo.usp_ReorderProductImages",
            new { ProductId = productId, ImageIds = imageIdsStr },
            commandType: CommandType.StoredProcedure);
    }
}
