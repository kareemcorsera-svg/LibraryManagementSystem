SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

USE ReemaLibraryDB;
GO

-- ============================================================
--  SECTION 1: Categories TABLE
-- ============================================================
IF OBJECT_ID(N'dbo.Categories', N'U') IS NOT NULL DROP TABLE dbo.Categories;
GO

CREATE TABLE dbo.Categories
(
    CategoryId    INT            NOT NULL IDENTITY(1,1),
    NameAr        NVARCHAR(100)  NOT NULL,
    NameEn        NVARCHAR(100)  NULL,
    Icon          NVARCHAR(50)   NULL,
    Color         NVARCHAR(7)    NULL,         -- hex color #RRGGBB
    IsActive      BIT            NOT NULL CONSTRAINT DF_Cat_IsActive  DEFAULT 1,
    CreatedAt     DATETIME2(0)   NOT NULL CONSTRAINT DF_Cat_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt     DATETIME2(0)   NOT NULL CONSTRAINT DF_Cat_UpdatedAt DEFAULT SYSUTCDATETIME(),
    IsDeleted     BIT            NOT NULL CONSTRAINT DF_Cat_IsDeleted DEFAULT 0,

    CONSTRAINT PK_Categories       PRIMARY KEY CLUSTERED (CategoryId),
    CONSTRAINT UQ_Categories_NameAr UNIQUE (NameAr)
);
GO

CREATE NONCLUSTERED INDEX IX_Categories_IsActive
    ON dbo.Categories (IsActive ASC) WHERE IsDeleted = 0;
GO

-- ============================================================
--  SECTION 2: Products TABLE
-- ============================================================
IF OBJECT_ID(N'dbo.Products', N'U') IS NOT NULL DROP TABLE dbo.Products;
GO

CREATE TABLE dbo.Products
(
    ProductId     INT             NOT NULL IDENTITY(1,1),
    Name          NVARCHAR(200)   NOT NULL,
    SKU           NVARCHAR(50)    NOT NULL,
    Barcode       NVARCHAR(50)    NULL,
    CategoryId    INT             NOT NULL,
    Description   NVARCHAR(1000)  NULL,
    Price         DECIMAL(10,2)   NOT NULL CONSTRAINT CK_Products_Price     CHECK (Price >= 0),
    CostPrice     DECIMAL(10,2)   NOT NULL CONSTRAINT CK_Products_CostPrice CHECK (CostPrice >= 0),
    Stock         INT             NOT NULL CONSTRAINT DF_Products_Stock     DEFAULT 0,
    MinStock      INT             NOT NULL CONSTRAINT DF_Products_MinStock  DEFAULT 5,
    Unit          NVARCHAR(20)    NOT NULL CONSTRAINT DF_Products_Unit      DEFAULT N'قطعة',
    ImageUrl      NVARCHAR(500)   NULL,
    IsActive      BIT             NOT NULL CONSTRAINT DF_Products_IsActive  DEFAULT 1,
    CreatedAt     DATETIME2(0)    NOT NULL CONSTRAINT DF_Products_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt     DATETIME2(0)    NOT NULL CONSTRAINT DF_Products_UpdatedAt DEFAULT SYSUTCDATETIME(),
    IsDeleted     BIT             NOT NULL CONSTRAINT DF_Products_IsDeleted DEFAULT 0,

    CONSTRAINT PK_Products         PRIMARY KEY CLUSTERED (ProductId),
    CONSTRAINT UQ_Products_SKU     UNIQUE (SKU),
    CONSTRAINT FK_Products_Category FOREIGN KEY (CategoryId)
                                    REFERENCES dbo.Categories (CategoryId)
                                    ON UPDATE CASCADE ON DELETE NO ACTION
);
GO

CREATE NONCLUSTERED INDEX IX_Products_SKU        ON dbo.Products (SKU)         WHERE IsDeleted = 0;
CREATE NONCLUSTERED INDEX IX_Products_Barcode    ON dbo.Products (Barcode)     WHERE IsDeleted = 0 AND Barcode IS NOT NULL;
CREATE NONCLUSTERED INDEX IX_Products_CategoryId ON dbo.Products (CategoryId)  WHERE IsDeleted = 0;
CREATE NONCLUSTERED INDEX IX_Products_LowStock   ON dbo.Products (Stock, MinStock) WHERE IsDeleted = 0 AND IsActive = 1;
GO

-- Auto-update UpdatedAt
CREATE TRIGGER dbo.TR_Products_UpdatedAt
ON dbo.Products AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Products SET UpdatedAt = SYSUTCDATETIME()
    FROM dbo.Products p INNER JOIN inserted i ON p.ProductId = i.ProductId;
END;
GO

