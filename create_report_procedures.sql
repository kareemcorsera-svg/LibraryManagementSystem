SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ── 1. Dashboard KPIs ─────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetDashboardKPIs
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        (SELECT COUNT(*) FROM dbo.Sales WHERE CAST(CreatedAt AS DATE) = CAST(GETDATE() AS DATE) AND Status = 'completed') AS TodaySales,
        (SELECT ISNULL(SUM(Total),0) FROM dbo.Sales WHERE CAST(CreatedAt AS DATE) = CAST(GETDATE() AS DATE) AND Status = 'completed') AS TodayRevenue,
        (SELECT COUNT(*) FROM dbo.Products WHERE IsActive = 1) AS TotalProducts,
        (SELECT COUNT(*) FROM dbo.Products WHERE Stock <= MinStock AND IsActive = 1) AS LowStockCount,
        (SELECT COUNT(*) FROM dbo.Customers WHERE IsActive = 1 AND IsDeleted = 0) AS TotalCustomers,
        (SELECT ISNULL(SUM(Total),0) FROM dbo.Sales WHERE MONTH(CreatedAt)=MONTH(GETDATE()) AND YEAR(CreatedAt)=YEAR(GETDATE()) AND Status='completed') AS MonthRevenue,
        (SELECT COUNT(*) FROM dbo.Sales WHERE MONTH(CreatedAt)=MONTH(GETDATE()) AND YEAR(CreatedAt)=YEAR(GETDATE()) AND Status='completed') AS MonthSalesCount,
        (SELECT ISNULL(AVG(Total),0) FROM dbo.Sales WHERE MONTH(CreatedAt)=MONTH(GETDATE()) AND YEAR(CreatedAt)=YEAR(GETDATE()) AND Status='completed') AS AverageInvoice;
END;
GO

-- ── 2. Sales Trend ────────────────────────────────────────────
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
        ISNULL(COUNT(s.SaleId), 0)      AS SalesCount,
        ISNULL(SUM(s.Total), 0)         AS Revenue,
        ISNULL(SUM(s.Total - s.Tax), 0) AS NetRevenue
    FROM DateRange d
    LEFT JOIN dbo.Sales s ON CAST(s.CreatedAt AS DATE) = d.SaleDate AND s.Status = 'completed'
    GROUP BY d.SaleDate
    ORDER BY d.SaleDate ASC;
END;
GO

-- ── 3. Top Products ───────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetTopProducts
    @TopN INT = 10, @DateFrom DATETIME = NULL, @DateTo DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY,-30,GETDATE());
    IF @DateTo   IS NULL SET @DateTo   = GETDATE();

    SELECT TOP (@TopN)
        p.ProductId,
        p.Name                          AS ProductName,
        p.SKU,
        c.NameAr                        AS CategoryName,
        SUM(si.Quantity)                AS QuantitySold,
        SUM(si.UnitPrice * si.Quantity) AS Revenue,
        SUM((si.UnitPrice - p.CostPrice) * si.Quantity) AS Profit
    FROM dbo.SaleItems si
    INNER JOIN dbo.Products   p ON si.ProductId = p.ProductId
    INNER JOIN dbo.Categories c ON p.CategoryId = c.CategoryId
    INNER JOIN dbo.Sales      s ON si.SaleId    = s.SaleId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = 'completed'
    GROUP BY p.ProductId, p.Name, p.SKU, c.NameAr, p.CostPrice
    ORDER BY QuantitySold DESC;
END;
GO

-- ── 4. Category Stats ─────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetCategoryStats
    @DateFrom DATETIME = NULL, @DateTo DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY,-30,GETDATE());
    IF @DateTo   IS NULL SET @DateTo   = GETDATE();

    SELECT
        c.CategoryId,
        c.NameAr                        AS CategoryName,
        SUM(si.Quantity)                AS TotalQuantity,
        SUM(si.UnitPrice * si.Quantity) AS Revenue,
        SUM((si.UnitPrice - p.CostPrice) * si.Quantity) AS Profit
    FROM dbo.Categories  c
    INNER JOIN dbo.Products  p  ON p.CategoryId = c.CategoryId
    INNER JOIN dbo.SaleItems si ON si.ProductId = p.ProductId
    INNER JOIN dbo.Sales     s  ON si.SaleId    = s.SaleId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = 'completed'
    GROUP BY c.CategoryId, c.NameAr
    ORDER BY Revenue DESC;
