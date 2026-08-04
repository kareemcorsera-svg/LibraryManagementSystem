SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ============================================================
--  TABLE: Suppliers
-- ============================================================
IF OBJECT_ID(N'dbo.Suppliers', N'U') IS NOT NULL DROP TABLE dbo.Suppliers;
GO

CREATE TABLE dbo.Suppliers
(
    SupplierId      INT             NOT NULL IDENTITY(1,1),
    Name            NVARCHAR(200)   NOT NULL,
    ContactPerson   NVARCHAR(150)   NULL,
    Phone           NVARCHAR(20)    NULL,
    Email           NVARCHAR(254)   NULL,
    Address         NVARCHAR(300)   NULL,
    DebtAmount      DECIMAL(12,2)   NOT NULL CONSTRAINT DF_Sup_Debt    DEFAULT 0,
    Status          NVARCHAR(20)    NOT NULL CONSTRAINT DF_Sup_Status  DEFAULT N'active'
                    CONSTRAINT CK_Sup_Status CHECK (Status IN (N'active',N'inactive',N'suspended')),
    Tags            NVARCHAR(500)   NULL,   -- comma-separated
    CreatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Sup_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Sup_UpdatedAt DEFAULT SYSUTCDATETIME(),
    IsDeleted       BIT             NOT NULL CONSTRAINT DF_Sup_IsDeleted DEFAULT 0,

    CONSTRAINT PK_Suppliers      PRIMARY KEY CLUSTERED (SupplierId),
    CONSTRAINT UQ_Suppliers_Name UNIQUE (Name)
);
GO

CREATE NONCLUSTERED INDEX IX_Suppliers_Status ON dbo.Suppliers (Status) WHERE IsDeleted = 0;
GO

CREATE TRIGGER dbo.TR_Suppliers_UpdatedAt
ON dbo.Suppliers AFTER UPDATE
AS BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Suppliers SET UpdatedAt = SYSUTCDATETIME()
    FROM dbo.Suppliers s INNER JOIN inserted i ON s.SupplierId = i.SupplierId;
END;
GO

