SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

USE ReemaLibraryDB;
GO

IF OBJECT_ID('dbo.usp_UpdateCustomer', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_UpdateCustomer;
GO

CREATE PROCEDURE dbo.usp_UpdateCustomer
(
    @CustomerId     INT,
    @FullName       NVARCHAR(150),
    @Phone          NVARCHAR(20)  = NULL,
    @Email          NVARCHAR(254) = NULL,
    @Address        NVARCHAR(300) = NULL,
    @MembershipType NVARCHAR(20)  = NULL,
    @IsActive       BIT,
    @ResultCode     INT           OUTPUT,
    @Message        NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0;
    SET @Message    = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Customers WHERE CustomerId = @CustomerId AND IsDeleted = 0)
    BEGIN
        SET @ResultCode = -1;
        SET @Message = N'العميل غير موجود';
        RETURN;
    END

    -- Validate MembershipType if provided
    IF @MembershipType IS NOT NULL AND @MembershipType NOT IN ('new', 'silver', 'gold', 'platinum')
        SET @MembershipType = NULL; -- keep existing

    UPDATE dbo.Customers
    SET
        FullName       = @FullName,
        Phone          = @Phone,
        Email          = @Email,
        Address        = @Address,
        MembershipType = ISNULL(@MembershipType, MembershipType),
        IsActive       = @IsActive,
        UpdatedAt      = SYSUTCDATETIME()
    WHERE CustomerId = @CustomerId AND IsDeleted = 0;

    SET @ResultCode = 0;
    SET @Message    = N'تم تحديث بيانات العميل بنجاح';
END;
GO

PRINT 'usp_UpdateCustomer updated with MembershipType support';
GO
