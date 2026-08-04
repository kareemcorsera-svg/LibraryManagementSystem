SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ── usp_CreateSupplier ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_CreateSupplier
(
    @Name          NVARCHAR(150),
    @ContactPerson NVARCHAR(150) = NULL,
    @Phone         NVARCHAR(20)  = NULL,
    @Email         NVARCHAR(254) = NULL,
    @Address       NVARCHAR(300) = NULL,
    @Tags          NVARCHAR(500) = NULL,
    @SupplierId    INT           OUTPUT,
    @ResultCode    INT           OUTPUT,
    @Message       NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF EXISTS (SELECT 1 FROM dbo.Suppliers WHERE Name = @Name AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Supplier name already exists'; RETURN; END

    INSERT INTO dbo.Suppliers (Name, ContactPerson, Phone, Email, Address, Tags, Status, DebtAmount)
    VALUES (@Name, @ContactPerson, @Phone, @Email, @Address, @Tags, N'active', 0);

    SET @SupplierId = SCOPE_IDENTITY();
    SET @ResultCode = 0; SET @Message = N'Supplier created successfully';
END;
GO
PRINT 'usp_CreateSupplier fixed';
GO

-- ── usp_UpdateSupplier ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_UpdateSupplier
(
    @SupplierId    INT,
    @Name          NVARCHAR(150),
    @ContactPerson NVARCHAR(150) = NULL,
    @Phone         NVARCHAR(20)  = NULL,
    @Email         NVARCHAR(254) = NULL,
    @Address       NVARCHAR(300) = NULL,
    @Tags          NVARCHAR(500) = NULL,
    @Status        NVARCHAR(20)  = NULL,
    @ResultCode    INT           OUTPUT,
    @Message       NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Suppliers WHERE SupplierId = @SupplierId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Supplier not found'; RETURN; END

    UPDATE dbo.Suppliers
    SET Name          = @Name,
        ContactPerson = ISNULL(@ContactPerson, ContactPerson),
        Phone         = ISNULL(@Phone, Phone),
        Email         = ISNULL(@Email, Email),
        Address       = ISNULL(@Address, Address),
        Tags          = ISNULL(@Tags, Tags),
        Status        = ISNULL(@Status, Status),
        UpdatedAt     = SYSUTCDATETIME()
    WHERE SupplierId = @SupplierId;

    SET @ResultCode = 0; SET @Message = N'Supplier updated successfully';
END;
GO
PRINT 'usp_UpdateSupplier fixed';
GO

-- ── usp_DeleteSupplier ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_DeleteSupplier
(
    @SupplierId INT,
    @ResultCode INT           OUTPUT,
    @Message    NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Suppliers WHERE SupplierId = @SupplierId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Supplier not found'; RETURN; END

    UPDATE dbo.Suppliers SET IsDeleted = 1, Status = N'inactive', UpdatedAt = SYSUTCDATETIME()
    WHERE SupplierId = @SupplierId;

    SET @ResultCode = 0; SET @Message = N'Supplier deleted successfully';
END;
GO
PRINT 'usp_DeleteSupplier fixed';
GO

PRINT '=== Supplier SPs fixed ===';
GO
