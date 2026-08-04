SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ── usp_UpdateProduct ────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_UpdateProduct
(
    @ProductId   INT,
    @Name        NVARCHAR(200),
    @SKU         NVARCHAR(50),
    @Barcode     NVARCHAR(50)   = NULL,
    @CategoryId  INT,
    @Description NVARCHAR(1000) = NULL,
    @Price       DECIMAL(10,2),
    @CostPrice   DECIMAL(10,2),
    @MinStock    INT            = 5,
    @Unit        NVARCHAR(20)   = N'Unit',
    @ImageUrl    NVARCHAR(500)  = NULL,
    @IsActive    BIT            = 1,
    @ResultCode  INT            OUTPUT,
    @Message     NVARCHAR(500)  OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductId = @ProductId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Product not found'; RETURN; END

    IF EXISTS (SELECT 1 FROM dbo.Products WHERE SKU = @SKU AND ProductId <> @ProductId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -2; SET @Message = N'SKU already used by another product'; RETURN; END

    IF EXISTS (SELECT 1 FROM dbo.Products WHERE Name = @Name AND ProductId <> @ProductId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -3; SET @Message = N'Product name already used by another product'; RETURN; END

    UPDATE dbo.Products
    SET Name        = @Name,
        SKU         = @SKU,
        Barcode     = ISNULL(@Barcode, Barcode),
        CategoryId  = @CategoryId,
        Description = @Description,
        Price       = @Price,
        CostPrice   = @CostPrice,
        MinStock    = @MinStock,
        Unit        = @Unit,
        ImageUrl    = ISNULL(@ImageUrl, ImageUrl),
        IsActive    = @IsActive,
        UpdatedAt   = SYSUTCDATETIME()
    WHERE ProductId = @ProductId;

    SET @ResultCode = 0; SET @Message = N'Product updated successfully';
END;
GO
PRINT 'usp_UpdateProduct updated';
GO

-- ── usp_CreateSupplier ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_CreateSupplier
(
    @Name        NVARCHAR(150),
    @Phone       NVARCHAR(20)  = NULL,
    @Email       NVARCHAR(254) = NULL,
    @Address     NVARCHAR(300) = NULL,
    @Notes       NVARCHAR(500) = NULL,
    @SupplierId  INT           OUTPUT,
    @ResultCode  INT           OUTPUT,
    @Message     NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF EXISTS (SELECT 1 FROM dbo.Suppliers WHERE Name = @Name AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Supplier name already exists'; RETURN; END

    INSERT INTO dbo.Suppliers (Name, Phone, Email, Address, Notes, IsActive)
    VALUES (@Name, @Phone, @Email, @Address, @Notes, 1);

    SET @SupplierId = SCOPE_IDENTITY();
    SET @ResultCode = 0; SET @Message = N'Supplier created successfully';
END;
GO
PRINT 'usp_CreateSupplier updated';
GO

-- ── usp_UpdateSupplier ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_UpdateSupplier
(
    @SupplierId  INT,
    @Name        NVARCHAR(150),
    @Phone       NVARCHAR(20)  = NULL,
    @Email       NVARCHAR(254) = NULL,
    @Address     NVARCHAR(300) = NULL,
    @Notes       NVARCHAR(500) = NULL,
    @IsActive    BIT           = NULL,
    @ResultCode  INT           OUTPUT,
    @Message     NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Suppliers WHERE SupplierId = @SupplierId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Supplier not found'; RETURN; END

    UPDATE dbo.Suppliers
    SET Name      = @Name,
        Phone     = ISNULL(@Phone, Phone),
        Email     = ISNULL(@Email, Email),
        Address   = ISNULL(@Address, Address),
        Notes     = ISNULL(@Notes, Notes),
        IsActive  = ISNULL(@IsActive, IsActive),
        UpdatedAt = SYSUTCDATETIME()
    WHERE SupplierId = @SupplierId;

    SET @ResultCode = 0; SET @Message = N'Supplier updated successfully';
END;
GO
PRINT 'usp_UpdateSupplier updated';
GO

-- ── usp_DeleteSupplier ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_DeleteSupplier
(
    @SupplierId INT,
    @ResultCode INT           OUTPUT,
    @Message    NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Suppliers WHERE SupplierId = @SupplierId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Supplier not found'; RETURN; END

    UPDATE dbo.Suppliers SET IsDeleted = 1, IsActive = 0, UpdatedAt = SYSUTCDATETIME()
    WHERE SupplierId = @SupplierId;

    SET @ResultCode = 0; SET @Message = N'Supplier deleted successfully';
END;
GO
PRINT 'usp_DeleteSupplier updated';
GO

-- ── usp_CreateSale ───────────────────────────────────────────
-- Only update the message strings — preserve full logic
DECLARE @def NVARCHAR(MAX) = OBJECT_DEFINITION(OBJECT_ID('dbo.usp_CreateSale'));
PRINT 'usp_CreateSale exists, updating via CREATE OR ALTER...';
GO

CREATE OR ALTER PROCEDURE dbo.usp_CreateSale
(
    @EmployeeId    INT,
    @EmployeeName  NVARCHAR(150),
    @CustomerId    INT            = NULL,
    @Items         NVARCHAR(MAX),   -- JSON array
    @Discount      DECIMAL(10,2)  = 0,
    @PaymentMethod NVARCHAR(20)   = N'cash',
    @TaxRate       DECIMAL(5,4)   = 0.15,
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

        -- Parse items JSON
        IF @Items IS NULL OR @Items = N'[]'
        BEGIN
            SET @ResultCode = -1;
            SET @Message    = N'Sale must contain at least one item';
            ROLLBACK; RETURN;
        END

        -- Calculate totals from items
        DECLARE @Subtotal DECIMAL(10,2) = 0;

        SELECT @Subtotal = SUM(CAST(JSON_VALUE(item.value, '$.quantity') AS INT) *
                               CAST(JSON_VALUE(item.value, '$.unitPrice') AS DECIMAL(10,2)))
        FROM OPENJSON(@Items) AS item;

        DECLARE @TaxAmount DECIMAL(10,2) = ROUND((@Subtotal - @Discount) * @TaxRate, 2);
        DECLARE @Total     DECIMAL(10,2) = @Subtotal - @Discount + @TaxAmount;

        -- Generate invoice number
        DECLARE @Year     NVARCHAR(4)  = CAST(YEAR(SYSUTCDATETIME()) AS NVARCHAR(4));
        DECLARE @Seq      INT;
        SELECT @Seq = ISNULL(MAX(SaleId), 0) + 1 FROM dbo.Sales;
        SET @InvoiceNumber = N'INV-' + @Year + RIGHT('0000' + CAST(@Seq AS NVARCHAR), 4);

        -- Insert sale header
        INSERT INTO dbo.Sales (EmployeeId, EmployeeName, CustomerId, InvoiceNumber,
                                Subtotal, Discount, Tax, Total, PaymentMethod, Status, CreatedAt)
        VALUES (@EmployeeId, @EmployeeName, @CustomerId, @InvoiceNumber,
                @Subtotal, @Discount, @TaxAmount, @Total, @PaymentMethod, N'completed', SYSUTCDATETIME());

        SET @SaleId = SCOPE_IDENTITY();

        -- Insert sale items and update stock
        INSERT INTO dbo.SaleItems (SaleId, ProductId, ProductName, SKU, Quantity, UnitPrice, Discount, TaxAmount, Total)
        SELECT
            @SaleId,
            CAST(JSON_VALUE(item.value, '$.productId')  AS INT),
            p.Name,
            p.SKU,
            CAST(JSON_VALUE(item.value, '$.quantity')   AS INT),
            CAST(JSON_VALUE(item.value, '$.unitPrice')  AS DECIMAL(10,2)),
            ISNULL(CAST(JSON_VALUE(item.value, '$.discount') AS DECIMAL(10,2)), 0),
            ROUND(CAST(JSON_VALUE(item.value, '$.quantity')  AS INT) *
                  CAST(JSON_VALUE(item.value, '$.unitPrice') AS DECIMAL(10,2)) * @TaxRate, 2),
            CAST(JSON_VALUE(item.value, '$.quantity')   AS INT) *
            CAST(JSON_VALUE(item.value, '$.unitPrice')  AS DECIMAL(10,2))
        FROM OPENJSON(@Items) AS item
        JOIN dbo.Products p ON p.ProductId = CAST(JSON_VALUE(item.value, '$.productId') AS INT)
                            AND p.IsDeleted = 0;

        -- Update stock for each item
        UPDATE p
        SET p.Stock     = p.Stock - CAST(JSON_VALUE(item.value, '$.quantity') AS INT),
            p.UpdatedAt = SYSUTCDATETIME()
        FROM dbo.Products p
        JOIN OPENJSON(@Items) AS item
          ON p.ProductId = CAST(JSON_VALUE(item.value, '$.productId') AS INT);

        -- Update customer total purchases
        IF @CustomerId IS NOT NULL
            UPDATE dbo.Customers
            SET TotalPurchases = TotalPurchases + @Total, UpdatedAt = SYSUTCDATETIME()
            WHERE CustomerId = @CustomerId;

        COMMIT;
        SET @ResultCode = 0;
        SET @Message    = N'Sale ' + @InvoiceNumber + N' created successfully';

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SET @ResultCode = -99;
        SET @Message    = N'Error: ' + ERROR_MESSAGE();
    END CATCH;
END;
GO
PRINT 'usp_CreateSale updated';
GO

-- ── usp_UpdateSaleStatus ─────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_UpdateSaleStatus
(
    @SaleId     INT,
    @Status     NVARCHAR(20),
    @ResultCode INT           OUTPUT,
    @Message    NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Sales WHERE SaleId = @SaleId)
    BEGIN SET @ResultCode = -1; SET @Message = N'Sale not found'; RETURN; END

    IF @Status NOT IN (N'completed', N'pending', N'refunded', N'cancelled')
    BEGIN SET @ResultCode = -2; SET @Message = N'Invalid status value'; RETURN; END

    UPDATE dbo.Sales SET Status = @Status, UpdatedAt = SYSUTCDATETIME()
    WHERE SaleId = @SaleId;

    SET @ResultCode = 0; SET @Message = N'Sale status updated successfully';
END;
GO
PRINT 'usp_UpdateSaleStatus updated';
GO

PRINT '=== All remaining SP messages updated to English ===';
GO
