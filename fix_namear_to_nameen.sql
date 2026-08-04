SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ── usp_GetAllCategories ─────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetAllCategories
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        CategoryId,
        NameEn  AS NameAr,   -- return NameEn in the NameAr field for compatibility
        NameEn,
        Icon,
        (SELECT COUNT(*) FROM dbo.Products p WHERE p.CategoryId = c.CategoryId AND p.IsDeleted = 0) AS ProductCount
    FROM dbo.Categories c
    WHERE IsDeleted = 0
    ORDER BY CategoryId;
END;
GO
PRINT 'usp_GetAllCategories updated';
GO

-- ── usp_GetInventoryReport ───────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetInventoryReport
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        p.ProductId,
        p.Name,
        p.SKU,
        c.NameEn            AS CategoryName,
        p.Stock,
        p.MinStock,
        p.Unit,
        p.CostPrice,
        p.Price,
        p.Stock * p.CostPrice AS StockValue,
        CASE
            WHEN p.Stock = 0             THEN 'out_of_stock'
            WHEN p.Stock <= p.MinStock   THEN 'low_stock'
            ELSE                              'in_stock'
        END                 AS StockStatus
    FROM dbo.Products p
    LEFT JOIN dbo.Categories c ON c.CategoryId = p.CategoryId
    WHERE p.IsDeleted = 0
    ORDER BY p.Stock ASC;
END;
GO
PRINT 'usp_GetInventoryReport updated';
GO

-- ── usp_GetLowStockReport ────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetLowStockReport
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        p.ProductId,
        p.Name,
        p.SKU,
        c.NameEn  AS CategoryName,
        p.Stock,
        p.MinStock,
        p.Unit,
        CASE
            WHEN p.Stock = 0           THEN 'out_of_stock'
            WHEN p.Stock <= p.MinStock THEN 'low_stock'
            ELSE                            'in_stock'
        END       AS StockStatus,
        0         AS DaysToStockOut
    FROM dbo.Products p
    LEFT JOIN dbo.Categories c ON c.CategoryId = p.CategoryId
    WHERE p.IsDeleted = 0 AND p.Stock <= p.MinStock
    ORDER BY p.Stock ASC;
END;
GO
PRINT 'usp_GetLowStockReport updated';
GO

-- ── usp_GetTopProducts ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetTopProducts
    @TopN     INT      = 10,
    @DateFrom DATETIME = NULL,
    @DateTo   DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY, -30, GETDATE());
    IF @DateTo   IS NULL SET @DateTo   = GETDATE();

    SELECT TOP (@TopN)
        p.ProductId,
        p.Name              AS ProductName,
        p.SKU,
        c.NameEn            AS CategoryName,
        SUM(si.Quantity)    AS QuantitySold,
        SUM(si.Total)       AS Revenue,
        SUM((si.UnitPrice - p.CostPrice) * si.Quantity) AS Profit
    FROM dbo.SaleItems si
    JOIN dbo.Products  p  ON p.ProductId  = si.ProductId
    JOIN dbo.Sales     s  ON s.SaleId     = si.SaleId
    LEFT JOIN dbo.Categories c ON c.CategoryId = p.CategoryId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = N'completed'
    GROUP BY p.ProductId, p.Name, p.SKU, c.NameEn
    ORDER BY QuantitySold DESC;
END;
GO
PRINT 'usp_GetTopProducts updated';
GO

-- ── usp_GetProfitLossReport ──────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetProfitLossReport
    @DateFrom DATETIME = NULL,
    @DateTo   DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY, -30, GETDATE());
    IF @DateTo   IS NULL SET @DateTo   = GETDATE();

    -- Summary
    SELECT
        ISNULL(SUM(s.Total), 0)                                                         AS TotalRevenue,
        ISNULL(SUM(si_cost.TotalCost), 0)                                               AS TotalCost,
        ISNULL(SUM(s.Total), 0) - ISNULL(SUM(si_cost.TotalCost), 0)                    AS GrossProfit,
        ISNULL(SUM(s.Discount), 0)                                                      AS TotalDiscount,
        ISNULL(SUM(s.Tax), 0)                                                           AS TotalTax,
        ISNULL(SUM(s.Total), 0) - ISNULL(SUM(si_cost.TotalCost), 0) - ISNULL(SUM(s.Discount),0) AS NetProfit,
        CASE WHEN SUM(s.Total) > 0
             THEN ROUND((SUM(s.Total) - SUM(ISNULL(si_cost.TotalCost,0))) / SUM(s.Total) * 100, 1)
             ELSE 0 END                                                                  AS ProfitMargin,
        COUNT(DISTINCT s.SaleId)                                                        AS InvoiceCount,
        ISNULL(SUM(si_all.TotalQty), 0)                                                 AS ItemsSold
    FROM dbo.Sales s
    OUTER APPLY (
        SELECT SUM(si.Quantity * p.CostPrice) AS TotalCost
        FROM dbo.SaleItems si JOIN dbo.Products p ON p.ProductId = si.ProductId
        WHERE si.SaleId = s.SaleId
    ) si_cost
    OUTER APPLY (
        SELECT SUM(si.Quantity) AS TotalQty
        FROM dbo.SaleItems si WHERE si.SaleId = s.SaleId
    ) si_all
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = N'completed';

    -- By category
    SELECT
        c.NameEn   AS CategoryName,
        SUM(si.UnitPrice * si.Quantity)           AS Revenue,
        SUM(p.CostPrice * si.Quantity)            AS Cost,
        SUM((si.UnitPrice - p.CostPrice) * si.Quantity) AS Profit,
        CASE WHEN SUM(si.UnitPrice * si.Quantity) > 0
             THEN ROUND(SUM((si.UnitPrice - p.CostPrice) * si.Quantity) / SUM(si.UnitPrice * si.Quantity) * 100, 1)
             ELSE 0 END AS Margin
    FROM dbo.SaleItems si
    JOIN dbo.Products   p ON p.ProductId  = si.ProductId
    JOIN dbo.Sales      s ON s.SaleId     = si.SaleId
    LEFT JOIN dbo.Categories c ON c.CategoryId = p.CategoryId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = N'completed'
    GROUP BY c.CategoryId, c.NameEn
    ORDER BY Revenue DESC;
END;
GO
PRINT 'usp_GetProfitLossReport updated';
GO

PRINT '=== All NameAr references replaced with NameEn ===';
GO
