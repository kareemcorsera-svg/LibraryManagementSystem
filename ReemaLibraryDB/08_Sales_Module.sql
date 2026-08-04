SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ============================================================
--  TABLE: Sales
-- ============================================================
IF OBJECT_ID(N'dbo.SaleItems','U') IS NOT NULL DROP TABLE dbo.SaleItems;
IF OBJECT_ID(N'dbo.Sales','U')     IS NOT NULL DROP TABLE dbo.Sales;
GO

CREATE TABLE dbo.Sales
(
    SaleId          INT             NOT NULL IDENTITY(1,1),
    InvoiceNumber   NVARCHAR(20)    NOT NULL,
    CustomerId      INT             NULL,
    CustomerName    NVARCHAR(150)   NULL,
    EmployeeId      INT             NOT NULL,
    EmployeeName    NVARCHAR(150)   NOT NULL,
    Subtotal        DECIMAL(12,2)   NOT NULL,
    Discount        DECIMAL(12,2)   NOT NULL CONSTRAINT DF_Sales_Discount DEFAULT 0,
    Tax             DECIMAL(12,2)   NOT NULL CONSTRAINT DF_Sales_Tax      DEFAULT 0,
    Total           DECIMAL(12,2)   NOT NULL,
    PaymentMethod   NVARCHAR(20)    NOT NULL CONSTRAINT DF_Sales_Payment  DEFAULT N'cash'
                    CONSTRAINT CK_Sales_Payment CHECK (PaymentMethod IN (N'cash',N'card',N'transfer')),
    Status          NVARCHAR(20)    NOT NULL CONSTRAINT DF_Sales_Status   DEFAULT N'completed'
                    CONSTRAINT CK_Sales_Status  CHECK (Status          IN (N'completed',N'pending',N'refunded')),
    Notes           NVARCHAR(500)   NULL,
    CreatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Sales_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Sales_UpdatedAt DEFAULT SYSUTCDATETIME(),

    CONSTRAINT PK_Sales            PRIMARY KEY CLUSTERED (SaleId),
    CONSTRAINT UQ_Sales_Invoice    UNIQUE (InvoiceNumber),
    CONSTRAINT FK_Sales_Customer   FOREIGN KEY (CustomerId)  REFERENCES dbo.Customers  (CustomerId) ON DELETE SET NULL,
    CONSTRAINT FK_Sales_Employee   FOREIGN KEY (EmployeeId)  REFERENCES auth.Users     (UserId)
);
GO

CREATE NONCLUSTERED INDEX IX_Sales_CustomerId  ON dbo.Sales (CustomerId)  WHERE CustomerId IS NOT NULL;
CREATE NONCLUSTERED INDEX IX_Sales_CreatedAt   ON dbo.Sales (CreatedAt DESC);
CREATE NONCLUSTERED INDEX IX_Sales_Status      ON dbo.Sales (Status);
GO

-- ============================================================
--  TABLE: SaleItems
-- ============================================================
CREATE TABLE dbo.SaleItems
(
    SaleItemId   INT             NOT NULL IDENTITY(1,1),
    SaleId       INT             NOT NULL,
    ProductId    INT             NOT NULL,
    ProductName  NVARCHAR(200)   NOT NULL,
    SKU          NVARCHAR(50)    NOT NULL,
    Quantity     INT             NOT NULL CONSTRAINT CK_SaleItems_Qty CHECK (Quantity > 0),
    UnitPrice    DECIMAL(10,2)   NOT NULL,
    Discount     DECIMAL(10,2)   NOT NULL CONSTRAINT DF_SI_Discount DEFAULT 0,
    TaxAmount    DECIMAL(10,2)   NOT NULL CONSTRAINT DF_SI_Tax      DEFAULT 0,
    Total        DECIMAL(10,2)   NOT NULL,

    CONSTRAINT PK_SaleItems        PRIMARY KEY CLUSTERED (SaleItemId),
    CONSTRAINT FK_SaleItems_Sale    FOREIGN KEY (SaleId)    REFERENCES dbo.Sales    (SaleId)    ON DELETE CASCADE,
    CONSTRAINT FK_SaleItems_Product FOREIGN KEY (ProductId) REFERENCES dbo.Products (ProductId)
);
GO

CREATE NONCLUSTERED INDEX IX_SaleItems_SaleId    ON dbo.SaleItems (SaleId);
CREATE NONCLUSTERED INDEX IX_SaleItems_ProductId ON dbo.SaleItems (ProductId);
GO

