SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

CREATE OR ALTER PROCEDURE dbo.usp_RefundSale
(
    @SaleId     INT,
    @ResultCode INT           OUTPUT,
    @Message    NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    SET @ResultCode = 0; SET @Message = N'';

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Validate sale exists and is completed
        DECLARE @Status NVARCHAR(20);
        SELECT @Status = Status FROM dbo.Sales WHERE SaleId = @SaleId;

        IF @Status IS NULL
        BEGIN SET @ResultCode = -1; SET @Message = N'Sale not found'; ROLLBACK; RETURN; END

        IF @Status = N'refunded'
        BEGIN SET @ResultCode = -2; SET @Message = N'Sale already refunded'; ROLLBACK; RETURN; END

        IF @Status = N'cancelled'
        BEGIN SET @ResultCode = -3; SET @Message = N'Cannot refund a cancelled sale'; ROLLBACK; RETURN; END

        -- Restore stock for each item
        UPDATE p
        SET p.Stock     = p.Stock + si.Quantity,
            p.UpdatedAt = SYSUTCDATETIME()
        FROM dbo.Products p
        JOIN dbo.SaleItems si ON si.ProductId = p.ProductId
        WHERE si.SaleId = @SaleId;

        -- Log inventory restore in InventoryLogs
        INSERT INTO dbo.InventoryLogs
            (ProductId, ProductName, Type, Quantity, PreviousStock, NewStock, Reason, PerformedBy, CreatedAt)
        SELECT
            p.ProductId,
            p.Name,
            N'add',
            si.Quantity,
            p.Stock - si.Quantity,  -- before restore
            p.Stock,                -- after restore
            N'Refund — Sale ' + s.InvoiceNumber,
            s.EmployeeName,
            SYSUTCDATETIME()
        FROM dbo.SaleItems si
        JOIN dbo.Products p ON p.ProductId = si.ProductId
        JOIN dbo.Sales s    ON s.SaleId    = si.SaleId
        WHERE si.SaleId = @SaleId;

        -- Update sale status to refunded
        UPDATE dbo.Sales
        SET Status    = N'refunded',
            UpdatedAt = SYSUTCDATETIME()
        WHERE SaleId = @SaleId;

        -- Reverse customer total purchases if customer exists
        UPDATE c
        SET c.TotalPurchases = CASE WHEN c.TotalPurchases >= s.Total
                                    THEN c.TotalPurchases - s.Total
                                    ELSE 0 END,
            c.UpdatedAt = SYSUTCDATETIME()
        FROM dbo.Customers c
        JOIN dbo.Sales s ON s.CustomerId = c.CustomerId
        WHERE s.SaleId = @SaleId AND s.CustomerId IS NOT NULL;

        COMMIT;
        SET @ResultCode = 0;
        SET @Message    = N'Sale refunded successfully — stock restored';

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SET @ResultCode = -99;
        SET @Message    = N'Error: ' + ERROR_MESSAGE();
        THROW;
    END CATCH;
END;
GO
PRINT 'usp_RefundSale created';
GO
