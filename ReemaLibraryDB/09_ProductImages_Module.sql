-- ═══════════════════════════════════════════════════════════════════════
-- Product Images Module - معرض صور المنتج المتعددة
-- ═══════════════════════════════════════════════════════════════════════
-- Description: يدير صور المنتج المتعددة والصور البديلة (variants)
-- Created: 2026-07-24
-- ═══════════════════════════════════════════════════════════════════════

USE ReemaLibraryDB;
GO

-- ═══════════════════════════════════════════════════════════════════════
-- Table: ProductImages - جدول صور المنتج
-- ═══════════════════════════════════════════════════════════════════════

IF OBJECT_ID(N'dbo.ProductImages', N'U') IS NOT NULL
    DROP TABLE dbo.ProductImages;
GO

CREATE TABLE dbo.ProductImages
(
    ImageId       INT            IDENTITY(1,1) PRIMARY KEY,
    ProductId     INT            NOT NULL,
    ImageUrl      NVARCHAR(500)  NOT NULL,
    ImageType     NVARCHAR(50)   NOT NULL DEFAULT 'gallery', -- 'main', 'gallery', 'variant'
    DisplayOrder  INT            NOT NULL DEFAULT 0,
    AltText       NVARCHAR(200)  NULL,
    Caption       NVARCHAR(500)  NULL,
    VariantName   NVARCHAR(100)  NULL, -- اسم النوع البديل مثل "اللون الأحمر", "الحجم الكبير"
    IsActive      BIT            NOT NULL DEFAULT 1,
    CreatedAt     DATETIME2      NOT NULL DEFAULT GETDATE(),
    UpdatedAt     DATETIME2      NOT NULL DEFAULT GETDATE(),
    
    CONSTRAINT FK_ProductImages_Products 
        FOREIGN KEY (ProductId) REFERENCES dbo.Products(ProductId) ON DELETE CASCADE,
    
    CONSTRAINT CK_ProductImages_ImageType 
        CHECK (ImageType IN ('main', 'gallery', 'variant'))
);
GO

-- Indexes for performance
CREATE NONCLUSTERED INDEX IX_ProductImages_ProductId 
    ON dbo.ProductImages(ProductId, IsActive, DisplayOrder);
GO

CREATE NONCLUSTERED INDEX IX_ProductImages_ImageType 
    ON dbo.ProductImages(ImageType, ProductId) 
    WHERE IsActive = 1;
GO

-- ═══════════════════════════════════════════════════════════════════════
-- Stored Procedure: usp_GetProductImages - جلب صور المنتج
-- ═══════════════════════════════════════════════════════════════════════

IF OBJECT_ID(N'dbo.usp_GetProductImages', N'P') IS NOT NULL 
    DROP PROCEDURE dbo.usp_GetProductImages;
GO

CREATE PROCEDURE dbo.usp_GetProductImages
(
    @ProductId   INT,
    @ImageType   NVARCHAR(50) = NULL  -- NULL = all, 'main', 'gallery', 'variant'
)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        ImageId,
        ProductId,
        ImageUrl,
        ImageType,
        DisplayOrder,
        AltText,
        Caption,
        VariantName,
        IsActive,
        CreatedAt,
        UpdatedAt
    FROM dbo.ProductImages
    WHERE ProductId = @ProductId
      AND IsActive = 1
      AND (@ImageType IS NULL OR ImageType = @ImageType)
    ORDER BY 
        CASE ImageType 
            WHEN 'main' THEN 1 
            WHEN 'variant' THEN 2
            WHEN 'gallery' THEN 3 
        END,
        DisplayOrder ASC,
        CreatedAt ASC;
END;
GO

-- ═══════════════════════════════════════════════════════════════════════
-- Stored Procedure: usp_AddProductImage - إضافة صورة للمنتج
-- ═══════════════════════════════════════════════════════════════════════

IF OBJECT_ID(N'dbo.usp_AddProductImage', N'P') IS NOT NULL 
    DROP PROCEDURE dbo.usp_AddProductImage;
