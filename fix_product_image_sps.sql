SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ── usp_AddProductImage ──────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_AddProductImage
(
    @ProductId    INT,
    @ImageUrl     NVARCHAR(500),
    @ImageType    NVARCHAR(50)  = 'gallery',
    @DisplayOrder INT           = 0,
    @AltText      NVARCHAR(200) = NULL,
    @Caption      NVARCHAR(500) = NULL,
    @VariantName  NVARCHAR(100) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductId = @ProductId AND IsDeleted = 0)
    BEGIN RAISERROR(N'Product not found', 16, 1); RETURN; END

    -- If main image: demote existing main to gallery
    IF @ImageType = 'main'
    BEGIN
        UPDATE dbo.ProductImages
        SET ImageType = 'gallery', UpdatedAt = GETDATE()
        WHERE ProductId = @ProductId AND ImageType = 'main';

        UPDATE dbo.Products SET ImageUrl = @ImageUrl, UpdatedAt = GETDATE()
        WHERE ProductId = @ProductId;
    END

    INSERT INTO dbo.ProductImages (ProductId, ImageUrl, ImageType, DisplayOrder, AltText, Caption, VariantName)
    VALUES (@ProductId, @ImageUrl, @ImageType, @DisplayOrder, @AltText, @Caption, @VariantName);

    SELECT ImageId, ProductId, ImageUrl, ImageType, DisplayOrder, AltText, Caption, VariantName, IsActive, CreatedAt, UpdatedAt
    FROM dbo.ProductImages WHERE ImageId = SCOPE_IDENTITY();
END;
GO
PRINT 'usp_AddProductImage fixed';
GO

-- ── usp_DeleteProductImage ───────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_DeleteProductImage
(
    @ImageId INT
)
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.ProductImages WHERE ImageId = @ImageId)
    BEGIN RAISERROR(N'Image not found', 16, 1); RETURN; END

    DECLARE @ProductId INT, @ImageType NVARCHAR(50), @ImageUrl NVARCHAR(500);
    SELECT @ProductId = ProductId, @ImageType = ImageType, @ImageUrl = ImageUrl
    FROM dbo.ProductImages WHERE ImageId = @ImageId;

    DELETE FROM dbo.ProductImages WHERE ImageId = @ImageId;

    -- If deleted image was main, set new main from remaining
    IF @ImageType = 'main'
    BEGIN
        DECLARE @NewMainUrl NVARCHAR(500);
        SELECT TOP 1 @NewMainUrl = ImageUrl FROM dbo.ProductImages
        WHERE ProductId = @ProductId ORDER BY DisplayOrder;

        IF @NewMainUrl IS NOT NULL
        BEGIN
            UPDATE dbo.ProductImages SET ImageType = 'main'
            WHERE ProductId = @ProductId AND ImageUrl = @NewMainUrl;
            UPDATE dbo.Products SET ImageUrl = @NewMainUrl, UpdatedAt = GETDATE()
            WHERE ProductId = @ProductId;
        END
        ELSE
        BEGIN
            UPDATE dbo.Products SET ImageUrl = NULL, UpdatedAt = GETDATE()
            WHERE ProductId = @ProductId;
        END
    END
END;
GO
PRINT 'usp_DeleteProductImage fixed';
GO

-- ── usp_SetMainProductImage ──────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_SetMainProductImage
(
    @ImageId INT
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @ProductId INT, @ImageUrl NVARCHAR(500);
    SELECT @ProductId = ProductId, @ImageUrl = ImageUrl
    FROM dbo.ProductImages WHERE ImageId = @ImageId;

    IF @ProductId IS NULL
    BEGIN RAISERROR(N'Image not found', 16, 1); RETURN; END

    UPDATE dbo.ProductImages SET ImageType = 'gallery', UpdatedAt = GETDATE()
    WHERE ProductId = @ProductId AND ImageType = 'main';

    UPDATE dbo.ProductImages SET ImageType = 'main', UpdatedAt = GETDATE()
    WHERE ImageId = @ImageId;

    UPDATE dbo.Products SET ImageUrl = @ImageUrl, UpdatedAt = GETDATE()
    WHERE ProductId = @ProductId;

    SELECT ImageId, ProductId, ImageUrl, ImageType, DisplayOrder, AltText, Caption, VariantName, IsActive, CreatedAt, UpdatedAt
    FROM dbo.ProductImages WHERE ProductId = @ProductId ORDER BY DisplayOrder;
END;
GO
PRINT 'usp_SetMainProductImage fixed';
GO

-- ── usp_ReorderProductImages ─────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_ReorderProductImages
(
    @ProductId INT,
    @ImageIds  NVARCHAR(MAX)   -- comma-separated ordered IDs
)
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductId = @ProductId AND IsDeleted = 0)
    BEGIN RAISERROR(N'Product not found', 16, 1); RETURN; END

    -- Update display order based on position in comma-separated list
    ;WITH ordered AS (
        SELECT value AS ImageId, ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS NewOrder
        FROM STRING_SPLIT(@ImageIds, ',')
    )
    UPDATE pi
    SET pi.DisplayOrder = o.NewOrder, pi.UpdatedAt = GETDATE()
    FROM dbo.ProductImages pi
    JOIN ordered o ON pi.ImageId = CAST(o.ImageId AS INT)
    WHERE pi.ProductId = @ProductId;

    SELECT ImageId, ProductId, ImageUrl, ImageType, DisplayOrder, AltText, Caption, VariantName, IsActive, CreatedAt, UpdatedAt
    FROM dbo.ProductImages WHERE ProductId = @ProductId ORDER BY DisplayOrder;
END;
GO
PRINT 'usp_ReorderProductImages fixed';
GO

-- ── usp_UpdateProductImage ───────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_UpdateProductImage
(
    @ImageId     INT,
    @AltText     NVARCHAR(200) = NULL,
    @Caption     NVARCHAR(500) = NULL,
    @VariantName NVARCHAR(100) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.ProductImages WHERE ImageId = @ImageId)
    BEGIN RAISERROR(N'Image not found', 16, 1); RETURN; END

    UPDATE dbo.ProductImages
    SET AltText     = ISNULL(@AltText,     AltText),
        Caption     = ISNULL(@Caption,     Caption),
        VariantName = ISNULL(@VariantName, VariantName),
        UpdatedAt   = GETDATE()
    WHERE ImageId = @ImageId;

    SELECT ImageId, ProductId, ImageUrl, ImageType, DisplayOrder, AltText, Caption, VariantName, IsActive, CreatedAt, UpdatedAt
    FROM dbo.ProductImages WHERE ImageId = @ImageId;
END;
GO
PRINT 'usp_UpdateProductImage fixed';
GO

-- ── usp_UpdateSupplierDebt ───────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_UpdateSupplierDebt
(
    @SupplierId INT,
    @Amount     DECIMAL(10,2),
    @ResultCode INT           OUTPUT,
    @Message    NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Suppliers WHERE SupplierId = @SupplierId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Supplier not found'; RETURN; END

    UPDATE dbo.Suppliers
    SET DebtAmount = @Amount, UpdatedAt = SYSUTCDATETIME()
    WHERE SupplierId = @SupplierId;

    SET @ResultCode = 0; SET @Message = N'Supplier debt updated successfully';
END;
GO
PRINT 'usp_UpdateSupplierDebt fixed';
GO

PRINT '=== All product image & supplier SPs fixed ===';
GO
