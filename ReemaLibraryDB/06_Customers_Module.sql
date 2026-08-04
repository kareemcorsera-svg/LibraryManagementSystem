SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ============================================================
--  TABLE: Customers
-- ============================================================
IF OBJECT_ID(N'dbo.Customers', N'U') IS NOT NULL DROP TABLE dbo.Customers;
GO

CREATE TABLE dbo.Customers
(
    CustomerId      INT             NOT NULL IDENTITY(1,1),
    FullName        NVARCHAR(150)   NOT NULL,
    Phone           NVARCHAR(20)    NULL,
    Email           NVARCHAR(254)   NULL,
    Address         NVARCHAR(300)   NULL,
    MembershipType  NVARCHAR(20)    NOT NULL CONSTRAINT DF_Cust_Membership DEFAULT N'new'
                    CONSTRAINT CK_Cust_Membership CHECK (MembershipType IN (N'new',N'silver',N'gold',N'platinum')),
    LoyaltyPoints   INT             NOT NULL CONSTRAINT DF_Cust_Points    DEFAULT 0,
    TotalPurchases  DECIMAL(12,2)   NOT NULL CONSTRAINT DF_Cust_Total     DEFAULT 0,
    IsActive        BIT             NOT NULL CONSTRAINT DF_Cust_IsActive  DEFAULT 1,
    CreatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Cust_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Cust_UpdatedAt DEFAULT SYSUTCDATETIME(),
    IsDeleted       BIT             NOT NULL CONSTRAINT DF_Cust_IsDeleted DEFAULT 0,

    CONSTRAINT PK_Customers       PRIMARY KEY CLUSTERED (CustomerId),
    CONSTRAINT UQ_Customers_Phone UNIQUE (Phone),
    CONSTRAINT CK_Cust_Points     CHECK (LoyaltyPoints >= 0)
);
GO

CREATE NONCLUSTERED INDEX IX_Customers_Phone    ON dbo.Customers (Phone)    WHERE IsDeleted = 0;
CREATE NONCLUSTERED INDEX IX_Customers_Name     ON dbo.Customers (FullName) WHERE IsDeleted = 0;
CREATE NONCLUSTERED INDEX IX_Customers_Membership ON dbo.Customers (MembershipType) WHERE IsDeleted = 0;
GO

CREATE TRIGGER dbo.TR_Customers_UpdatedAt
ON dbo.Customers AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Customers SET UpdatedAt = SYSUTCDATETIME()
    FROM dbo.Customers c INNER JOIN inserted i ON c.CustomerId = i.CustomerId;
END;
GO

-- ============================================================
--  STORED PROCEDURES
-- ============================================================

