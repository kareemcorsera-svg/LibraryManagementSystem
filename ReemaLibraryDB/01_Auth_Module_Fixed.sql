SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

-- ============================================================
--  SECTION 1: CREATE DATABASE
-- ============================================================
USE master;
GO

IF DB_ID(N'ReemaLibraryDB') IS NOT NULL
BEGIN
    ALTER DATABASE ReemaLibraryDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE ReemaLibraryDB;
END
GO

CREATE DATABASE ReemaLibraryDB COLLATE Arabic_CI_AS;
GO

USE ReemaLibraryDB;
GO

-- ============================================================
--  SECTION 2: SCHEMA
-- ============================================================
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = N'auth')
    EXEC sp_executesql N'CREATE SCHEMA auth AUTHORIZATION dbo';
GO

-- ============================================================
--  SECTION 3: Roles TABLE
-- ============================================================
IF OBJECT_ID(N'auth.Roles', N'U') IS NOT NULL DROP TABLE auth.Roles;
GO

CREATE TABLE auth.Roles
(
    RoleId      INT           NOT NULL IDENTITY(1,1),
    RoleName    NVARCHAR(50)  NOT NULL,
    Description NVARCHAR(255) NULL,
    CreatedAt   DATETIME2(0)  NOT NULL CONSTRAINT DF_Roles_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_Roles      PRIMARY KEY CLUSTERED (RoleId),
    CONSTRAINT UQ_Roles_Name UNIQUE (RoleName)
);
GO

CREATE NONCLUSTERED INDEX IX_Roles_RoleName ON auth.Roles (RoleName ASC);
GO

-- ============================================================
--  SECTION 4: Users TABLE
-- ============================================================
IF OBJECT_ID(N'auth.Users', N'U') IS NOT NULL DROP TABLE auth.Users;
GO

CREATE TABLE auth.Users
(
    UserId        INT           NOT NULL IDENTITY(1,1),
    FullName      NVARCHAR(150) NOT NULL,
    Username      NVARCHAR(80)  NOT NULL,
    Email         NVARCHAR(254) NOT NULL,
    PhoneNumber   NVARCHAR(20)  NULL,
    PasswordHash  NVARCHAR(256) NOT NULL,
    PasswordSalt  NVARCHAR(256) NULL,
    ProfileImage  NVARCHAR(500) NULL,
    RoleId        INT           NOT NULL,
    IsActive      BIT           NOT NULL CONSTRAINT DF_Users_IsActive  DEFAULT 1,
    LastLogin     DATETIME2(0)  NULL,
    CreatedAt     DATETIME2(0)  NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt     DATETIME2(0)  NOT NULL CONSTRAINT DF_Users_UpdatedAt DEFAULT SYSUTCDATETIME(),
    IsDeleted     BIT           NOT NULL CONSTRAINT DF_Users_IsDeleted DEFAULT 0,

    CONSTRAINT PK_Users          PRIMARY KEY CLUSTERED (UserId),
    CONSTRAINT UQ_Users_Username UNIQUE (Username),
    CONSTRAINT UQ_Users_Email    UNIQUE (Email),
    CONSTRAINT CK_Users_Email    CHECK  (Email LIKE N'%_@_%.__%'),
    CONSTRAINT FK_Users_Roles    FOREIGN KEY (RoleId)
                                 REFERENCES auth.Roles (RoleId)
                                 ON UPDATE CASCADE
                                 ON DELETE NO ACTION
);
GO

CREATE NONCLUSTERED INDEX IX_Users_Username        ON auth.Users (Username ASC)  WHERE IsDeleted = 0;
CREATE NONCLUSTERED INDEX IX_Users_Email           ON auth.Users (Email ASC)     WHERE IsDeleted = 0;
CREATE NONCLUSTERED INDEX IX_Users_RoleId          ON auth.Users (RoleId ASC)    WHERE IsDeleted = 0;
CREATE NONCLUSTERED INDEX IX_Users_IsActive        ON auth.Users (IsActive ASC, IsDeleted ASC);
GO