-- ── usp_GetSuppliers ─────────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_GetSuppliers','P') IS NOT NULL DROP PROCEDURE dbo.usp_GetSuppliers;
GO
CREATE PROCEDURE dbo.usp_GetSuppliers
(
    @Search     NVARCHAR(200) = NULL,
    @Status     NVARCHAR(20)  = NULL,
    @PageNumber INT           = 1,
    @PageSize   INT           = 20,
    @TotalCount INT           OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    SELECT @TotalCount = COUNT(*) FROM dbo.Suppliers
    WHERE IsDeleted=0
      AND (@Search IS NULL OR Name LIKE N'%'+@Search+N'%' OR ContactPerson LIKE N'%'+@Search+N'%')
      AND (@Status IS NULL OR Status = @Status);

    SELECT SupplierId, Name, ContactPerson, Phone, Email, Address,
           DebtAmount, Status, Tags, CreatedAt
    FROM dbo.Suppliers
    WHERE IsDeleted=0
      AND (@Search IS NULL OR Name LIKE N'%'+@Search+N'%' OR ContactPerson LIKE N'%'+@Search+N'%')
      AND (@Status IS NULL OR Status = @Status)
    ORDER BY Name
    OFFSET (@PageNumber-1)*@PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
END;
GO

-- ── usp_GetSupplierById ──────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_GetSupplierById','P') IS NOT NULL DROP PROCEDURE dbo.usp_GetSupplierById;
GO
CREATE PROCEDURE dbo.usp_GetSupplierById (@SupplierId INT)
AS BEGIN
    SET NOCOUNT ON;
    SELECT * FROM dbo.Suppliers WHERE SupplierId=@SupplierId AND IsDeleted=0;
END;
GO

-- ── usp_CreateSupplier ───────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_CreateSupplier','P') IS NOT NULL DROP PROCEDURE dbo.usp_CreateSupplier;
GO
CREATE PROCEDURE dbo.usp_CreateSupplier
(
    @Name          NVARCHAR(200),
    @ContactPerson NVARCHAR(150) = NULL,
    @Phone         NVARCHAR(20)  = NULL,
    @Email         NVARCHAR(254) = NULL,
    @Address       NVARCHAR(300) = NULL,
    @Tags          NVARCHAR(500) = NULL,
    @SupplierId    INT           OUTPUT,
    @ResultCode    INT           OUTPUT,
    @Message       NVARCHAR(500) OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    SET @ResultCode=0; SET @Message=N'';

    IF EXISTS (SELECT 1 FROM dbo.Suppliers WHERE Name=@Name AND IsDeleted=0)
    BEGIN SET @ResultCode=-1; SET @Message=N'اسم المورد مستخدم بالفعل.'; RETURN; END

    INSERT INTO dbo.Suppliers (Name,ContactPerson,Phone,Email,Address,Tags)
    VALUES (@Name,@ContactPerson,@Phone,@Email,@Address,@Tags);

    SET @SupplierId=SCOPE_IDENTITY();
    SET @Message=N'تم إضافة المورد بنجاح.';
END;
GO

-- ── usp_UpdateSupplier ───────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_UpdateSupplier','P') IS NOT NULL DROP PROCEDURE dbo.usp_UpdateSupplier;
GO
CREATE PROCEDURE dbo.usp_UpdateSupplier
(
    @SupplierId    INT,
    @Name          NVARCHAR(200),
    @ContactPerson NVARCHAR(150) = NULL,
    @Phone         NVARCHAR(20)  = NULL,
    @Email         NVARCHAR(254) = NULL,
    @Address       NVARCHAR(300) = NULL,
    @Status        NVARCHAR(20),
    @Tags          NVARCHAR(500) = NULL,
    @ResultCode    INT           OUTPUT,
    @Message       NVARCHAR(500) OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    SET @ResultCode=0; SET @Message=N'';

    IF NOT EXISTS (SELECT 1 FROM dbo.Suppliers WHERE SupplierId=@SupplierId AND IsDeleted=0)
    BEGIN SET @ResultCode=-1; SET @Message=N'المورد غير موجود.'; RETURN; END

    UPDATE dbo.Suppliers SET Name=@Name,ContactPerson=@ContactPerson,Phone=@Phone,
        Email=@Email,Address=@Address,Status=@Status,Tags=@Tags
    WHERE SupplierId=@SupplierId;
    SET @Message=N'تم تحديث بيانات المورد.';
END;
GO

-- ── usp_DeleteSupplier ───────────────────────────────────────
IF OBJECT_ID(N'dbo.usp_DeleteSupplier','P') IS NOT NULL DROP PROCEDURE dbo.usp_DeleteSupplier;
GO
CREATE PROCEDURE dbo.usp_DeleteSupplier (@SupplierId INT, @ResultCode INT OUTPUT, @Message NVARCHAR(500) OUTPUT)
AS BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM dbo.Suppliers WHERE SupplierId=@SupplierId AND IsDeleted=0)
    BEGIN SET @ResultCode=-1; SET @Message=N'المورد غير موجود.'; RETURN; END
    UPDATE dbo.Suppliers SET IsDeleted=1 WHERE SupplierId=@SupplierId;
    SET @ResultCode=0; SET @Message=N'تم حذف المورد.';
END;
GO

-- ── usp_UpdateSupplierDebt ───────────────────────────────────
IF OBJECT_ID(N'dbo.usp_UpdateSupplierDebt','P') IS NOT NULL DROP PROCEDURE dbo.usp_UpdateSupplierDebt;
GO
CREATE PROCEDURE dbo.usp_UpdateSupplierDebt
(
    @SupplierId INT,
    @Amount     DECIMAL(12,2),   -- positive=add debt, negative=pay off
    @ResultCode INT              OUTPUT,
    @Message    NVARCHAR(500)    OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM dbo.Suppliers WHERE SupplierId=@SupplierId AND IsDeleted=0)
    BEGIN SET @ResultCode=-1; SET @Message=N'المورد غير موجود.'; RETURN; END

    UPDATE dbo.Suppliers SET DebtAmount=CASE WHEN DebtAmount+@Amount<0 THEN 0 ELSE DebtAmount+@Amount END
    WHERE SupplierId=@SupplierId;
    SET @ResultCode=0; SET @Message=N'تم تحديث رصيد المورد.';
END;
GO

PRINT 'SUCCESS: Suppliers module created.';
GO
