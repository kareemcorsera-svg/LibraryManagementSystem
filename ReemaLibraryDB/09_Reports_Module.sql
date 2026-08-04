SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ============================================================
--  SP: usp_GetDashboardKPIs
-- ============================================================
IF OBJECT_ID(N'dbo.usp_GetDashboardKPIs','P') IS NOT NULL DROP PROCEDURE dbo.usp_GetDashboardKPIs;
GO
CREATE PROCEDURE dbo.usp_GetDashboardKPIs
AS BEGIN
    SET NOCOUNT ON;
    DECLARE @Today     DATE = CAST(GETUTCDATE() AS DATE);
    DECLARE @MonthStart DATE = DATEFROMPARTS(YEAR(GETUTCDATE()), MONTH(GETUTCDATE()), 1);
    DECLARE @LastMonthStart DATE = DATEADD(MONTH,-1,@MonthStart);
    DECLARE @LastMonthEnd   DATE = DATEADD(DAY,-1,@MonthStart);

    SELECT
        -- Products
        (SELECT COUNT(*) FROM dbo.Products WHERE IsDeleted=0 AND IsActive=1)               AS TotalProducts,
        (SELECT COUNT(*) FROM dbo.Products WHERE IsDeleted=0 AND Stock=0)                  AS OutOfStockProducts,
        (SELECT COUNT(*) FROM dbo.Products WHERE IsDeleted=0 AND Stock>0 AND Stock<=MinStock) AS LowStockProducts,

        -- Today sales
        ISNULL((SELECT SUM(Total)  FROM dbo.Sales WHERE CAST(CreatedAt AS DATE)=@Today AND Status='completed'),0) AS TodaySales,
        ISNULL((SELECT COUNT(*)    FROM dbo.Sales WHERE CAST(CreatedAt AS DATE)=@Today AND Status='completed'),0) AS TodayInvoices,

        -- Month sales
        ISNULL((SELECT SUM(Total)  FROM dbo.Sales WHERE CreatedAt>=@MonthStart AND Status='completed'),0) AS MonthSales,
        ISNULL((SELECT COUNT(*)    FROM dbo.Sales WHERE CreatedAt>=@MonthStart AND Status='completed'),0) AS MonthInvoices,

        -- Last month (for growth calculation)
        ISNULL((SELECT SUM(Total)  FROM dbo.Sales WHERE CreatedAt>=@LastMonthStart AND CreatedAt<@MonthStart AND Status='completed'),0) AS LastMonthSales,

        -- Profit (Total - Subtotal gives tax, we use Subtotal - cost as profit estimate)
        ISNULL((SELECT SUM(si.Quantity * (si.UnitPrice - p.CostPrice))
                FROM dbo.SaleItems si
                JOIN dbo.Products p ON p.ProductId = si.ProductId
                JOIN dbo.Sales s ON s.SaleId = si.SaleId
                WHERE s.CreatedAt >= @MonthStart AND s.Status='completed'), 0) AS MonthProfit,

        -- Customers
        (SELECT COUNT(*) FROM dbo.Customers WHERE IsDeleted=0 AND IsActive=1) AS ActiveCustomers,

        -- Suppliers
        (SELECT COUNT(*) FROM dbo.Suppliers WHERE IsDeleted=0 AND Status='active') AS ActiveSuppliers;
END;
GO

-- ============================================================
--  SP: usp_GetSalesTrend (last 7 days)
-- ============================================================
IF OBJECT_ID(N'dbo.usp_GetSalesTrend','P') IS NOT NULL DROP PROCEDURE dbo.usp_GetSalesTrend;
GO
CREATE PROCEDURE dbo.usp_GetSalesTrend (@Days INT = 7)
AS BEGIN
    SET NOCOUNT ON;
    -- Generate date series for last N days
    WITH DateSeries AS (
        SELECT CAST(DATEADD(DAY, -n, CAST(GETUTCDATE() AS DATE)) AS DATE) AS SaleDate
        FROM (VALUES(0),(1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11),(12),(13),(14),(15),(16),(17),(18),(19),(20),(21),(22),(23),(24),(25),(26),(27),(28),(29)) T(n)
        WHERE n < @Days
    )
    SELECT
        d.SaleDate,
        DATENAME(WEEKDAY, d.SaleDate) AS DayName,
        ISNULL(SUM(s.Total), 0)       AS Sales,
        ISNULL(SUM(si.Quantity * (si.UnitPrice - p.CostPrice)), 0) AS Profit
    FROM DateSeries d
    LEFT JOIN dbo.Sales s ON CAST(s.CreatedAt AS DATE) = d.SaleDate AND s.Status='completed'
    LEFT JOIN dbo.SaleItems si ON si.SaleId = s.SaleId
    LEFT JOIN dbo.Products  p  ON p.ProductId = si.ProductId
    GROUP BY d.SaleDate, DATENAME(WEEKDAY, d.SaleDate)
    ORDER BY d.SaleDate ASC;
END;
GO

