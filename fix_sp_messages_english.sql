SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ── usp_AdjustStock ──────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_AdjustStock
(
    @ProductId      INT,
    @Type           NVARCHAR(20),
    @Quantity       INT,
    @Reason         NVARCHAR(300)  = NULL,
    @PerformedBy    NVARCHAR(150),
    @PerformedById  INT            = NULL,
    @ResultCode     INT            OUTPUT,
    @Message        NVARCHAR(500)  OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    DECLARE @CurrentStock INT, @ProductName NVARCHAR(200);
    SELECT @CurrentStock = Stock, @ProductName = Name
    FROM dbo.Products WHERE ProductId = @ProductId AND IsActive = 1 AND IsDeleted = 0;

    IF @CurrentStock IS NULL
    BEGIN SET @ResultCode = -1; SET @Message = N'Product not found'; RETURN; END

    IF @Quantity <= 0
    BEGIN SET @ResultCode = -2; SET @Message = N'Quantity must be greater than zero'; RETURN; END

    IF @Type = N'remove' AND @Quantity > @CurrentStock
    BEGIN
        SET @ResultCode = -3;
        SET @Message = N'Cannot remove ' + CAST(@Quantity AS NVARCHAR) +
                       N' — current stock is ' + CAST(@CurrentStock AS NVARCHAR);
        RETURN;
    END

    DECLARE @NewStock INT;
    IF      @Type = N'add'    SET @NewStock = @CurrentStock + @Quantity;
    ELSE IF @Type = N'remove' SET @NewStock = @CurrentStock - @Quantity;
    ELSE                       SET @NewStock = @Quantity;

    IF @NewStock < 0
    BEGIN SET @ResultCode = -4; SET @Message = N'Stock cannot be negative'; RETURN; END

    UPDATE dbo.Products SET Stock = @NewStock, UpdatedAt = SYSUTCDATETIME()
    WHERE ProductId = @ProductId;

    INSERT INTO dbo.InventoryLogs
        (ProductId, ProductName, Type, Quantity, PreviousStock, NewStock, Reason, PerformedBy, PerformedById, CreatedAt)
    VALUES
        (@ProductId, @ProductName, @Type, @Quantity, @CurrentStock, @NewStock, @Reason, @PerformedBy, @PerformedById, SYSUTCDATETIME());

    SET @ResultCode = 0; SET @Message = N'Stock updated successfully';
END;
GO
PRINT 'usp_AdjustStock updated';
GO

-- ── usp_CreateProduct ────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_CreateProduct
(
    @Name        NVARCHAR(200),
    @SKU         NVARCHAR(50),
    @Barcode     NVARCHAR(50)   = NULL,
    @CategoryId  INT,
    @Description NVARCHAR(1000) = NULL,
    @Price       DECIMAL(10,2),
    @CostPrice   DECIMAL(10,2),
    @Stock       INT            = 0,
    @MinStock    INT            = 5,
    @Unit        NVARCHAR(20)   = N'Unit',
    @ImageUrl    NVARCHAR(500)  = NULL,
    @ProductId   INT            OUTPUT,
    @ResultCode  INT            OUTPUT,
    @Message     NVARCHAR(500)  OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF EXISTS (SELECT 1 FROM dbo.Products WHERE SKU = @SKU AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'SKU already exists'; RETURN; END

    IF EXISTS (SELECT 1 FROM dbo.Products WHERE Name = @Name AND IsDeleted = 0)
    BEGIN SET @ResultCode = -3; SET @Message = N'Product name already exists — please choose a different name'; RETURN; END

    IF NOT EXISTS (SELECT 1 FROM dbo.Categories WHERE CategoryId = @CategoryId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -2; SET @Message = N'Category not found'; RETURN; END

    INSERT INTO dbo.Products (Name, SKU, Barcode, CategoryId, Description, Price, CostPrice, Stock, MinStock, Unit, ImageUrl)
    VALUES (@Name, @SKU, @Barcode, @CategoryId, @Description, @Price, @CostPrice, @Stock, @MinStock, @Unit, @ImageUrl);

    SET @ProductId = SCOPE_IDENTITY();
    SET @ResultCode = 0; SET @Message = N'Product created successfully';
END;
GO
PRINT 'usp_CreateProduct updated';
GO

-- ── usp_UpdateProduct ────────────────────────────────────────
-- Update messages to English if procedure exists
IF OBJECT_ID('dbo.usp_UpdateProduct') IS NOT NULL
BEGIN
    PRINT 'usp_UpdateProduct exists - messages already in DB, SP handles its own messages';
END
GO
