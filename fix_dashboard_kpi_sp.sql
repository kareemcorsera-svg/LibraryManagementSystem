SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

CREATE OR ALTER PROCEDURE dbo.usp_GetDashboardKPIs
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Today       DATE = CAST(GETDATE() AS DATE);
    DECLARE @MonthStart  DATE = DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1);
    DECLARE @LastMonthStart DATE = DATEADD(MONTH, -1, @MonthStart);
    DECLARE @LastMonthEnd   DATE = DATEADD(DAY, -1, @MonthStart);

    SELECT
        -- Products
        (SELECT COUNT(*)          FROM dbo.Products WHERE IsActive = 1 AND IsDeleted = 0)                          AS TotalProducts,
        (SELECT COUNT(*)          FROM dbo.Products WHERE Stock = 0  AND IsActive = 1 AND IsDeleted = 0)           AS OutOfStockProducts,
        (SELECT COUNT(*)          FROM dbo.Products WHERE Stock > 0 AND Stock <= MinStock AND IsActive = 1 AND IsDeleted = 0) AS LowStockProducts,

        -- Today sales
        (SELECT ISNULL(SUM(Total), 0) FROM dbo.Sales WHERE CAST(CreatedAt AS DATE) = @Today AND Status = N'completed') AS TodaySales,
        (SELECT COUNT(*)              FROM dbo.Sales WHERE CAST(CreatedAt AS DATE) = @Today AND Status = N'completed') AS TodayInvoices,

        -- This month
        (SELECT ISNULL(SUM(Total), 0) FROM dbo.Sales WHERE CreatedAt >= @MonthStart AND Status = N'completed')     AS MonthSales,
        (SELECT COUNT(*)              FROM dbo.Sales WHERE CreatedAt >= @MonthStart AND Status = N'completed')     AS MonthInvoices,

        -- Last month (for growth calculation)
        (SELECT ISNULL(SUM(Total), 0) FROM dbo.Sales WHERE CreatedAt >= @LastMonthStart AND CreatedAt < @MonthStart AND Status = N'completed') AS LastMonthSales,

        -- Profit (Total - CostPrice * Quantity approximation)
        (SELECT ISNULL(SUM(si.Total - (p.CostPrice * si.Quantity)), 0)
         FROM dbo.SaleItems si
         JOIN dbo.Products p ON p.ProductId = si.ProductId
         JOIN dbo.Sales s ON s.SaleId = si.SaleId
         WHERE s.CreatedAt >= @MonthStart AND s.Status = N'completed')                                             AS MonthProfit,

        -- Customers & Suppliers
        (SELECT COUNT(*) FROM dbo.Customers WHERE IsActive = 1 AND IsDeleted = 0)                                  AS ActiveCustomers,
        (SELECT COUNT(*) FROM dbo.Suppliers WHERE IsDeleted = 0 AND Status <> N'inactive')                        AS ActiveSuppliers;
END;
GO
PRINT 'usp_GetDashboardKPIs fixed — columns match DashboardKpiDto';
GO