-- ============================================================
--  SP: usp_GetTopProducts
-- ============================================================
IF OBJECT_ID(N'dbo.usp_GetTopProducts','P') IS NOT NULL DROP PROCEDURE dbo.usp_GetTopProducts;
GO
CREATE PROCEDURE dbo.usp_GetTopProducts
(
    @TopN      INT       = 10,
    @DateFrom  DATETIME2 = NULL,
    @DateTo    DATETIME2 = NULL
)
AS BEGIN
    SET NOCOUNT ON;
    SELECT TOP (@TopN)
        si.ProductId,
        p.Name           AS ProductName,
        p.SKU,
        SUM(si.Quantity)                     AS QuantitySold,
        SUM(si.Total)                        AS Revenue,
        SUM(si.Quantity * (si.UnitPrice - p.CostPrice)) AS Profit
    FROM dbo.SaleItems si
    JOIN dbo.Sales    s ON s.SaleId    = si.SaleId    AND s.Status = 'completed'
    JOIN dbo.Products p ON p.ProductId = si.ProductId
    WHERE (@DateFrom IS NULL OR s.CreatedAt >= @DateFrom)
      AND (@DateTo   IS NULL OR s.CreatedAt <= @DateTo)
    GROUP BY si.ProductId, p.Name, p.SKU
    ORDER BY Revenue DESC;
END;
GO

-- ============================================================
--  SP: usp_GetCategoryStats
-- ============================================================
IF OBJECT_ID(N'dbo.usp_GetCategoryStats','P') IS NOT NULL DROP PROCEDURE dbo.usp_GetCategoryStats;
GO
CREATE PROCEDURE dbo.usp_GetCategoryStats
(
    @DateFrom DATETIME2 = NULL,
    @DateTo   DATETIME2 = NULL
)
AS BEGIN
    SET NOCOUNT ON;
    DECLARE @GrandTotal DECIMAL(12,2);
    SELECT @GrandTotal = ISNULL(SUM(si.Total),1)
    FROM dbo.SaleItems si
    JOIN dbo.Sales s ON s.SaleId=si.SaleId AND s.Status='completed'
    WHERE (@DateFrom IS NULL OR s.CreatedAt>=@DateFrom)
      AND (@DateTo   IS NULL OR s.CreatedAt<=@DateTo);

    SELECT
        c.CategoryId,
        c.NameAr                               AS CategoryName,
        ISNULL(SUM(si.Total),0)               AS Revenue,
        ISNULL(SUM(si.Quantity),0)            AS UnitsSold,
        ISNULL(CAST(SUM(si.Total)*100.0/@GrandTotal AS DECIMAL(5,1)),0) AS Percentage
    FROM dbo.Categories c
    LEFT JOIN dbo.Products  p  ON p.CategoryId = c.CategoryId AND p.IsDeleted=0
    LEFT JOIN dbo.SaleItems si ON si.ProductId = p.ProductId
    LEFT JOIN dbo.Sales     s  ON s.SaleId     = si.SaleId   AND s.Status='completed'
        AND (@DateFrom IS NULL OR s.CreatedAt>=@DateFrom)
        AND (@DateTo   IS NULL OR s.CreatedAt<=@DateTo)
    WHERE c.IsDeleted=0
    GROUP BY c.CategoryId, c.NameAr
    ORDER BY Revenue DESC;
END;
GO

-- ============================================================
--  SP: usp_GetInventoryReport
-- ============================================================
IF OBJECT_ID(N'dbo.usp_GetInventoryReport','P') IS NOT NULL DROP PROCEDURE dbo.usp_GetInventoryReport;
GO
CREATE PROCEDURE dbo.usp_GetInventoryReport
AS BEGIN
    SET NOCOUNT ON;
    SELECT
        p.ProductId, p.Name, p.SKU,
        c.NameAr   AS CategoryName,
        p.Stock, p.MinStock, p.Unit,
        p.CostPrice, p.Price,
        p.Stock * p.CostPrice AS StockValue,
        CASE WHEN p.Stock=0        THEN 'out_of_stock'
             WHEN p.Stock<=p.MinStock THEN 'low_stock'
             ELSE 'in_stock' END  AS StockStatus
    FROM dbo.Products  p
    JOIN dbo.Categories c ON c.CategoryId = p.CategoryId
    WHERE p.IsDeleted=0 AND p.IsActive=1
    ORDER BY StockStatus, p.Name;

    -- Summary
    SELECT
        SUM(p.Stock * p.CostPrice)  AS TotalStockValue,
        SUM(CASE WHEN p.Stock=0 THEN 1 ELSE 0 END)        AS OutOfStockCount,
        SUM(CASE WHEN p.Stock>0 AND p.Stock<=p.MinStock THEN 1 ELSE 0 END) AS LowStockCount,
        SUM(CASE WHEN p.Stock>p.MinStock THEN 1 ELSE 0 END) AS InStockCount
    FROM dbo.Products p WHERE p.IsDeleted=0 AND p.IsActive=1;
END;
GO

PRINT 'SUCCESS: Reports module created.';
GO
