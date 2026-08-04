SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ── Create SEQUENCE for invoice numbers (atomic, no race condition) ──
IF NOT EXISTS (SELECT 1 FROM sys.sequences WHERE name = 'seq_InvoiceNumber')
BEGIN
    -- Start from current max + 1 so existing invoices are preserved
    DECLARE @StartVal INT = (
        SELECT ISNULL(MAX(CAST(SUBSTRING(InvoiceNumber, 5, 10) AS INT)), 0) + 1
        FROM dbo.Sales
        WHERE InvoiceNumber LIKE 'INV-%'
    );
    DECLARE @Sql NVARCHAR(500) = N'CREATE SEQUENCE dbo.seq_InvoiceNumber
        AS INT
        START WITH ' + CAST(@StartVal AS NVARCHAR) + N'
        INCREMENT BY 1
        NO MAXVALUE
        NO CYCLE
        CACHE 10;';
    EXEC sp_executesql @Sql;
    PRINT 'Sequence created starting at: ' + CAST(@StartVal AS NVARCHAR);
END
ELSE
    PRINT 'Sequence already exists';
GO

-- ── Drop old function ──────────────────────────────────────────
IF OBJECT_ID(N'dbo.fn_NextInvoiceNumber', 'FN') IS NOT NULL
    DROP FUNCTION dbo.fn_NextInvoiceNumber;
GO

-- ── New atomic function using SEQUENCE ────────────────────────
CREATE FUNCTION dbo.fn_NextInvoiceNumber()
RETURNS NVARCHAR(20)
AS
BEGIN
    DECLARE @Next INT = NEXT VALUE FOR dbo.seq_InvoiceNumber;
    DECLARE @Year NVARCHAR(4) = CAST(YEAR(SYSUTCDATETIME()) AS NVARCHAR(4));
    RETURN N'INV-' + @Year + RIGHT('0000' + CAST(@Next AS NVARCHAR), 4);
END;
GO

PRINT 'fn_NextInvoiceNumber updated — uses atomic SEQUENCE (no race condition)';
GO

-- Verify
SELECT dbo.fn_NextInvoiceNumber() AS NextInvoice;
GO