-- ============================================================
--  HELPER: Next Invoice Number
-- ============================================================
IF OBJECT_ID(N'dbo.fn_NextInvoiceNumber','FN') IS NOT NULL DROP FUNCTION dbo.fn_NextInvoiceNumber;
GO
CREATE FUNCTION dbo.fn_NextInvoiceNumber()
RETURNS NVARCHAR(20)
AS
BEGIN
    DECLARE @Next INT;
    SELECT @Next = ISNULL(MAX(CAST(SUBSTRING(InvoiceNumber,5,10) AS INT)),99000) + 1
    FROM dbo.Sales;
    RETURN N'INV-' + RIGHT('00000' + CAST(@Next AS NVARCHAR), 5);
END;
GO

-- ============================================================
--  SP: usp_GetSales
-- ============================================================
IF OBJECT_ID(N'dbo.usp_GetSales','P') IS NOT NULL DROP PROCEDURE dbo.usp_GetSales;
GO
CREATE PROCEDURE dbo.usp_GetSales
(
    @Search     NVARCHAR(200) = NULL,
    @Status     NVARCHAR(20)  = NULL,
    @DateFrom   DATETIME2     = NULL,
    @DateTo     DATETIME2     = NULL,
    @PageNumber INT           = 1,
    @PageSize   INT           = 20,
    @TotalCount INT           OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    SELECT @TotalCount = COUNT(*) FROM dbo.Sales
    WHERE (@Search   IS NULL OR InvoiceNumber LIKE N'%'+@Search+N'%' OR CustomerName LIKE N'%'+@Search+N'%')
      AND (@Status   IS NULL OR Status = @Status)
      AND (@DateFrom IS NULL OR CreatedAt >= @DateFrom)
      AND (@DateTo   IS NULL OR CreatedAt <= @DateTo);

    SELECT SaleId, InvoiceNumber, CustomerId, CustomerName, EmployeeId, EmployeeName,
           Subtotal, Discount, Tax, Total, PaymentMethod, Status, Notes, CreatedAt
    FROM dbo.Sales
    WHERE (@Search   IS NULL OR InvoiceNumber LIKE N'%'+@Search+N'%' OR CustomerName LIKE N'%'+@Search+N'%')
      AND (@Status   IS NULL OR Status = @Status)
      AND (@DateFrom IS NULL OR CreatedAt >= @DateFrom)
      AND (@DateTo   IS NULL OR CreatedAt <= @DateTo)
    ORDER BY CreatedAt DESC
    OFFSET (@PageNumber-1)*@PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
END;
GO

-- ============================================================
--  SP: usp_GetSaleById (with items)
-- ============================================================
IF OBJECT_ID(N'dbo.usp_GetSaleById','P') IS NOT NULL DROP PROCEDURE dbo.usp_GetSaleById;
GO
CREATE PROCEDURE dbo.usp_GetSaleById (@SaleId INT)
AS BEGIN
    SET NOCOUNT ON;
    SELECT * FROM dbo.Sales     WHERE SaleId = @SaleId;
    SELECT * FROM dbo.SaleItems WHERE SaleId = @SaleId;
END;
GO

-- ============================================================
--  SP: usp_CreateSale  ← Core business logic
-- ============================================================
IF OBJECT_ID(N'dbo.usp_CreateSale','P') IS NOT NULL DROP PROCEDURE dbo.usp_CreateSale;
GO
CREATE PROCEDURE dbo.usp_CreateSale
(
    @CustomerId    INT             = NULL,
    @CustomerName  NVARCHAR(150)   = NULL,
    @EmployeeId    INT,
    @EmployeeName  NVARCHAR(150),
    @Discount      DECIMAL(12,2)   = 0,
    @PaymentMethod NVARCHAR(20)    = N'cash',
    @Notes         NVARCHAR(500)   = NULL,
    @TaxRate       DECIMAL(5,4)    = 0.15,
    -- Items JSON: pass as TVP via application layer (we use temp table approach here)
    @ItemsXml      XML,
    @SaleId        INT             OUTPUT,
    @InvoiceNumber NVARCHAR(20)    OUTPUT,
    @ResultCode    INT             OUTPUT,
    @Message       NVARCHAR(500)   OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @ResultCode = 0; SET @Message = N'';

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Parse items from XML
        CREATE TABLE #Items
        (
            ProductId INT, Quantity INT, UnitPrice DECIMAL(10,2), ItemDiscount DECIMAL(10,2)
        );

        INSERT INTO #Items (ProductId, Quantity, UnitPrice, ItemDiscount)
        SELECT
            item.value('(ProductId)[1]',    'INT'),
            item.value('(Quantity)[1]',     'INT'),
            item.value('(UnitPrice)[1]',    'DECIMAL(10,2)'),
            ISNULL(item.value('(Discount)[1]', 'DECIMAL(10,2)'), 0)
        FROM @ItemsXml.nodes('/Items/Item') AS T(item);

        -- Validate items exist and have enough stock
        IF EXISTS (
            SELECT 1 FROM #Items i
            LEFT JOIN dbo.Products p ON p.ProductId = i.ProductId AND p.IsDeleted = 0
            WHERE p.ProductId IS NULL OR p.Stock < i.Quantity
        )
        BEGIN
            ROLLBACK TRANSACTION;
            SET @ResultCode = -1;
            SET @Message    = N'أحد المنتجات غير موجود أو المخزون غير كافٍ.';
            RETURN;
        END

        -- Calculate totals
        DECLARE @Subtotal DECIMAL(12,2);
        SELECT @Subtotal = SUM((UnitPrice * Quantity) - ItemDiscount) FROM #Items;

        DECLARE @TaxAmt   DECIMAL(12,2) = ROUND(@Subtotal * @TaxRate, 2);
        DECLARE @Total    DECIMAL(12,2) = @Subtotal + @TaxAmt - @Discount;

        -- Generate invoice number
        SET @InvoiceNumber = dbo.fn_NextInvoiceNumber();

        -- Insert sale header
        INSERT INTO dbo.Sales (InvoiceNumber, CustomerId, CustomerName, EmployeeId, EmployeeName,
                               Subtotal, Discount, Tax, Total, PaymentMethod, Notes)
        VALUES (@InvoiceNumber, @CustomerId, @CustomerName, @EmployeeId, @EmployeeName,
                @Subtotal, @Discount, @TaxAmt, @Total, @PaymentMethod, @Notes);

        SET @SaleId = SCOPE_IDENTITY();

        -- Insert sale items + deduct stock
        INSERT INTO dbo.SaleItems (SaleId, ProductId, ProductName, SKU, Quantity, UnitPrice, Discount, TaxAmount, Total)
        SELECT
            @SaleId,
            i.ProductId,
            p.Name,
            p.SKU,
            i.Quantity,
            i.UnitPrice,
            i.ItemDiscount,
            ROUND(((i.UnitPrice * i.Quantity) - i.ItemDiscount) * @TaxRate, 2),
            (i.UnitPrice * i.Quantity) - i.ItemDiscount
        FROM #Items i
        JOIN dbo.Products p ON p.ProductId = i.ProductId;

        -- Deduct stock
        UPDATE p SET p.Stock = p.Stock - i.Quantity
        FROM dbo.Products p JOIN #Items i ON i.ProductId = p.ProductId;

        -- Add loyalty points (1 point per 100 SYP spent)
        IF @CustomerId IS NOT NULL
        BEGIN
            DECLARE @Points INT = CAST(@Total / 100 AS INT);
            IF @Points > 0
                UPDATE dbo.Customers
                SET LoyaltyPoints  = LoyaltyPoints  + @Points,
                    TotalPurchases = TotalPurchases + @Total
                WHERE CustomerId = @CustomerId;
        END

        DROP TABLE #Items;
        COMMIT TRANSACTION;

        SET @Message = N'تم إنشاء الفاتورة ' + @InvoiceNumber + N' بنجاح.';
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SET @ResultCode = -99;
        SET @Message    = N'خطأ: ' + ERROR_MESSAGE();
        THROW;
    END CATCH
END;
GO

-- ============================================================
--  SP: usp_UpdateSaleStatus
-- ============================================================
IF OBJECT_ID(N'dbo.usp_UpdateSaleStatus','P') IS NOT NULL DROP PROCEDURE dbo.usp_UpdateSaleStatus;
GO
CREATE PROCEDURE dbo.usp_UpdateSaleStatus
(
    @SaleId INT, @Status NVARCHAR(20),
    @ResultCode INT OUTPUT, @Message NVARCHAR(500) OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM dbo.Sales WHERE SaleId=@SaleId)
    BEGIN SET @ResultCode=-1; SET @Message=N'الفاتورة غير موجودة.'; RETURN; END
    UPDATE dbo.Sales SET Status=@Status WHERE SaleId=@SaleId;
    SET @ResultCode=0; SET @Message=N'تم تحديث حالة الفاتورة.';
END;
GO

PRINT 'SUCCESS: Sales module created.';
GO