-- ── usp_GetCustomers ─────────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_GetCustomers', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_GetCustomers;
GO
CREATE PROCEDURE dbo.usp_GetCustomers
(
    @Search         NVARCHAR(200) = NULL,
    @MembershipType NVARCHAR(20)  = NULL,
    @PageNumber     INT           = 1,
    @PageSize       INT           = 20,
    @TotalCount     INT           OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT @TotalCount = COUNT(*)
    FROM dbo.Customers
    WHERE IsDeleted = 0
      AND (@Search         IS NULL OR FullName LIKE N'%'+@Search+N'%' OR Phone LIKE N'%'+@Search+N'%' OR Email LIKE N'%'+@Search+N'%')
      AND (@MembershipType IS NULL OR MembershipType = @MembershipType);

    SELECT CustomerId, FullName, Phone, Email, Address,
           MembershipType, LoyaltyPoints, TotalPurchases, IsActive, CreatedAt
    FROM dbo.Customers
    WHERE IsDeleted = 0
      AND (@Search         IS NULL OR FullName LIKE N'%'+@Search+N'%' OR Phone LIKE N'%'+@Search+N'%' OR Email LIKE N'%'+@Search+N'%')
      AND (@MembershipType IS NULL OR MembershipType = @MembershipType)
    ORDER BY FullName
    OFFSET (@PageNumber-1)*@PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
END;
GO

-- ── usp_GetCustomerById ──────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_GetCustomerById', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_GetCustomerById;
GO
CREATE PROCEDURE dbo.usp_GetCustomerById (@CustomerId INT)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT * FROM dbo.Customers WHERE CustomerId = @CustomerId AND IsDeleted = 0;
END;
GO

-- ── usp_CreateCustomer ───────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_CreateCustomer', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_CreateCustomer;
GO
CREATE PROCEDURE dbo.usp_CreateCustomer
(
    @FullName    NVARCHAR(150),
    @Phone       NVARCHAR(20)  = NULL,
    @Email       NVARCHAR(254) = NULL,
    @Address     NVARCHAR(300) = NULL,
    @CustomerId  INT           OUTPUT,
    @ResultCode  INT           OUTPUT,
    @Message     NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF @Phone IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.Customers WHERE Phone = @Phone AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'رقم الهاتف مستخدم بالفعل.'; RETURN; END

    INSERT INTO dbo.Customers (FullName, Phone, Email, Address)
    VALUES (@FullName, @Phone, @Email, @Address);

    SET @CustomerId = SCOPE_IDENTITY();
    SET @Message    = N'تم إضافة العميل بنجاح.';
END;
GO

-- ── usp_UpdateCustomer ───────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_UpdateCustomer', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_UpdateCustomer;
GO
CREATE PROCEDURE dbo.usp_UpdateCustomer
(
    @CustomerId  INT,
    @FullName    NVARCHAR(150),
    @Phone       NVARCHAR(20)  = NULL,
    @Email       NVARCHAR(254) = NULL,
    @Address     NVARCHAR(300) = NULL,
    @IsActive    BIT,
    @ResultCode  INT           OUTPUT,
    @Message     NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Customers WHERE CustomerId = @CustomerId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'العميل غير موجود.'; RETURN; END

    IF @Phone IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.Customers WHERE Phone = @Phone AND CustomerId <> @CustomerId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -2; SET @Message = N'رقم الهاتف مستخدم من عميل آخر.'; RETURN; END

    UPDATE dbo.Customers SET FullName=@FullName, Phone=@Phone, Email=@Email, Address=@Address, IsActive=@IsActive
    WHERE CustomerId = @CustomerId;
    SET @Message = N'تم تحديث بيانات العميل.';
END;
GO

-- ── usp_DeleteCustomer ───────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_DeleteCustomer', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_DeleteCustomer;
GO
CREATE PROCEDURE dbo.usp_DeleteCustomer (@CustomerId INT, @ResultCode INT OUTPUT, @Message NVARCHAR(500) OUTPUT)
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM dbo.Customers WHERE CustomerId = @CustomerId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'العميل غير موجود.'; RETURN; END
    UPDATE dbo.Customers SET IsDeleted = 1 WHERE CustomerId = @CustomerId;
    SET @ResultCode = 0; SET @Message = N'تم حذف العميل.';
END;
GO

-- ── usp_AddLoyaltyPoints ─────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_AddLoyaltyPoints', N'P') IS NOT NULL DROP PROCEDURE dbo.usp_AddLoyaltyPoints;
GO
CREATE PROCEDURE dbo.usp_AddLoyaltyPoints
(
    @CustomerId   INT,
    @Points       INT,
    @PurchaseAmt  DECIMAL(12,2) = 0,
    @ResultCode   INT           OUTPUT,
    @Message      NVARCHAR(500) OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Customers WHERE CustomerId = @CustomerId AND IsDeleted = 0)
    BEGIN SET @ResultCode = -1; SET @Message = N'العميل غير موجود.'; RETURN; END

    DECLARE @NewPoints    INT;
    DECLARE @NewTotal     DECIMAL(12,2);
    DECLARE @NewMembership NVARCHAR(20);

    UPDATE dbo.Customers
    SET LoyaltyPoints  = LoyaltyPoints  + @Points,
        TotalPurchases = TotalPurchases + @PurchaseAmt
    WHERE CustomerId = @CustomerId;

    SELECT @NewPoints = LoyaltyPoints, @NewTotal = TotalPurchases
    FROM dbo.Customers WHERE CustomerId = @CustomerId;

    -- Auto-upgrade membership
    SET @NewMembership = CASE
        WHEN @NewPoints >= 2500 THEN N'platinum'
        WHEN @NewPoints >= 1000 THEN N'gold'
        WHEN @NewPoints >= 500  THEN N'silver'
        ELSE N'new'
    END;

    UPDATE dbo.Customers SET MembershipType = @NewMembership WHERE CustomerId = @CustomerId;
    SET @Message = N'تم إضافة ' + CAST(@Points AS NVARCHAR) + N' نقطة. المجموع: ' + CAST(@NewPoints AS NVARCHAR);
END;
GO

-- ============================================================
--  VERIFY
-- ============================================================
PRINT 'Customer Procedures:';
SELECT name FROM sys.objects WHERE type='P' AND name LIKE 'usp_%Customer%' OR name LIKE 'usp_AddLoyalty%' ORDER BY name;
PRINT 'SUCCESS: Customers module created.';
GO
