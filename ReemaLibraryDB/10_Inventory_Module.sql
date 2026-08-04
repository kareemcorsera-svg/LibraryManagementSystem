SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ============================================================
--  TABLE: InventoryLogs
-- ============================================================
IF OBJECT_ID(N'dbo.InventoryLogs','U') IS NOT NULL DROP TABLE dbo.InventoryLogs;
GO

CREATE TABLE dbo.InventoryLogs
(
    LogId         BIGINT          NOT NULL IDENTITY(1,1),
    ProductId     INT             NOT NULL,
    ProductName   NVARCHAR(200)   NOT NULL,
    Type          NVARCHAR(20)    NOT NULL
                  CONSTRAINT CK_IL_Type CHECK (Type IN (N'add',N'remove',N'adjust',N'transfer')),
    Quantity      INT             NOT NULL,
    PreviousStock INT             NOT NULL,
    NewStock      INT             NOT NULL,
    Reason        NVARCHAR(300)   NULL,
    PerformedBy   NVARCHAR(150)   NOT NULL,
    PerformedById INT             NULL,
    RelatedSaleId INT             NULL,
    CreatedAt     DATETIME2(0)    NOT NULL CONSTRAINT DF_IL_CreatedAt DEFAULT SYSUTCDATETIME(),

    CONSTRAINT PK_InventoryLogs    PRIMARY KEY CLUSTERED (LogId),
    CONSTRAINT FK_IL_Product       FOREIGN KEY (ProductId)     REFERENCES dbo.Products (ProductId),
    CONSTRAINT FK_IL_User          FOREIGN KEY (PerformedById) REFERENCES auth.Users   (UserId),
    CONSTRAINT FK_IL_Sale          FOREIGN KEY (RelatedSaleId) REFERENCES dbo.Sales    (SaleId)
);
GO

CREATE NONCLUSTERED INDEX IX_IL_ProductId  ON dbo.InventoryLogs (ProductId  DESC);
CREATE NONCLUSTERED INDEX IX_IL_CreatedAt  ON dbo.InventoryLogs (CreatedAt  DESC);
CREATE NONCLUSTERED INDEX IX_IL_Type       ON dbo.InventoryLogs (Type);
GO

-- ── Trigger: auto-log stock changes on Products ──────────────
IF OBJECT_ID(N'dbo.TR_Products_StockLog','TR') IS NOT NULL DROP TRIGGER dbo.TR_Products_StockLog;
GO
CREATE TRIGGER dbo.TR_Products_StockLog
ON dbo.Products AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    -- Only log when Stock column actually changed
    IF UPDATE(Stock)
    BEGIN
        INSERT INTO dbo.InventoryLogs (ProductId, ProductName, Type, Quantity, PreviousStock, NewStock, Reason, PerformedBy)
        SELECT
            i.ProductId,
            i.Name,
            CASE WHEN i.Stock > d.Stock THEN N'add' WHEN i.Stock < d.Stock THEN N'remove' ELSE N'adjust' END,
            ABS(i.Stock - d.Stock),
            d.Stock,
            i.Stock,
            N'تعديل تلقائي عبر النظام',
            N'النظام'
        FROM inserted i
        JOIN deleted  d ON d.ProductId = i.ProductId
        WHERE i.Stock <> d.Stock;
    END
END;
GO

-- ============================================================
--  SP: usp_GetInventoryLogs
-- ============================================================
IF OBJECT_ID(N'dbo.usp_GetInventoryLogs','P') IS NOT NULL DROP PROCEDURE dbo.usp_GetInventoryLogs;
GO
CREATE PROCEDURE dbo.usp_GetInventoryLogs
(
    @ProductId  INT  = NULL,
    @Type       NVARCHAR(20) = NULL,
    @DateFrom   DATETIME2    = NULL,
    @DateTo     DATETIME2    = NULL,
    @PageNumber INT  = 1,
    @PageSize   INT  = 30,
    @TotalCount INT  OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    SELECT @TotalCount = COUNT(*) FROM dbo.InventoryLogs
    WHERE (@ProductId IS NULL OR ProductId = @ProductId)
      AND (@Type      IS NULL OR Type      = @Type)
      AND (@DateFrom  IS NULL OR CreatedAt >= @DateFrom)
      AND (@DateTo    IS NULL OR CreatedAt <= @DateTo);

    SELECT LogId, ProductId, ProductName, Type, Quantity,
           PreviousStock, NewStock, Reason, PerformedBy, CreatedAt
    FROM dbo.InventoryLogs
    WHERE (@ProductId IS NULL OR ProductId = @ProductId)
      AND (@Type      IS NULL OR Type      = @Type)
      AND (@DateFrom  IS NULL OR CreatedAt >= @DateFrom)
      AND (@DateTo    IS NULL OR CreatedAt <= @DateTo)
    ORDER BY CreatedAt DESC
    OFFSET (@PageNumber-1)*@PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
END;
GO

-- ============================================================
--  SP: usp_AdjustStock  ← manual adjustment with log
-- ============================================================
IF OBJECT_ID(N'dbo.usp_AdjustStock','P') IS NOT NULL DROP PROCEDURE dbo.usp_AdjustStock;
GO
CREATE PROCEDURE dbo.usp_AdjustStock
(
    @ProductId    INT,
    @Type         NVARCHAR(20),   -- add | remove | adjust
    @Quantity     INT,            -- always positive
    @Reason       NVARCHAR(300)   = NULL,
    @PerformedBy  NVARCHAR(150),
    @PerformedById INT            = NULL,
    @ResultCode   INT             OUTPUT,
    @Message      NVARCHAR(500)   OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @ResultCode = 0; SET @Message = N'';

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @PrevStock INT, @ProductName NVARCHAR(200);
        SELECT @PrevStock = Stock, @ProductName = Name
        FROM dbo.Products WHERE ProductId = @ProductId AND IsDeleted = 0;

        IF @PrevStock IS NULL
        BEGIN SET @ResultCode=-1; SET @Message=N'المنتج غير موجود.'; ROLLBACK; RETURN; END

        DECLARE @NewStock INT = CASE
            WHEN @Type = 'add'    THEN @PrevStock + @Quantity
            WHEN @Type = 'remove' THEN @PrevStock - @Quantity
            ELSE @Quantity   -- adjust = set absolute value
        END;

        IF @NewStock < 0
        BEGIN SET @ResultCode=-2; SET @Message=N'المخزون غير كافٍ.'; ROLLBACK; RETURN; END

        -- Update product stock (trigger will log automatically)
        UPDATE dbo.Products SET Stock = @NewStock WHERE ProductId = @ProductId;

        -- Override trigger log with better details
        UPDATE TOP(1) dbo.InventoryLogs
        SET Reason = @Reason, PerformedBy = @PerformedBy, PerformedById = @PerformedById
        WHERE ProductId = @ProductId AND PerformedBy = N'النظام'
          AND LogId = (SELECT MAX(LogId) FROM dbo.InventoryLogs WHERE ProductId = @ProductId);

        COMMIT TRANSACTION;
        SET @Message = N'تم تعديل المخزون. الكمية الجديدة: ' + CAST(@NewStock AS NVARCHAR);
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SET @ResultCode = -99; SET @Message = ERROR_MESSAGE();
        THROW;
    END CATCH
END;
GO

PRINT 'SUCCESS: Inventory module created.';
GO
