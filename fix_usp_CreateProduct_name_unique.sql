SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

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
    @Unit        NVARCHAR(20)   = N'قطعة',
    @ImageUrl    NVARCHAR(500)  = NULL,
    @ProductId   INT            OUTPUT,
    @ResultCode  INT            OUTPUT,
    @Message     NVARCHAR(500)  OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @ResultCode = 0; SET @Message = N'';

    -- Check duplicate SKU
    IF EXISTS (SELECT 1 FROM dbo.Products WHERE SKU = @SKU AND IsDeleted = 0)
    BEGIN
        SET @ResultCode = -1;
        SET @Message = N'رمز SKU مستخدم بالفعل.';
        RETURN;
    END

    -- Check duplicate Name
    IF EXISTS (SELECT 1 FROM dbo.Products WHERE Name = @Name AND IsDeleted = 0)
    BEGIN
        SET @ResultCode = -3;
        SET @Message = N'اسم المنتج مستخدم بالفعل — يرجى اختيار اسم مختلف.';
        RETURN;
    END

    -- Check category exists
    IF NOT EXISTS (SELECT 1 FROM dbo.Categories WHERE CategoryId = @CategoryId AND IsDeleted = 0)
    BEGIN
        SET @ResultCode = -2;
        SET @Message = N'الفئة المحددة غير موجودة.';
        RETURN;
    END

    INSERT INTO dbo.Products (Name, SKU, Barcode, CategoryId, Description, Price, CostPrice, Stock, MinStock, Unit, ImageUrl)
    VALUES (@Name, @SKU, @Barcode, @CategoryId, @Description, @Price, @CostPrice, @Stock, @MinStock, @Unit, @ImageUrl);

    SET @ProductId  = SCOPE_IDENTITY();
    SET @ResultCode = 0;
    SET @Message    = N'تم إضافة المنتج بنجاح.';
END;
GO

PRINT 'usp_CreateProduct updated with duplicate name check!';
GO
