-- ================================================================================
-- Detailed Reports - Stored Procedures
-- مكتبة ريما - Reema Library System
-- ================================================================================

USE ReemaLibraryDB;
GO

-- ────────────────────────────────────────────────────────────────────────────────
-- 1. Detailed Sales Report - تقرير المبيعات التفصيلي
-- ────────────────────────────────────────────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetDetailedSalesReport
    @DateFrom DATETIME = NULL,
    @DateTo   DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Default to last 30 days if not specified
    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY, -30, GETDATE());
    IF @DateTo IS NULL SET @DateTo = GETDATE();

    -- Sales List
    SELECT 
        s.InvoiceNumber,
        s.CreatedAt AS SaleDate,
        ISNULL(c.FullName, 'عميل نقدي') AS CustomerName,
        u.FullName AS EmployeeName,
        s.Subtotal,
        s.Discount,
        s.Tax,
        s.Total,
        s.PaymentMethod,
        s.Status
    FROM sales.Sales s
    LEFT JOIN customers.Customers c ON s.CustomerId = c.CustomerId
    INNER JOIN auth.Users u ON s.UserId = u.UserId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo
        AND s.Status = 'completed'
    ORDER BY s.CreatedAt DESC;

    -- Summary
    SELECT 
        COUNT(*) AS TotalInvoices,
        SUM(Subtotal) AS TotalSales,
        SUM(Discount) AS TotalDiscount,
        SUM(Tax) AS TotalTax,
        SUM(Total) AS TotalNet,
        AVG(Total) AS AverageInvoice
    FROM sales.Sales
    WHERE CreatedAt BETWEEN @DateFrom AND @DateTo
        AND Status = 'completed';
END;
GO

-- ────────────────────────────────────────────────────────────────────────────────
-- 2. Profit & Loss Report - تقرير الأرباح والخسائر
-- ────────────────────────────────────────────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetProfitLossReport
    @DateFrom DATETIME = NULL,
    @DateTo   DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY, -30, GETDATE());
    IF @DateTo IS NULL SET @DateTo = GETDATE();

    -- Overall Summary
    SELECT 
        SUM(si.UnitPrice * si.Quantity) AS TotalRevenue,
        SUM(p.CostPrice * si.Quantity) AS TotalCost,
        SUM((si.UnitPrice - p.CostPrice) * si.Quantity) AS GrossProfit,
        SUM(si.Discount) AS TotalDiscount,
        SUM(si.TaxAmount) AS TotalTax,
        SUM((si.UnitPrice - p.CostPrice) * si.Quantity - si.Discount) AS NetProfit,
        CAST(
            CASE 
                WHEN SUM(si.UnitPrice * si.Quantity) > 0 
                THEN (SUM((si.UnitPrice - p.CostPrice) * si.Quantity) / SUM(si.UnitPrice * si.Quantity)) * 100
                ELSE 0 
            END AS DECIMAL(5,2)
        ) AS ProfitMargin,
        SUM(si.Quantity) AS ItemsSold,
        COUNT(DISTINCT s.SaleId) AS InvoiceCount
    FROM sales.Sales s
    INNER JOIN sales.SaleItems si ON s.SaleId = si.SaleId
    INNER JOIN products.Products p ON si.ProductId = p.ProductId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo
        AND s.Status = 'completed';

    -- By Category
    SELECT 
        c.NameAr AS CategoryName,
        SUM(si.UnitPrice * si.Quantity) AS Revenue,
        SUM(p.CostPrice * si.Quantity) AS Cost,
        SUM((si.UnitPrice - p.CostPrice) * si.Quantity) AS Profit,
        CAST(
            CASE 
                WHEN SUM(si.UnitPrice * si.Quantity) > 0 
                THEN (SUM((si.UnitPrice - p.CostPrice) * si.Quantity) / SUM(si.UnitPrice * si.Quantity)) * 100
                ELSE 0 
            END AS DECIMAL(5,2)
        ) AS Margin
    FROM sales.Sales s
    INNER JOIN sales.SaleItems si ON s.SaleId = si.SaleId
    INNER JOIN products.Products p ON si.ProductId = p.ProductId
    INNER JOIN products.Categories c ON p.CategoryId = c.CategoryId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo
        AND s.Status = 'completed'
    GROUP BY c.CategoryId, c.NameAr
    ORDER BY Profit DESC;
END;
GO