GO

CREATE PROCEDURE dbo.usp_AddProductImage
(
    @ProductId     INT,
    @ImageUrl      NVARCHAR(500),
    @ImageType     NVARCHAR(50) = 'gallery',
    @DisplayOrder  INT = 0,
    @AltText       NVARCHAR(200) = NULL,
    @Caption       NVARCHAR(500) = NULL,
    @VariantName   NVARCHAR(100) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;

    -- التحقق من وجود المنتج
    IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductId = @ProductId)
    BEGIN
        RAISERROR(N'المنتج غير موجود', 16, 1);
        RETURN;
    END

    -- إذا كانت الصورة الرئيسية، قم بإلغاء تفعيل الصور الرئيسية الأخرى
    IF @ImageType = 'main'
    BEGIN
        UPDATE dbo.ProductImages
        SET ImageType = 'gallery',
            UpdatedAt = GETDATE()
        WHERE ProductId = @ProductId 
          AND ImageType = 'main';
          
        -- تحديث Products.ImageUrl
        UPDATE dbo.Products
        SET ImageUrl = @ImageUrl,
            UpdatedAt = GETDATE()
        WHERE ProductId = @ProductId;
    END

    -- إضافة الصورة
    INSERT INTO dbo.ProductImages
    (ProductId, ImageUrl, ImageType, DisplayOrder, AltText, Caption, VariantName)
    VALUES
    (@ProductId, @ImageUrl, @ImageType, @DisplayOrder, @AltText, @Caption, @VariantName);

    -- إرجاع الصورة المضافة
    SELECT
        ImageId,
        ProductId,
        ImageUrl,
        ImageType,
        DisplayOrder,
        AltText,
        Caption,
        VariantName,
        IsActive,
        CreatedAt,
        UpdatedAt
    FROM dbo.ProductImages
    WHERE ImageId = SCOPE_IDENTITY();
END;
GO

-- ═══════════════════════════════════════════════════════════════════════
-- Stored Procedure: usp_UpdateProductImage - تحديث صورة المنتج
-- ═══════════════════════════════════════════════════════════════════════

IF OBJECT_ID(N'dbo.usp_UpdateProductImage', N'P') IS NOT NULL 
    DROP PROCEDURE dbo.usp_UpdateProductImage;
GO

