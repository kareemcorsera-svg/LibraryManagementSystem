using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using ReemaLibrary.Core.DTOs.Customers;
using ReemaLibrary.Core.Entities;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.Infrastructure.Repositories;

public sealed class CustomerRepository(IConfiguration config) : ICustomerRepository
{
    private readonly string _conn = config.GetConnectionString("ReemaLibraryDB")!;
    private SqlConnection Conn() => new(_conn);

    public async Task<(List<Customer> items, int total)> GetCustomersAsync(CustomersQueryRequest query)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@Search",         query.Search,         DbType.String, size: 200);
        p.Add("@MembershipType", query.MembershipType, DbType.String, size: 20);
        p.Add("@PageNumber",     query.Page,           DbType.Int32);
        p.Add("@PageSize",       query.PageSize,       DbType.Int32);
        p.Add("@TotalCount",     dbType: DbType.Int32, direction: ParameterDirection.Output);

        var items = await conn.QueryAsync<Customer>("dbo.usp_GetCustomers", p, commandType: CommandType.StoredProcedure);
        return (items.ToList(), p.Get<int>("@TotalCount"));
    }

    public async Task<Customer?> GetCustomerByIdAsync(int id)
    {
        await using var conn = Conn();
        return await conn.QueryFirstOrDefaultAsync<Customer>(
            "dbo.usp_GetCustomerById", new { CustomerId = id }, commandType: CommandType.StoredProcedure);
    }

    public async Task<int> CreateCustomerAsync(CreateCustomerRequest req)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@FullName",       req.FullName,       DbType.String, size: 150);
        p.Add("@Phone",          req.Phone,           DbType.String, size: 20);
        p.Add("@Email",          req.Email,           DbType.String, size: 254);
        p.Add("@Address",        req.Address,         DbType.String, size: 300);
        p.Add("@MembershipType", req.MembershipType,  DbType.String, size: 20);
        p.Add("@CustomerId", dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@ResultCode", dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@Message",    dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("dbo.usp_CreateCustomer", p, commandType: CommandType.StoredProcedure);
        if (p.Get<int>("@ResultCode") != 0) throw new InvalidOperationException(p.Get<string>("@Message"));
        return p.Get<int>("@CustomerId");
    }

    public async Task UpdateCustomerAsync(int id, UpdateCustomerRequest req)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@CustomerId",     id,                 DbType.Int32);
        p.Add("@FullName",       req.FullName,        DbType.String, size: 150);
        p.Add("@Phone",          req.Phone,           DbType.String, size: 20);
        p.Add("@Email",          req.Email,           DbType.String, size: 254);
        p.Add("@Address",        req.Address,         DbType.String, size: 300);
        p.Add("@MembershipType", req.MembershipType,  DbType.String, size: 20);
        p.Add("@IsActive",       req.IsActive,        DbType.Boolean);
        p.Add("@ResultCode", dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@Message",    dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("dbo.usp_UpdateCustomer", p, commandType: CommandType.StoredProcedure);
        var code = p.Get<int>("@ResultCode");
        if (code == -1) throw new KeyNotFoundException(p.Get<string>("@Message"));
        if (code != 0)  throw new InvalidOperationException(p.Get<string>("@Message"));
    }

    public async Task DeleteCustomerAsync(int id)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@CustomerId", id, DbType.Int32);
        p.Add("@ResultCode", dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@Message",    dbType: DbType.String, size: 500, direction: ParameterDirection.Output);
        await conn.ExecuteAsync("dbo.usp_DeleteCustomer", p, commandType: CommandType.StoredProcedure);
        if (p.Get<int>("@ResultCode") != 0) throw new KeyNotFoundException(p.Get<string>("@Message"));
    }

    public async Task AddLoyaltyPointsAsync(int id, int points, decimal purchaseAmt)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@CustomerId",  id,          DbType.Int32);
        p.Add("@Points",      points,      DbType.Int32);
        p.Add("@PurchaseAmt", purchaseAmt, DbType.Decimal);
        p.Add("@ResultCode",  dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@Message",     dbType: DbType.String, size: 500, direction: ParameterDirection.Output);
        await conn.ExecuteAsync("dbo.usp_AddLoyaltyPoints", p, commandType: CommandType.StoredProcedure);
        if (p.Get<int>("@ResultCode") != 0) throw new InvalidOperationException(p.Get<string>("@Message"));
    }
}