-- ============================================================
--  SECTION 5: UserSessions TABLE (Refresh Tokens)
-- ============================================================
IF OBJECT_ID(N'auth.UserSessions', N'U') IS NOT NULL DROP TABLE auth.UserSessions;
GO

CREATE TABLE auth.UserSessions
(
    SessionId  BIGINT       NOT NULL IDENTITY(1,1),
    UserId     INT          NOT NULL,
    TokenHash  CHAR(64)     NOT NULL,
    UserAgent  NVARCHAR(500) NULL,
    IpAddress  NVARCHAR(45)  NULL,
    CreatedAt  DATETIME2(0) NOT NULL CONSTRAINT DF_Sessions_CreatedAt DEFAULT SYSUTCDATETIME(),
    ExpiresAt  DATETIME2(0) NOT NULL,
    RevokedAt  DATETIME2(0) NULL,
    IsRevoked  BIT          NOT NULL CONSTRAINT DF_Sessions_IsRevoked DEFAULT 0,

    CONSTRAINT PK_UserSessions   PRIMARY KEY CLUSTERED (SessionId),
    CONSTRAINT UQ_Sessions_Token UNIQUE (TokenHash),
    CONSTRAINT FK_Sessions_Users FOREIGN KEY (UserId)
                                 REFERENCES auth.Users (UserId)
                                 ON DELETE CASCADE
);
GO

CREATE NONCLUSTERED INDEX IX_Sessions_UserId
    ON auth.UserSessions (UserId ASC, IsRevoked ASC, ExpiresAt DESC);
GO

-- ============================================================
--  SECTION 6: Trigger — auto-update UpdatedAt
-- ============================================================
IF OBJECT_ID(N'auth.TR_Users_UpdatedAt', N'TR') IS NOT NULL
    DROP TRIGGER auth.TR_Users_UpdatedAt;
GO

CREATE TRIGGER auth.TR_Users_UpdatedAt
ON auth.Users AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE auth.Users
    SET UpdatedAt = SYSUTCDATETIME()
    FROM auth.Users u
    INNER JOIN inserted i ON u.UserId = i.UserId;
END;
GO

-- ============================================================
--  SECTION 7: Seed Roles
-- ============================================================
SET IDENTITY_INSERT auth.Roles ON;
GO

INSERT INTO auth.Roles (RoleId, RoleName, Description) VALUES
(1, N'Administrator',     N'صلاحيات كاملة على جميع أجزاء النظام'),
(2, N'Manager',           N'إدارة المبيعات والمخزون والتقارير'),
(3, N'Cashier',           N'عمليات البيع وخدمة العملاء فقط'),
(4, N'Inventory Manager', N'إدارة المخزون والموردين');
GO

SET IDENTITY_INSERT auth.Roles OFF;
GO

-- ============================================================
--  SECTION 8: Default Admin User
--  Password: Admin@123  (BCrypt hash, work factor 12)
-- ============================================================
INSERT INTO auth.Users
    (FullName, Username, Email, PhoneNumber, PasswordHash, PasswordSalt, ProfileImage, RoleId, IsActive, IsDeleted)
VALUES
(
    N'مدير النظام',
    N'admin',
    N'admin@reema-library.sy',
    N'+963 15 123 456',
    N'$2a$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    NULL,
    NULL,
    1,
    1,
    0
);
GO

-- ============================================================
--  SECTION 9: Verify
-- ============================================================
PRINT N'Tables:';
SELECT s.name + '.' + t.name AS TableName, p.rows AS [Rows]
FROM sys.tables t
JOIN sys.schemas s ON s.schema_id = t.schema_id
JOIN sys.partitions p ON p.object_id = t.object_id AND p.index_id <= 1
WHERE s.name = 'auth'
ORDER BY t.name;

PRINT N'Roles:';
SELECT RoleId, RoleName FROM auth.Roles ORDER BY RoleId;

PRINT N'Admin user:';
SELECT UserId, FullName, Username, Email, RoleId, IsActive FROM auth.Users;

PRINT N'';
PRINT N'SUCCESS: ReemaLibraryDB created.';
GO