END;
GO

-- ── 5. Inventory Report ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetInventoryReport
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        p.ProductId,
        p.Name              AS ProductName,
        p.SKU,
        c.NameAr            AS CategoryName,
        p.Stock,
        p.MinStock,
        p.CostPrice,
        p.Price             AS SalePrice,
        p.Stock * p.CostPrice AS StockValue,
        CASE WHEN p.Stock = 0 THEN 'out_of_stock'
             WHEN p.Stock <= p.MinStock THEN 'low_stock'
             ELSE 'in_stock' END AS StockStatus,
        p.Unit
    FROM dbo.Products p
    INNER JOIN dbo.Categories c ON p.CategoryId = c.CategoryId
    WHERE p.IsActive = 1
    ORDER BY p.Stock ASC;

    SELECT
        COUNT(*)                    AS TotalProducts,
        SUM(p.Stock)                AS TotalUnits,
        SUM(p.Stock * p.CostPrice)  AS TotalValue,
        SUM(CASE WHEN p.Stock = 0 THEN 1 ELSE 0 END)                           AS OutOfStock,
        SUM(CASE WHEN p.Stock <= p.MinStock AND p.Stock > 0 THEN 1 ELSE 0 END) AS LowStock
    FROM dbo.Products p WHERE p.IsActive = 1;
END;
GO

-- ── 6. Detailed Sales Report ──────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetDetailedSalesReport
    @DateFrom DATETIME = NULL, @DateTo DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY,-30,GETDATE());
    IF @DateTo   IS NULL SET @DateTo   = GETDATE();

    SELECT
        s.InvoiceNumber,
        s.CreatedAt        AS SaleDate,
        ISNULL(s.CustomerName, N'عميل نقدي') AS CustomerName,
        s.EmployeeName,
        s.Subtotal, s.Discount, s.Tax, s.Total,
        s.PaymentMethod, s.Status
    FROM dbo.Sales s
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = 'completed'
    ORDER BY s.CreatedAt DESC;

    SELECT
        COUNT(*)      AS TotalInvoices,
        SUM(Subtotal) AS TotalSales,
        SUM(Discount) AS TotalDiscount,
        SUM(Tax)      AS TotalTax,
        SUM(Total)    AS TotalNet,
        AVG(Total)    AS AverageInvoice
    FROM dbo.Sales
    WHERE CreatedAt BETWEEN @DateFrom AND @DateTo AND Status = 'completed';
END;
GO

