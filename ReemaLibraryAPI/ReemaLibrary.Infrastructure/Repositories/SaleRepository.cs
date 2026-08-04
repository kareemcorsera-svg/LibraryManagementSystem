using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using ReemaLibrary.Core.DTOs.Sales;
using ReemaLibrary.Core.Entities;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.Infrastructure.Repositories;

public sealed class SaleRepository(IConfiguration config) : ISaleRepository
{
    private readonly string _conn = config.GetConnectionString("ReemaLibraryDB")!;
    private SqlConnection Conn() => new(_conn);

    public async Task<(List<Sale> items, int total)> GetSalesAsync(SalesQueryRequest query)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@Search",     query.Search,   DbType.String, size: 200);
        p.Add("@Status",     query.Status,   DbType.String, size: 20);
        p.Add("@DateFrom",   query.DateFrom, DbType.DateTime2);
        p.Add("@DateTo",     query.DateTo,   DbType.DateTime2);
        p.Add("@PageNumber", query.Page,     DbType.Int32);
        p.Add("@PageSize",   query.PageSize, DbType.Int32);
        p.Add("@TotalCount", dbType: DbType.Int32, direction: ParameterDirection.Output);

        var items = await conn.QueryAsync<Sale>("dbo.usp_GetSales", p, commandType: CommandType.StoredProcedure);
        return (items.ToList(), p.Get<int>("@TotalCount"));
    }

    public async Task<Sale?> GetSaleByIdAsync(int saleId)
    {
        await using var conn = Conn();
        using var multi = await conn.QueryMultipleAsync(
            "dbo.usp_GetSaleById", new { SaleId = saleId }, commandType: CommandType.StoredProcedure);

        var sale  = await multi.ReadFirstOrDefaultAsync<Sale>();
        var items = await multi.ReadAsync<SaleItem>();

        if (sale is not null) sale.Items = items.ToList();
        return sale;
    }

    public async Task<(int saleId, string invoiceNumber)> CreateSaleAsync(CreateSaleRequest req)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@CustomerId",    req.CustomerId,    DbType.Int32);
        p.Add("@CustomerName",  req.CustomerName,  DbType.String, size: 150);
        p.Add("@EmployeeId",    req.EmployeeId,    DbType.Int32);
        p.Add("@EmployeeName",  req.EmployeeName,  DbType.String, size: 150);
        p.Add("@Discount",      req.Discount,      DbType.Decimal);
        p.Add("@PaymentMethod", req.PaymentMethod, DbType.String, size: 20);
        p.Add("@Notes",         req.Notes,         DbType.String, size: 500);
        p.Add("@TaxRate",       req.TaxRate,       DbType.Decimal);
        p.Add("@ItemsXml",      req.ToItemsXml(),  DbType.Xml);
        p.Add("@SaleId",        dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@InvoiceNumber", dbType: DbType.String, size: 20,  direction: ParameterDirection.Output);
        p.Add("@ResultCode",    dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@Message",       dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

        await conn.ExecuteAsync("dbo.usp_CreateSale", p, commandType: CommandType.StoredProcedure);

        var code = p.Get<int>("@ResultCode");
        if (code != 0) throw new InvalidOperationException(p.Get<string>("@Message"));

        return (p.Get<int>("@SaleId"), p.Get<string>("@InvoiceNumber")!);
    }

    public async Task UpdateSaleStatusAsync(int saleId, string status)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@SaleId",     saleId, DbType.Int32);
        p.Add("@Status",     status, DbType.String, size: 20);
        p.Add("@ResultCode", dbType: DbType.Int32, direction: ParameterDirection.Output);
        p.Add("@Message",    dbType: DbType.String, size: 500, direction: ParameterDirection.Output);
        await conn.ExecuteAsync("dbo.usp_UpdateSaleStatus", p, commandType: CommandType.StoredProcedure);
        if (p.Get<int>("@ResultCode") != 0) throw new KeyNotFoundException(p.Get<string>("@Message"));
    }

    public async Task RefundSaleAsync(int saleId)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@SaleId",     saleId, DbType.Int32);
        p.Add("@ResultCode", dbType: DbType.Int32,   direction: ParameterDirection.Output);
        p.Add("@Message",    dbType: DbType.String, size: 500, direction: ParameterDirection.Output);
        await conn.ExecuteAsync("dbo.usp_RefundSale", p, commandType: CommandType.StoredProcedure);
        var code = p.Get<int>("@ResultCode");
        if (code != 0) throw new InvalidOperationException(p.Get<string>("@Message") ?? "Refund failed");
    }
}