-- ────────────────────────────────────────────────────────────────────────────────
-- 3. Employee Performance Report - تقرير أداء الموظفين
-- ────────────────────────────────────────────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetEmployeePerformance
    @DateFrom DATETIME = NULL,
    @DateTo   DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY, -30, GETDATE());
    IF @DateTo IS NULL SET @DateTo = GETDATE();

    SELECT 
        u.UserId,
        u.FullName AS EmployeeName,
        COUNT(DISTINCT s.SaleId) AS InvoiceCount,
        SUM(s.Total) AS TotalSales,
        SUM(
            (SELECT SUM((si.UnitPrice - p.CostPrice) * si.Quantity)
             FROM sales.SaleItems si
             INNER JOIN products.Products p ON si.ProductId = p.ProductId
             WHERE si.SaleId = s.SaleId)
        ) AS TotalProfit,
        AVG(s.Total) AS AverageInvoice,
        SUM(
            (SELECT SUM(si.Quantity)
             FROM sales.SaleItems si
             WHERE si.SaleId = s.SaleId)
        ) AS ItemsSold
    FROM auth.Users u
    INNER JOIN sales.Sales s ON u.UserId = s.UserId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo
        AND s.Status = 'completed'
    GROUP BY u.UserId, u.FullName
    ORDER BY TotalSales DESC;
END;
GO

-- ────────────────────────────────────────────────────────────────────────────────
-- 4. Top Customers Report - تقرير أفضل العملاء
-- ────────────────────────────────────────────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetTopCustomers
    @TopN     INT = 10,
    @DateFrom DATETIME = NULL,
    @DateTo   DATETIME = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @DateFrom IS NULL SET @DateFrom = DATEADD(DAY, -30, GETDATE());
    IF @DateTo IS NULL SET @DateTo = GETDATE();

    SELECT TOP (@TopN)
        c.CustomerId,
        c.FullName AS CustomerName,
        c.PhoneNumber,
        COUNT(s.SaleId) AS PurchaseCount,
        SUM(s.Total) AS TotalSpent,
        AVG(s.Total) AS AveragePurchase,
        MAX(s.CreatedAt) AS LastPurchase,
        c.MembershipType
    FROM customers.Customers c
    INNER JOIN sales.Sales s ON c.CustomerId = s.CustomerId
    WHERE s.CreatedAt BETWEEN @DateFrom AND @DateTo
        AND s.Status = 'completed'
    GROUP BY c.CustomerId, c.FullName, c.PhoneNumber, c.MembershipType
    ORDER BY TotalSpent DESC;
END;
GO

-- ────────────────────────────────────────────────────────────────────────────────
-- 5. Low Stock Report - تقرير المنتجات منخفضة المخزون
-- ────────────────────────────────────────────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_GetLowStockReport
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        p.ProductId,
        p.Name,
        p.SKU,
        c.NameAr AS CategoryName,
        p.Stock,
        p.MinStock,
        p.Unit,
        p.StockStatus,
        CASE 
            WHEN p.Stock = 0 THEN 0
            WHEN p.Stock <= p.MinStock THEN 7
            ELSE 30
        END AS DaysToStockOut
    FROM products.Products p
    INNER JOIN products.Categories c ON p.CategoryId = c.CategoryId
    WHERE p.Stock <= p.MinStock
        AND p.IsActive = 1
    ORDER BY 
        CASE p.StockStatus
            WHEN 'out_of_stock' THEN 1
            WHEN 'low_stock' THEN 2
            ELSE 3
        END,
        p.Stock ASC;
END;
GO

-- ────────────────────────────────────────────────────────────────────────────────
-- Test Queries
-- ────────────────────────────────────────────────────────────────────────────────

-- Test Detailed Sales Report
-- EXEC dbo.usp_GetDetailedSalesReport @DateFrom = '2024-01-01', @DateTo = '2024-12-31';

-- Test Profit & Loss Report
-- EXEC dbo.usp_GetProfitLossReport @DateFrom = '2024-01-01', @DateTo = '2024-12-31';

-- Test Employee Performance
-- EXEC dbo.usp_GetEmployeePerformance @DateFrom = '2024-01-01', @DateTo = '2024-12-31';

-- Test Top Customers
-- EXEC dbo.usp_GetTopCustomers @TopN = 20, @DateFrom = '2024-01-01', @DateTo = '2024-12-31';

-- Test Low Stock Report
-- EXEC dbo.usp_GetLowStockReport;
