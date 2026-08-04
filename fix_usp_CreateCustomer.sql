SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

USE ReemaLibraryDB;
GO

-- Drop and recreate usp_CreateCustomer with MembershipType support
IF OBJECT_ID('dbo.usp_CreateCustomer', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_CreateCustomer;
GO

CREATE PROCEDURE dbo.usp_CreateCustomer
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
    SET @ResultCode = 0;
    SET @Message    = N'';

    -- Validate MembershipType
    IF @MembershipType NOT IN ('new', 'silver', 'gold', 'platinum')
        SET @MembershipType = 'new';

    INSERT INTO dbo.Customers (FullName, Phone, Email, Address, MembershipType, LoyaltyPoints, TotalPurchases, IsActive)
    VALUES (@FullName, @Phone, @Email, @Address, @MembershipType, 0, 0, 1);

    SET @CustomerId = SCOPE_IDENTITY();
    SET @ResultCode = 0;
    SET @Message    = N'تم إضافة العميل بنجاح';
END;
GO

PRINT 'usp_CreateCustomer updated with MembershipType support';
GO
