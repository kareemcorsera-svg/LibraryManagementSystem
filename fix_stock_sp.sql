SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

CREATE OR ALTER PROCEDURE dbo.usp_UpdateProductStock
(
    @ProductId  INT,
    @Quantity   INT,     -- positive=add, negative=remove
    @ResultCode INT      OUTPUT,
    @Message    NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductId = @ProductId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Product not found'; RETURN; END

    DECLARE @NewStock INT;
    SELECT @NewStock = Stock + @Quantity FROM dbo.Products WHERE ProductId = @ProductId;

    IF @NewStock < 0
    BEGIN SET @ResultCode = -2; SET @Message = N'Insufficient stock'; RETURN; END

    UPDATE dbo.Products SET Stock = @NewStock, UpdatedAt = SYSUTCDATETIME()
    WHERE ProductId = @ProductId;

    SET @ResultCode = 0;
    SET @Message = N'Stock updated. New quantity: ' + CAST(@NewStock AS NVARCHAR);
END;
GO
PRINT 'usp_UpdateProductStock fixed';
GO
