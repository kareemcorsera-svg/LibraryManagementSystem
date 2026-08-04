SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- Use NameEn instead of NameAr to avoid encoding issues
CREATE OR ALTER PROCEDURE dbo.usp_GetCategoryStats
    @DateFrom DATETIME = NULL,
    @DateTo   DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY, -30, GETDATE());
    IF @DateTo   IS NULL SET @DateTo   = GETDATE();

    DECLARE @TotalRevenue DECIMAL(18,2);
    SELECT @TotalRevenue = ISNULL(SUM(si.UnitPrice * si.Quantity), 1)
    FROM dbo.SaleItems si
    INNER JOIN dbo.Sales s ON si.SaleId = s.SaleId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = N'completed';

    SELECT
        c.CategoryId,
        c.NameEn                                                        AS CategoryName,
        SUM(si.Quantity)                                                AS TotalQuantity,
        SUM(si.UnitPrice * si.Quantity)                                 AS Revenue,
        SUM((si.UnitPrice - p.CostPrice) * si.Quantity)                 AS Profit,
        ROUND(SUM(si.UnitPrice * si.Quantity) / @TotalRevenue * 100, 1) AS Percentage
    FROM dbo.Categories  c
    INNER JOIN dbo.Products  p  ON p.CategoryId = c.CategoryId AND p.IsDeleted = 0
    INNER JOIN dbo.SaleItems si ON si.ProductId = p.ProductId
    INNER JOIN dbo.Sales     s  ON si.SaleId    = s.SaleId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = N'completed'
    GROUP BY c.CategoryId, c.NameEn
    ORDER BY Revenue DESC;
END;
GO
PRINT 'usp_GetCategoryStats updated — uses NameEn';
GO