CREATE PROCEDURE dbo.usp_UpdateProductImage
(
    @ImageId       INT,
    @ImageType     NVARCHAR(50) = NULL,
    @DisplayOrder  INT = NULL,
    @AltText       NVARCHAR(200) = NULL,
    @Caption       NVARCHAR(500) = NULL,
    @VariantName   NVARCHAR(100) = NULL,
    @IsActive      BIT = NULL
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @ProductId INT;
    DECLARE @OldImageType NVARCHAR(50);
    DECLARE @NewImageUrl NVARCHAR(500);

    -- الحصول على معلومات الصورة الحالية
    SELECT @ProductId = ProductId,
           @OldImageType = ImageType,
           @NewImageUrl = ImageUrl
    FROM dbo.ProductImages
    WHERE ImageId = @ImageId;

    IF @ProductId IS NULL
    BEGIN
        RAISERROR(N'الصورة غير موجودة', 16, 1);
        RETURN;
    END

    -- إذا تم تغيير النوع إلى رئيسي، قم بإلغاء تفعيل الصور الرئيسية الأخرى
    IF @ImageType = 'main' AND @OldImageType <> 'main'
    BEGIN
        UPDATE dbo.ProductImages
        SET ImageType = 'gallery',
            UpdatedAt = GETDATE()
        WHERE ProductId = @ProductId 
          AND ImageType = 'main'
          AND ImageId <> @ImageId;
          
        -- تحديث Products.ImageUrl
        UPDATE dbo.Products
        SET ImageUrl = @NewImageUrl,
            UpdatedAt = GETDATE()
        WHERE ProductId = @ProductId;
    END

    -- تحديث الصورة
    UPDATE dbo.ProductImages
    SET ImageType     = COALESCE(@ImageType, ImageType),
        DisplayOrder  = COALESCE(@DisplayOrder, DisplayOrder),
        AltText       = COALESCE(@AltText, AltText),
        Caption       = COALESCE(@Caption, Caption),
        VariantName   = COALESCE(@VariantName, VariantName),
        IsActive      = COALESCE(@IsActive, IsActive),
        UpdatedAt     = GETDATE()
    WHERE ImageId = @ImageId;
END;
GO

-- ═══════════════════════════════════════════════════════════════════════
-- Stored Procedure: usp_DeleteProductImage - حذف صورة المنتج
-- ═══════════════════════════════════════════════════════════════════════

IF OBJECT_ID(N'dbo.usp_DeleteProductImage', N'P') IS NOT NULL 
    DROP PROCEDURE dbo.usp_DeleteProductImage;
GO

CREATE PROCEDURE dbo.usp_DeleteProductImage
(
    @ImageId       INT,
    @HardDelete    BIT = 0  -- 0 = soft delete, 1 = hard delete
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @ProductId INT;
    DECLARE @ImageType NVARCHAR(50);

    -- الحصول على معلومات الصورة
    SELECT @ProductId = ProductId,
           @ImageType = ImageType
    FROM dbo.ProductImages
    WHERE ImageId = @ImageId;

    IF @ProductId IS NULL
    BEGIN
        RAISERROR(N'الصورة غير موجودة', 16, 1);
        RETURN;
    END

    IF @HardDelete = 1
    BEGIN
        -- حذف نهائي
        DELETE FROM dbo.ProductImages
        WHERE ImageId = @ImageId;
    END
    ELSE
    BEGIN
        -- حذف ناعم
        UPDATE dbo.ProductImages
        SET IsActive = 0,
            UpdatedAt = GETDATE()
        WHERE ImageId = @ImageId;
    END

    -- إذا كانت الصورة الرئيسية، قم بتعيين صورة أخرى كرئيسية
    IF @ImageType = 'main'
    BEGIN
        DECLARE @NewMainImageUrl NVARCHAR(500);
        
        SELECT TOP 1 @NewMainImageUrl = ImageUrl
        FROM dbo.ProductImages
        WHERE ProductId = @ProductId
          AND IsActive = 1
          AND ImageId <> @ImageId
        ORDER BY 
            CASE ImageType WHEN 'variant' THEN 1 ELSE 2 END,
            DisplayOrder ASC,
            CreatedAt ASC;

        -- تحديث Products.ImageUrl
        UPDATE dbo.Products
        SET ImageUrl = @NewMainImageUrl,
            UpdatedAt = GETDATE()
        WHERE ProductId = @ProductId;

        -- تحديث نوع الصورة الجديدة إلى رئيسية
        IF @NewMainImageUrl IS NOT NULL
        BEGIN
            UPDATE dbo.ProductImages
            SET ImageType = 'main',
                UpdatedAt = GETDATE()
            WHERE ProductId = @ProductId
              AND ImageUrl = @NewMainImageUrl
              AND IsActive = 1;
        END
    END
END;
GO

-- ═══════════════════════════════════════════════════════════════════════
-- Stored Procedure: usp_SetMainProductImage - تعيين صورة رئيسية
-- ═══════════════════════════════════════════════════════════════════════

IF OBJECT_ID(N'dbo.usp_SetMainProductImage', N'P') IS NOT NULL 
    DROP PROCEDURE dbo.usp_SetMainProductImage;
GO

CREATE PROCEDURE dbo.usp_SetMainProductImage
(
    @ImageId       INT
)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @ProductId INT;
    DECLARE @ImageUrl NVARCHAR(500);

    -- الحصول على معلومات الصورة
    SELECT @ProductId = ProductId,
           @ImageUrl = ImageUrl
    FROM dbo.ProductImages
    WHERE ImageId = @ImageId
      AND IsActive = 1;

    IF @ProductId IS NULL
    BEGIN
        RAISERROR(N'الصورة غير موجودة', 16, 1);
        RETURN;
    END

    -- إلغاء تفعيل الصور الرئيسية الحالية
    UPDATE dbo.ProductImages
    SET ImageType = 'gallery',
        UpdatedAt = GETDATE()
    WHERE ProductId = @ProductId 
      AND ImageType = 'main';

    -- تعيين الصورة الجديدة كرئيسية
    UPDATE dbo.ProductImages
    SET ImageType = 'main',
        UpdatedAt = GETDATE()
    WHERE ImageId = @ImageId;

    -- تحديث Products.ImageUrl
    UPDATE dbo.Products
    SET ImageUrl = @ImageUrl,
        UpdatedAt = GETDATE()
    WHERE ProductId = @ProductId;
END;
GO

-- ═══════════════════════════════════════════════════════════════════════
-- Stored Procedure: usp_ReorderProductImages - إعادة ترتيب الصور
-- ═══════════════════════════════════════════════════════════════════════

IF OBJECT_ID(N'dbo.usp_ReorderProductImages', N'P') IS NOT NULL 
    DROP PROCEDURE dbo.usp_ReorderProductImages;
GO

CREATE PROCEDURE dbo.usp_ReorderProductImages
(
    @ProductId     INT,
    @ImageIds      NVARCHAR(MAX)  -- قائمة IDs مفصولة بفواصل: "1,2,3,4"
)
AS
BEGIN
    SET NOCOUNT ON;

    -- إنشاء جدول مؤقت للترتيب
    CREATE TABLE #ImageOrder
    (
        ImageId      INT,
        DisplayOrder INT
    );

    -- تحليل القائمة وإدراج في الجدول المؤقت
    DECLARE @Order INT = 0;
    DECLARE @ImageId INT;
    DECLARE @Pos INT;

    WHILE LEN(@ImageIds) > 0
    BEGIN
        SET @Pos = CHARINDEX(',', @ImageIds);
        
        IF @Pos = 0
            SET @Pos = LEN(@ImageIds) + 1;
            
        SET @ImageId = CAST(SUBSTRING(@ImageIds, 1, @Pos - 1) AS INT);
        
        INSERT INTO #ImageOrder (ImageId, DisplayOrder)
        VALUES (@ImageId, @Order);
        
        SET @Order = @Order + 1;
        SET @ImageIds = SUBSTRING(@ImageIds, @Pos + 1, LEN(@ImageIds));
    END

    -- تحديث الترتيب
    UPDATE pi
    SET pi.DisplayOrder = io.DisplayOrder,
        pi.UpdatedAt = GETDATE()
    FROM dbo.ProductImages pi
    INNER JOIN #ImageOrder io ON pi.ImageId = io.ImageId
    WHERE pi.ProductId = @ProductId;

    DROP TABLE #ImageOrder;
END;
GO

-- ═══════════════════════════════════════════════════════════════════════
-- Sample Data - بيانات تجريبية
-- ═══════════════════════════════════════════════════════════════════════

-- -- إضافة صور تجريبية (قم بإلغاء التعليق عند الحاجة)
-- EXEC dbo.usp_AddProductImage 
--     @ProductId = 1,
--     @ImageUrl = '/uploads/products/product-1-main.jpg',
--     @ImageType = 'main',
--     @AltText = N'صورة رئيسية للمنتج';

-- EXEC dbo.usp_AddProductImage 
--     @ProductId = 1,
--     @ImageUrl = '/uploads/products/product-1-gallery-1.jpg',
--     @ImageType = 'gallery',
--     @DisplayOrder = 1;

-- EXEC dbo.usp_AddProductImage 
--     @ProductId = 1,
--     @ImageUrl = '/uploads/products/product-1-variant-red.jpg',
--     @ImageType = 'variant',
--     @VariantName = N'اللون الأحمر';

PRINT N'✅ تم إنشاء جدول ProductImages و stored procedures بنجاح!';
GO
