SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

CREATE OR ALTER PROCEDURE dbo.usp_GetSalesTrend
    @Days INT = 7
AS
BEGIN
    SET NOCOUNT ON;

    WITH DateRange AS (
        SELECT CAST(DATEADD(DAY, -n, CAST(GETDATE() AS DATE)) AS DATE) AS SaleDate
        FROM (SELECT TOP (@Days) ROW_NUMBER() OVER (ORDER BY object_id) - 1 AS n FROM sys.objects) t
    )
    SELECT
        d.SaleDate,
        -- Short day name for chart label
        LEFT(DATENAME(WEEKDAY, d.SaleDate), 3)  AS DayName,
        ISNULL(COUNT(s.SaleId), 0)              AS SalesCount,
        ISNULL(SUM(s.Total), 0)                 AS Sales,
        ISNULL(SUM(s.Total - s.Tax), 0)         AS Profit
    FROM DateRange d
    LEFT JOIN dbo.Sales s ON CAST(s.CreatedAt AS DATE) = d.SaleDate AND s.Status = N'completed'
    GROUP BY d.SaleDate
    ORDER BY d.SaleDate ASC;
END;
GO
PRINT 'usp_GetSalesTrend updated — columns: SaleDate, DayName, SalesCount, Sales, Profit';
GO