CREATE TRIGGER dbo.TR_Categories_UpdatedAt
ON dbo.Categories AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Categories SET UpdatedAt = SYSUTCDATETIME()
    FROM dbo.Categories c INNER JOIN inserted i ON c.CategoryId = i.CategoryId;
END;
GO

-- ============================================================
--  SECTION 3: Seed Categories
-- ============================================================
SET IDENTITY_INSERT dbo.Categories ON;
GO

INSERT INTO dbo.Categories (CategoryId, NameAr, NameEn, Icon, Color) VALUES
(1,  N'القرطاسية',           'Stationery',        'create-outline',          '#8B5CF6'),
(2,  N'الأدوات المكتبية',    'Office Supplies',    'briefcase-outline',       '#3B82F6'),
(3,  N'الكتب',               'Books',              'book-outline',            '#10B981'),
(4,  N'المواد التعليمية',    'Educational',        'school-outline',          '#F59E0B'),
(5,  N'الهدايا',             'Gifts',              'gift-outline',            '#EC4899'),
(6,  N'الألعاب',             'Toys',               'game-controller-outline', '#F97316'),
(7,  N'الزينة',              'Decorations',        'sparkles-outline',        '#14B8A6'),
(8,  N'مستحضرات التجميل',   'Cosmetics',          'color-palette-outline',   '#A855F7'),
(9,  N'العطور',              'Perfumes',           'flower-outline',          '#EF4444'),
(10, N'خدمات الطباعة',       'Printing',           'print-outline',           '#6B7280');
GO

SET IDENTITY_INSERT dbo.Categories OFF;
GO

-- ============================================================
--  SECTION 4: Stored Procedures
-- ============================================================

-- ── usp_GetAllCategories ─────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_GetAllCategories', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_GetAllCategories;
GO
CREATE PROCEDURE dbo.usp_GetAllCategories
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        c.CategoryId, c.NameAr, c.NameEn, c.Icon, c.Color, c.IsActive,
        COUNT(p.ProductId) AS ProductCount
    FROM dbo.Categories c
    LEFT JOIN dbo.Products p ON p.CategoryId = c.CategoryId AND p.IsDeleted = 0
    WHERE c.IsDeleted = 0
    GROUP BY c.CategoryId, c.NameAr, c.NameEn, c.Icon, c.Color, c.IsActive
    ORDER BY c.NameAr;
END;
GO

