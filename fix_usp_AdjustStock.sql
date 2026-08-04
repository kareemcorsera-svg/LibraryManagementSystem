SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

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
    SET @ResultCode = 0;
    SET @Message    = N'';

    -- 1. Check product exists and get current stock + name
    DECLARE @CurrentStock INT;
    DECLARE @ProductName  NVARCHAR(200);

    SELECT @CurrentStock = Stock,
           @ProductName  = Name
    FROM dbo.Products
    WHERE ProductId = @ProductId AND IsActive = 1 AND IsDeleted = 0;

    IF @CurrentStock IS NULL
    BEGIN
        SET @ResultCode = -1;
        SET @Message    = N'المنتج غير موجود';
        RETURN;
    END

    -- 2. Validate quantity
    IF @Quantity <= 0
    BEGIN
        SET @ResultCode = -2;
        SET @Message    = N'الكمية يجب أن تكون أكبر من صفر';
        RETURN;
    END

    -- 3. For 'remove': cannot exceed current stock
    IF @Type = N'remove' AND @Quantity > @CurrentStock
    BEGIN
        SET @ResultCode = -3;
        SET @Message    = N'لا يمكن سحب ' + CAST(@Quantity AS NVARCHAR) +
                          N' — المخزون الحالي ' + CAST(@CurrentStock AS NVARCHAR) + N' فقط';
        RETURN;
    END

    -- 4. Calculate new stock
    DECLARE @NewStock INT;
    IF      @Type = N'add'    SET @NewStock = @CurrentStock + @Quantity;
    ELSE IF @Type = N'remove' SET @NewStock = @CurrentStock - @Quantity;
    ELSE                       SET @NewStock = @Quantity; -- adjust = set absolute value

    IF @NewStock < 0
    BEGIN
        SET @ResultCode = -4;
        SET @Message    = N'المخزون لا يمكن أن يكون سالباً';
        RETURN;
    END

    -- 5. Update stock
    UPDATE dbo.Products
    SET Stock     = @NewStock,
        UpdatedAt = SYSUTCDATETIME()
    WHERE ProductId = @ProductId;

    -- 6. Log operation
    INSERT INTO dbo.InventoryLogs
        (ProductId, ProductName, Type, Quantity, PreviousStock, NewStock, Reason, PerformedBy, PerformedById, CreatedAt)
    VALUES
        (@ProductId, @ProductName, @Type, @Quantity, @CurrentStock, @NewStock, @Reason, @PerformedBy, @PerformedById, SYSUTCDATETIME());

    SET @ResultCode = 0;
    SET @Message    = N'تم تعديل المخزون بنجاح';
END;
GO

PRINT 'usp_AdjustStock fixed!';
GO
