using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using ReemaLibrary.Core.DTOs.Inventory;
using ReemaLibrary.Core.Entities;
using ReemaLibrary.Core.Interfaces;

namespace ReemaLibrary.Infrastructure.Repositories;

public sealed class InventoryRepository(IConfiguration config) : IInventoryRepository
{
    private readonly string _conn = config.GetConnectionString("ReemaLibraryDB")!;
    private SqlConnection Conn() => new(_conn);

    public async Task<(List<InventoryLog> items, int total)> GetLogsAsync(InventoryLogsQuery query)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@ProductId",  query.ProductId, DbType.Int32);
        p.Add("@Type",       query.Type,      DbType.String, size: 20);
        p.Add("@DateFrom",   query.DateFrom,  DbType.DateTime2);
        p.Add("@DateTo",     query.DateTo,    DbType.DateTime2);
        p.Add("@PageNumber", query.Page,      DbType.Int32);
        p.Add("@PageSize",   query.PageSize,  DbType.Int32);
        p.Add("@TotalCount", dbType: DbType.Int32, direction: ParameterDirection.Output);

        var items = await conn.QueryAsync<InventoryLog>(
            "dbo.usp_GetInventoryLogs", p, commandType: CommandType.StoredProcedure);
        return (items.ToList(), p.Get<int>("@TotalCount"));
    }

    public async Task AdjustStockAsync(AdjustStockRequest req)
    {
        await using var conn = Conn();
        var p = new DynamicParameters();
        p.Add("@ProductId",     req.ProductId,     DbType.Int32);
        p.Add("@Type",          req.Type,          DbType.String,  size: 20);
        p.Add("@Quantity",      req.Quantity,      DbType.Int32);
        // Use DbType.String for NVARCHAR — Dapper maps String → NVarChar via SqlClient
        p.Add("@Reason",        req.Reason,        DbType.String,  size: 300);
        p.Add("@PerformedBy",   req.PerformedBy,   DbType.String,  size: 150);
        p.Add("@PerformedById", req.PerformedById, DbType.Int32);
        p.Add("@ResultCode",    dbType: DbType.Int32,  direction: ParameterDirection.Output);
        p.Add("@Message",       dbType: DbType.String, size: 500,  direction: ParameterDirection.Output);

        await conn.ExecuteAsync("dbo.usp_AdjustStock", p, commandType: CommandType.StoredProcedure);
        var code    = p.Get<int>("@ResultCode");
        var message = p.Get<string>("@Message") ?? "An error occurred";
        if (code != 0) throw new InvalidOperationException(message);
    }
}