-- ── 7. Profit & Loss Report ───────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetProfitLossReport
    @DateFrom DATETIME = NULL, @DateTo DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY,-30,GETDATE());
    IF @DateTo   IS NULL SET @DateTo   = GETDATE();

    SELECT
        ISNULL(SUM(si.UnitPrice * si.Quantity), 0)                               AS TotalRevenue,
        ISNULL(SUM(p.CostPrice  * si.Quantity), 0)                               AS TotalCost,
        ISNULL(SUM((si.UnitPrice - p.CostPrice) * si.Quantity), 0)               AS GrossProfit,
        ISNULL(SUM(si.Discount), 0)                                              AS TotalDiscount,
        ISNULL(SUM(si.TaxAmount), 0)                                             AS TotalTax,
        ISNULL(SUM((si.UnitPrice - p.CostPrice) * si.Quantity - si.Discount), 0) AS NetProfit,
        CAST(CASE WHEN SUM(si.UnitPrice * si.Quantity) > 0
             THEN (SUM((si.UnitPrice - p.CostPrice) * si.Quantity) / SUM(si.UnitPrice * si.Quantity)) * 100
             ELSE 0 END AS DECIMAL(5,2))                                         AS ProfitMargin,
        ISNULL(SUM(si.Quantity), 0)                                              AS ItemsSold,
        COUNT(DISTINCT s.SaleId)                                                 AS InvoiceCount
    FROM dbo.Sales s
    INNER JOIN dbo.SaleItems si ON s.SaleId    = si.SaleId
    INNER JOIN dbo.Products  p  ON si.ProductId = p.ProductId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = 'completed';

    SELECT
        c.NameAr AS CategoryName,
        ISNULL(SUM(si.UnitPrice * si.Quantity), 0)             AS Revenue,
        ISNULL(SUM(p.CostPrice  * si.Quantity), 0)             AS Cost,
        ISNULL(SUM((si.UnitPrice - p.CostPrice) * si.Quantity), 0) AS Profit,
        CAST(CASE WHEN SUM(si.UnitPrice * si.Quantity) > 0
             THEN (SUM((si.UnitPrice - p.CostPrice) * si.Quantity) / SUM(si.UnitPrice * si.Quantity)) * 100
             ELSE 0 END AS DECIMAL(5,2)) AS Margin
    FROM dbo.Sales s
    INNER JOIN dbo.SaleItems  si ON s.SaleId    = si.SaleId
    INNER JOIN dbo.Products   p  ON si.ProductId = p.ProductId
    INNER JOIN dbo.Categories c  ON p.CategoryId = c.CategoryId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = 'completed'
    GROUP BY c.CategoryId, c.NameAr
    ORDER BY Profit DESC;
END;
GO

-- ── 8. Employee Performance ───────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetEmployeePerformance
    @DateFrom DATETIME = NULL, @DateTo DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY,-30,GETDATE());
    IF @DateTo   IS NULL SET @DateTo   = GETDATE();

    SELECT
        s.EmployeeId                    AS UserId,
        s.EmployeeName,
        COUNT(DISTINCT s.SaleId)        AS InvoiceCount,
        ISNULL(SUM(s.Total), 0)         AS TotalSales,
        ISNULL(AVG(s.Total), 0)         AS AverageInvoice,
        ISNULL(SUM(si_total.TotalQty),0) AS ItemsSold
    FROM dbo.Sales s
    OUTER APPLY (
        SELECT SUM(si.Quantity) AS TotalQty FROM dbo.SaleItems si WHERE si.SaleId = s.SaleId
    ) si_total
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = 'completed'
    GROUP BY s.EmployeeId, s.EmployeeName
    ORDER BY TotalSales DESC;
END;
GO

-- ── 9. Top Customers ──────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetTopCustomers
    @TopN INT = 10, @DateFrom DATETIME = NULL, @DateTo DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY,-30,GETDATE());
    IF @DateTo   IS NULL SET @DateTo   = GETDATE();

    SELECT TOP (@TopN)
        c.CustomerId,
        c.FullName       AS CustomerName,
        c.Phone          AS PhoneNumber,
        COUNT(s.SaleId)  AS PurchaseCount,
        SUM(s.Total)     AS TotalSpent,
        AVG(s.Total)     AS AveragePurchase,
        MAX(s.CreatedAt) AS LastPurchase,
        c.MembershipType
    FROM dbo.Customers c
    INNER JOIN dbo.Sales s ON c.CustomerId = s.CustomerId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo AND s.Status = 'completed'
    GROUP BY c.CustomerId, c.FullName, c.Phone, c.MembershipType
    ORDER BY TotalSpent DESC;
END;
GO

-- ── 10. Low Stock Report ──────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetLowStockReport
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        p.ProductId,
        p.Name   AS ProductName,
        p.SKU,
        c.NameAr AS CategoryName,
        p.Stock,
        p.MinStock,
        p.Unit,
        CASE WHEN p.Stock = 0 THEN 'out_of_stock'
             WHEN p.Stock <= p.MinStock THEN 'low_stock'
             ELSE 'in_stock' END AS StockStatus
    FROM dbo.Products p
    INNER JOIN dbo.Categories c ON p.CategoryId = c.CategoryId
    WHERE p.Stock <= p.MinStock AND p.IsActive = 1
    ORDER BY p.Stock ASC;
END;
GO

PRINT 'All 10 report stored procedures created successfully!';
GO
