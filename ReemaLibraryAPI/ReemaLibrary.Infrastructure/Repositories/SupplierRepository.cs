using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using ReemaLibrary.Core.DTOs.Suppliers;
using ReemaLibrary.Core.Entities;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.Infrastructure.Repositories;

public sealed class SupplierRepository(IConfiguration config) : ISupplierRepository
{
    private readonly string _conn = config.GetConnectionString("ReemaLibraryDB")!;
    private SqlConnection Conn() => new(_conn);

    public async Task<(List<Supplier> items, int total)> GetSuppliersAsync(SuppliersQueryRequest query)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@Search",     query.Search, DbType.String, size: 200);
        p.Add("@Status",     query.Status, DbType.String, size: 20);
        p.Add("@PageNumber", query.Page,   DbType.Int32);
        p.Add("@PageSize",   query.PageSize, DbType.Int32);
        p.Add("@TotalCount", dbType: DbType.Int32, direction: ParameterDirection.Output);

        var items = await conn.QueryAsync<Supplier>("dbo.usp_GetSuppliers", p, commandType: CommandType.StoredProcedure);
        return (items.ToList(), p.Get<int>("@TotalCount"));
    }

    public async Task<Supplier?> GetSupplierByIdAsync(int id)
    {
        await using var conn = Conn();
        return await conn.QueryFirstOrDefaultAsync<Supplier>(
            "dbo.usp_GetSupplierById", new { SupplierId = id }, commandType: CommandType.StoredProcedure);
    }

    public async Task<int> CreateSupplierAsync(CreateSupplierRequest req)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@Name",          req.Name,          DbType.String, size: 200);
        p.Add("@ContactPerson", req.ContactPerson, DbType.String, size: 150);
        p.Add("@Phone",         req.Phone,         DbType.String, size: 20);
        p.Add("@Email",         req.Email,         DbType.String, size: 254);
        p.Add("@Address",       req.Address,       DbType.String, size: 300);
        p.Add("@Tags",          string.Join(",", req.Tags), DbType.String, size: 500);
        p.Add("@SupplierId",    dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@ResultCode",    dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@Message",       dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("dbo.usp_CreateSupplier", p, commandType: CommandType.StoredProcedure);
        if (p.Get<int>("@ResultCode") != 0) throw new InvalidOperationException(p.Get<string>("@Message"));
        return p.Get<int>("@SupplierId");
    }

    public async Task UpdateSupplierAsync(int id, UpdateSupplierRequest req)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@SupplierId",    id,                DbType.Int32);
        p.Add("@Name",          req.Name,          DbType.String, size: 200);
        p.Add("@ContactPerson", req.ContactPerson, DbType.String, size: 150);
        p.Add("@Phone",         req.Phone,         DbType.String, size: 20);
        p.Add("@Email",         req.Email,         DbType.String, size: 254);
        p.Add("@Address",       req.Address,       DbType.String, size: 300);
        p.Add("@Status",        req.Status,        DbType.String, size: 20);
        p.Add("@Tags",          string.Join(",", req.Tags), DbType.String, size: 500);
        p.Add("@ResultCode",    dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@Message",       dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("dbo.usp_UpdateSupplier", p, commandType: CommandType.StoredProcedure);
        var code = p.Get<int>("@ResultCode");
        if (code == -1) throw new KeyNotFoundException(p.Get<string>("@Message"));
        if (code != 0)  throw new InvalidOperationException(p.Get<string>("@Message"));
    }

    public async Task DeleteSupplierAsync(int id)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@SupplierId", id, DbType.Int32);
        p.Add("@ResultCode", dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@Message",    dbType: DbType.String, size: 500, direction: ParameterDirection.Output);
        await conn.ExecuteAsync("dbo.usp_DeleteSupplier", p, commandType: CommandType.StoredProcedure);
        if (p.Get<int>("@ResultCode") != 0) throw new KeyNotFoundException(p.Get<string>("@Message"));
    }

    public async Task UpdateDebtAsync(int id, decimal amount)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@SupplierId", id,     DbType.Int32);
        p.Add("@Amount",     amount, DbType.Decimal);
        p.Add("@ResultCode", dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@Message",    dbType: DbType.String, size: 500, direction: ParameterDirection.Output);
        await conn.ExecuteAsync("dbo.usp_UpdateSupplierDebt", p, commandType: CommandType.StoredProcedure);
        if (p.Get<int>("@ResultCode") != 0) throw new KeyNotFoundException(p.Get<string>("@Message"));
    }
}
