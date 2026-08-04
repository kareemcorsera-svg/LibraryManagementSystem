SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- Drop old function if exists
IF OBJECT_ID(N'dbo.fn_NextInvoiceNumber', 'FN') IS NOT NULL
    DROP FUNCTION dbo.fn_NextInvoiceNumber;
GO

PRINT 'Old fn_NextInvoiceNumber dropped';
GO

-- The usp_CreateSale already handles invoice number generation inline.
-- The sequence is created and will be used directly in usp_CreateSale via NEXT VALUE FOR.
-- Update usp_CreateSale to use the sequence directly:

CREATE OR ALTER PROCEDURE dbo.usp_CreateSale
(
    @EmployeeId    INT,
    @EmployeeName  NVARCHAR(150),
    @CustomerId    INT            = NULL,
    @CustomerName  NVARCHAR(150)  = NULL,
    @ItemsXml      XML,
    @Discount      DECIMAL(10,2)  = 0,
    @PaymentMethod NVARCHAR(20)   = N'cash',
    @TaxRate       DECIMAL(5,4)   = 0.15,
    @Notes         NVARCHAR(500)  = NULL,
    @SaleId        INT            OUTPUT,
    @InvoiceNumber NVARCHAR(50)   OUTPUT,
    @ResultCode    INT            OUTPUT,
    @Message       NVARCHAR(500)  OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    SET @ResultCode = 0; SET @Message = N''; SET @SaleId = 0; SET @InvoiceNumber = N'';

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Parse XML items into temp table
        CREATE TABLE #Items (
            ProductId  INT,
            Quantity   INT,
            UnitPrice  DECIMAL(10,2),
            Discount   DECIMAL(10,2)
        );

        INSERT INTO #Items (ProductId, Quantity, UnitPrice, Discount)
        SELECT
            x.item.value('(ProductId)[1]',  'INT'),
            x.item.value('(Quantity)[1]',   'INT'),
            x.item.value('(UnitPrice)[1]',  'DECIMAL(10,2)'),
            ISNULL(x.item.value('(Discount)[1]', 'DECIMAL(10,2)'), 0)
        FROM @ItemsXml.nodes('/Items/Item') AS x(item);

        IF NOT EXISTS (SELECT 1 FROM #Items)
        BEGIN
            SET @ResultCode = -1; SET @Message = N'Sale must contain at least one item';
            ROLLBACK; RETURN;
        END

        -- Stock validation
        DECLARE @InsufficientProduct NVARCHAR(200);
        DECLARE @AvailableStock INT;
        DECLARE @RequestedQty INT;

        SELECT TOP 1
            @InsufficientProduct = p.Name,
            @AvailableStock      = p.Stock,
            @RequestedQty        = i.Quantity
        FROM #Items i
        JOIN dbo.Products p ON p.ProductId = i.ProductId AND p.IsDeleted = 0
        WHERE p.Stock < i.Quantity;

        IF @InsufficientProduct IS NOT NULL
        BEGIN
            SET @ResultCode = -3;
            SET @Message = N'Insufficient stock for: ' + @InsufficientProduct +
                           N' (available: ' + CAST(@AvailableStock AS NVARCHAR) +
                           N', requested: ' + CAST(@RequestedQty AS NVARCHAR) + N')';
            ROLLBACK; RETURN;
        END

        IF EXISTS (
            SELECT 1 FROM #Items i
            LEFT JOIN dbo.Products p ON p.ProductId = i.ProductId AND p.IsDeleted = 0
            WHERE p.ProductId IS NULL
        )
        BEGIN
            SET @ResultCode = -2; SET @Message = N'One or more products not found';
            ROLLBACK; RETURN;
        END

        -- Calculate totals
        DECLARE @Subtotal DECIMAL(10,2);
        SELECT @Subtotal = SUM(Quantity * UnitPrice - Discount) FROM #Items;

        DECLARE @TaxAmount DECIMAL(10,2) = ROUND((@Subtotal - @Discount) * @TaxRate, 2);
        DECLARE @Total     DECIMAL(10,2) = @Subtotal - @Discount + @TaxAmount;

        -- ── Atomic invoice number using SEQUENCE ──────────────────
        DECLARE @Seq  INT = NEXT VALUE FOR dbo.seq_InvoiceNumber;
        DECLARE @Year NVARCHAR(4) = CAST(YEAR(SYSUTCDATETIME()) AS NVARCHAR(4));
        SET @InvoiceNumber = N'INV-' + @Year + RIGHT('0000' + CAST(@Seq AS NVARCHAR), 4);

        -- Insert sale header
        INSERT INTO dbo.Sales
            (EmployeeId, EmployeeName, CustomerId, CustomerName, InvoiceNumber,
             Subtotal, Discount, Tax, Total, PaymentMethod, Notes, Status, CreatedAt)
        VALUES
            (@EmployeeId, @EmployeeName, @CustomerId, @CustomerName, @InvoiceNumber,
             @Subtotal, @Discount, @TaxAmount, @Total, @PaymentMethod, @Notes, N'completed', SYSUTCDATETIME());

        SET @SaleId = SCOPE_IDENTITY();

        -- Insert sale items
        INSERT INTO dbo.SaleItems (SaleId, ProductId, ProductName, SKU, Quantity, UnitPrice, Discount, TaxAmount, Total)
        SELECT
            @SaleId, i.ProductId, p.Name, p.SKU, i.Quantity, i.UnitPrice, i.Discount,
            ROUND(i.Quantity * i.UnitPrice * @TaxRate, 2),
            i.Quantity * i.UnitPrice - i.Discount
        FROM #Items i
        JOIN dbo.Products p ON p.ProductId = i.ProductId;

        -- Deduct stock
        UPDATE p
        SET p.Stock     = p.Stock - i.Quantity,
            p.UpdatedAt = SYSUTCDATETIME()
        FROM dbo.Products p
        JOIN #Items i ON p.ProductId = i.ProductId;

        -- Update customer total purchases
        IF @CustomerId IS NOT NULL
            UPDATE dbo.Customers
            SET TotalPurchases = TotalPurchases + @Total, UpdatedAt = SYSUTCDATETIME()
            WHERE CustomerId = @CustomerId;

        DROP TABLE #Items;

        COMMIT;
        SET @ResultCode = 0;
        SET @Message    = N'Sale ' + @InvoiceNumber + N' created successfully';

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        IF OBJECT_ID('tempdb..#Items') IS NOT NULL DROP TABLE #Items;
        SET @ResultCode = -99;
        SET @Message    = N'Error: ' + ERROR_MESSAGE();
        THROW;
    END CATCH;
END;
GO
PRINT 'usp_CreateSale updated — uses SEQUENCE for atomic invoice numbers';
GO
