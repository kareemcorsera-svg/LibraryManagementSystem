SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ── usp_CreateCustomer ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_CreateCustomer
(
    @FullName       NVARCHAR(150),
    @Phone          NVARCHAR(20)  = NULL,
    @Email          NVARCHAR(254) = NULL,
    @Address        NVARCHAR(300) = NULL,
    @MembershipType NVARCHAR(20)  = 'new',
    @CustomerId     INT           OUTPUT,
    @ResultCode     INT           OUTPUT,
    @Message        NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF @MembershipType NOT IN ('new', 'silver', 'gold', 'platinum')
        SET @MembershipType = 'new';

    INSERT INTO dbo.Customers (FullName, Phone, Email, Address, MembershipType, LoyaltyPoints, TotalPurchases, IsActive)
    VALUES (@FullName, @Phone, @Email, @Address, @MembershipType, 0, 0, 1);

    SET @CustomerId = SCOPE_IDENTITY();
    SET @ResultCode = 0; SET @Message = N'Customer created successfully';
END;
GO
PRINT 'usp_CreateCustomer updated';
GO

-- ── usp_UpdateCustomer ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_UpdateCustomer
(
    @CustomerId     INT,
    @FullName       NVARCHAR(150),
    @Phone          NVARCHAR(20)  = NULL,
    @Email          NVARCHAR(254) = NULL,
    @Address        NVARCHAR(300) = NULL,
    @MembershipType NVARCHAR(20)  = NULL,
    @IsActive       BIT           = NULL,
    @ResultCode     INT           OUTPUT,
    @Message        NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Customers WHERE CustomerId = @CustomerId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Customer not found'; RETURN; END

    UPDATE dbo.Customers
    SET FullName       = @FullName,
        Phone          = ISNULL(@Phone, Phone),
        Email          = ISNULL(@Email, Email),
        Address        = ISNULL(@Address, Address),
        MembershipType = ISNULL(@MembershipType, MembershipType),
        IsActive       = ISNULL(@IsActive, IsActive),
        UpdatedAt      = SYSUTCDATETIME()
    WHERE CustomerId = @CustomerId;

    SET @ResultCode = 0; SET @Message = N'Customer updated successfully';
END;
GO
PRINT 'usp_UpdateCustomer updated';
GO

-- ── usp_DeleteCustomer ───────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_DeleteCustomer
(
    @CustomerId INT,
    @ResultCode INT           OUTPUT,
    @Message    NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Customers WHERE CustomerId = @CustomerId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Customer not found'; RETURN; END

    UPDATE dbo.Customers SET IsDeleted = 1, IsActive = 0, UpdatedAt = SYSUTCDATETIME()
    WHERE CustomerId = @CustomerId;

    SET @ResultCode = 0; SET @Message = N'Customer deleted successfully';
END;
GO
PRINT 'usp_DeleteCustomer updated';
GO

-- ── usp_DeleteProduct ────────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_DeleteProduct
(
    @ProductId  INT,
    @ResultCode INT           OUTPUT,
    @Message    NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductId = @ProductId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Product not found'; RETURN; END

    UPDATE dbo.Products SET IsDeleted = 1, IsActive = 0, UpdatedAt = SYSUTCDATETIME()
    WHERE ProductId = @ProductId;

    SET @ResultCode = 0; SET @Message = N'Product deleted successfully';
END;
GO
PRINT 'usp_DeleteProduct updated';
GO

-- ── usp_AddLoyaltyPoints ─────────────────────────────────────
CREATE OR ALTER PROCEDURE dbo.usp_AddLoyaltyPoints
(
    @CustomerId   INT,
    @Points       INT,
    @ResultCode   INT           OUTPUT,
    @Message      NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Customers WHERE CustomerId = @CustomerId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'Customer not found'; RETURN; END

    UPDATE dbo.Customers
    SET LoyaltyPoints = LoyaltyPoints + @Points, UpdatedAt = SYSUTCDATETIME()
    WHERE CustomerId = @CustomerId;

    SET @ResultCode = 0; SET @Message = N'Loyalty points added successfully';
END;
GO
PRINT 'usp_AddLoyaltyPoints updated';
GO

PRINT '=== All SP messages updated to English ===';
GO