-- ── usp_GetProducts ──────────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_GetProducts', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_GetProducts;
GO
CREATE PROCEDURE dbo.usp_GetProducts
(
    @Search      NVARCHAR(200)  = NULL,
    @CategoryId  INT            = NULL,
    @IsActive    BIT            = NULL,
    @LowStock    BIT            = 0,
    @PageNumber  INT            = 1,
    @PageSize    INT            = 20,
    @TotalCount  INT            OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT @TotalCount = COUNT(*)
    FROM dbo.Products p
    WHERE p.IsDeleted = 0
      AND (@Search     IS NULL OR p.Name LIKE N'%' + @Search + N'%' OR p.SKU LIKE N'%' + @Search + N'%' OR p.Barcode = @Search)
      AND (@CategoryId IS NULL OR p.CategoryId = @CategoryId)
      AND (@IsActive   IS NULL OR p.IsActive   = @IsActive)
      AND (@LowStock   = 0     OR p.Stock <= p.MinStock);

    SELECT
        p.ProductId, p.Name, p.SKU, p.Barcode,
        p.CategoryId, c.NameEn AS CategoryName,
        p.Description, p.Price, p.CostPrice,
        p.Stock, p.MinStock, p.Unit, p.ImageUrl,
        p.IsActive, p.CreatedAt, p.UpdatedAt,
        CASE WHEN p.Stock = 0        THEN 'out_of_stock'
             WHEN p.Stock <= p.MinStock THEN 'low_stock'
             ELSE 'in_stock' END AS StockStatus
    FROM dbo.Products p
    JOIN dbo.Categories c ON c.CategoryId = p.CategoryId
    WHERE p.IsDeleted = 0
      AND (@Search     IS NULL OR p.Name LIKE N'%' + @Search + N'%' OR p.SKU LIKE N'%' + @Search + N'%' OR p.Barcode = @Search)
      AND (@CategoryId IS NULL OR p.CategoryId = @CategoryId)
      AND (@IsActive   IS NULL OR p.IsActive   = @IsActive)
      AND (@LowStock   = 0     OR p.Stock <= p.MinStock)
    ORDER BY p.Name
    OFFSET (@PageNumber - 1) * @PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END;
GO

-- ── usp_GetProductById ───────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_GetProductById', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_GetProductById;
GO
CREATE PROCEDURE dbo.usp_GetProductById (@ProductId INT)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT p.*, c.NameEn AS CategoryName
    FROM dbo.Products p
    JOIN dbo.Categories c ON c.CategoryId = p.CategoryId
    WHERE p.ProductId = @ProductId AND p.IsDeleted = 0;
END;
GO

-- ── usp_CreateProduct ────────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_CreateProduct', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_CreateProduct;
GO
CREATE PROCEDURE dbo.usp_CreateProduct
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

    IF EXISTS (SELECT 1 FROM dbo.Products WHERE SKU = @SKU AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'الكود SKU مستخدم بالفعل.'; RETURN; END

    IF NOT EXISTS (SELECT 1 FROM dbo.Categories WHERE CategoryId = @CategoryId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -2; SET @Message = N'الفئة المحددة غير موجودة.'; RETURN; END

    INSERT INTO dbo.Products (Name, SKU, Barcode, CategoryId, Description, Price, CostPrice, Stock, MinStock, Unit, ImageUrl)
    VALUES (@Name, @SKU, @Barcode, @CategoryId, @Description, @Price, @CostPrice, @Stock, @MinStock, @Unit, @ImageUrl);

    SET @ProductId  = SCOPE_IDENTITY();
    SET @ResultCode = 0;
    SET @Message    = N'تم إضافة المنتج بنجاح.';
END;
GO

-- ── usp_UpdateProduct ────────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_UpdateProduct', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_UpdateProduct;
GO
CREATE PROCEDURE dbo.usp_UpdateProduct
(
    @ProductId   INT,
    @Name        NVARCHAR(200),
    @SKU         NVARCHAR(50),
    @Barcode     NVARCHAR(50)   = NULL,
    @CategoryId  INT,
    @Description NVARCHAR(1000) = NULL,
    @Price       DECIMAL(10,2),
    @CostPrice   DECIMAL(10,2),
    @MinStock    INT,
    @Unit        NVARCHAR(20),
    @ImageUrl    NVARCHAR(500)  = NULL,
    @IsActive    BIT,
    @ResultCode  INT            OUTPUT,
    @Message     NVARCHAR(500)  OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductId = @ProductId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'المنتج غير موجود.'; RETURN; END

    IF EXISTS (SELECT 1 FROM dbo.Products WHERE SKU = @SKU AND ProductId <> @ProductId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -2; SET @Message = N'الكود SKU مستخدم من منتج آخر.'; RETURN; END

    UPDATE dbo.Products SET
        Name        = @Name,
        SKU         = @SKU,
        Barcode     = @Barcode,
        CategoryId  = @CategoryId,
        Description = @Description,
        Price       = @Price,
        CostPrice   = @CostPrice,
        MinStock    = @MinStock,
        Unit        = @Unit,
        ImageUrl    = @ImageUrl,
        IsActive    = @IsActive
    WHERE ProductId = @ProductId;

    SET @Message = N'تم تحديث المنتج بنجاح.';
END;
GO

-- ── usp_DeleteProduct (soft delete) ─────────────────────────
IF OBJECT_ID(N'dbo.usp_DeleteProduct', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_DeleteProduct;
GO
CREATE PROCEDURE dbo.usp_DeleteProduct (@ProductId INT, @ResultCode INT OUTPUT, @Message NVARCHAR(500) OUTPUT)
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductId = @ProductId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'المنتج غير موجود.'; RETURN; END

    UPDATE dbo.Products SET IsDeleted = 1, IsActive = 0 WHERE ProductId = @ProductId;
    SET @ResultCode = 0; SET @Message = N'تم حذف المنتج.';
END;
GO

-- ── usp_UpdateProductStock ───────────────────────────────────
IF OBJECT_ID(N'dbo.usp_UpdateProductStock', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_UpdateProductStock;
GO
CREATE PROCEDURE dbo.usp_UpdateProductStock
(
    @ProductId  INT,
    @Quantity   INT,     -- positive=add, negative=remove
    @ResultCode INT      OUTPUT,
    @Message    NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductId = @ProductId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'المنتج غير موجود.'; RETURN; END

    DECLARE @NewStock INT;
    SELECT @NewStock = Stock + @Quantity FROM dbo.Products WHERE ProductId = @ProductId;

    IF @NewStock < 0
    BEGIN SET @ResultCode = -2; SET @Message = N'المخزون غير كافٍ.'; RETURN; END

    UPDATE dbo.Products SET Stock = @NewStock WHERE ProductId = @ProductId;
    SET @Message = N'تم تحديث المخزون. الكمية الجديدة: ' + CAST(@NewStock AS NVARCHAR);
END;
GO

-- ============================================================
--  SECTION 5: Verify
-- ============================================================
PRINT 'Categories:';
SELECT CategoryId, NameAr, Icon FROM dbo.Categories ORDER BY CategoryId;

PRINT 'Procedures:';
SELECT name FROM sys.objects WHERE type = 'P' AND schema_id = SCHEMA_ID('dbo') ORDER BY name;

PRINT 'SUCCESS: Products module created.';
GO
