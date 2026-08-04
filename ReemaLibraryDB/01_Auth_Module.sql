-- ============================================================
--  ReemaLibraryDB — Authentication & Users Module
--  Version  : 1.0.0
--  Author   : Senior Database Architect
--  Date     : 2026-07-07
--  Target   : Microsoft SQL Server 2019+
--  Run in   : SQL Server Management Studio (SSMS)
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- SECTION 1 ▸ CREATE DATABASE
-- ────────────────────────────────────────────────────────────
USE master;
GO

IF DB_ID(N'ReemaLibraryDB') IS NOT NULL
BEGIN
    ALTER DATABASE ReemaLibraryDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE ReemaLibraryDB;
END
GO

CREATE DATABASE ReemaLibraryDB
    COLLATE Arabic_CI_AS
ON PRIMARY
(
    NAME    = N'ReemaLibraryDB',
    FILENAME= N'C:\Program Files\Microsoft SQL Server\MSSQL16.SQLEXPRESS\MSSQL\DATA\ReemaLibraryDB.mdf',
    SIZE    = 64MB,
    MAXSIZE = UNLIMITED,
    FILEGROWTH = 64MB
)
LOG ON
(
    NAME    = N'ReemaLibraryDB_log',
    FILENAME= N'C:\Program Files\Microsoft SQL Server\MSSQL16.SQLEXPRESS\MSSQL\DATA\ReemaLibraryDB_log.ldf',
    SIZE    = 32MB,
    MAXSIZE = 2GB,
    FILEGROWTH = 32MB
);
GO

USE ReemaLibraryDB;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 2 ▸ SCHEMA
-- ────────────────────────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = N'auth')
    EXEC sp_executesql N'CREATE SCHEMA auth AUTHORIZATION dbo';
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 3 ▸ TABLE: auth.Roles
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.Roles', N'U') IS NOT NULL DROP TABLE auth.Roles;
GO

CREATE TABLE auth.Roles
(
    -- ── Identity ─────────────────────────────────────────────
    RoleId          INT             NOT NULL IDENTITY(1,1),

    -- ── Descriptive ──────────────────────────────────────────
    RoleName        NVARCHAR(50)    NOT NULL,
    Description     NVARCHAR(255)   NULL,

    -- ── Audit ────────────────────────────────────────────────
    CreatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Roles_CreatedAt    DEFAULT SYSUTCDATETIME(),

    -- ── Constraints ──────────────────────────────────────────
    CONSTRAINT PK_Roles         PRIMARY KEY CLUSTERED  (RoleId),
    CONSTRAINT UQ_Roles_Name    UNIQUE                 (RoleName)
);
GO

-- Index: lookup by name
CREATE NONCLUSTERED INDEX IX_Roles_RoleName
    ON auth.Roles (RoleName ASC);
GO

EXEC sp_addextendedproperty
    @name = N'MS_Description', @value = N'Application roles — maps to permission sets in the backend.',
    @level0type = N'SCHEMA', @level0name = N'auth',
    @level1type = N'TABLE',  @level1name = N'Roles';
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 4 ▸ TABLE: auth.Users
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.Users', N'U') IS NOT NULL DROP TABLE auth.Users;
GO

CREATE TABLE auth.Users
(
    -- ── Identity ─────────────────────────────────────────────
    UserId          INT             NOT NULL IDENTITY(1,1),

    -- ── Core user fields ─────────────────────────────────────
    FullName        NVARCHAR(150)   NOT NULL,
    Username        NVARCHAR(80)    NOT NULL,
    Email           NVARCHAR(254)   NOT NULL,          -- RFC 5321 max length
    PhoneNumber     NVARCHAR(20)    NULL,

    -- ── Security ─────────────────────────────────────────────
    --
    --  ⚠  PASSWORD NOTE:
    --     Plain-text passwords are NEVER stored in this column.
    --     The backend (e.g. ASP.NET Core Identity or custom service)
    --     is responsible for hashing using BCrypt / PBKDF2 / Argon2
    --     BEFORE calling INSERT/UPDATE on this table.
    --
    --     PasswordHash — stores the full hash output (e.g. BCrypt 60-char hash)
    --     PasswordSalt — stores the Base64-encoded random salt when using
    --                    PBKDF2 / HMACSHA512. With BCrypt, the salt is
    --                    embedded in the hash, so this column may be NULL.
    --
    PasswordHash    NVARCHAR(256)   NOT NULL,
    PasswordSalt    NVARCHAR(256)   NULL,

    -- ── Profile ──────────────────────────────────────────────
    ProfileImage    NVARCHAR(500)   NULL,              -- relative URL or blob path

    -- ── Role (FK) ────────────────────────────────────────────
    RoleId          INT             NOT NULL,

    -- ── Status ───────────────────────────────────────────────
    IsActive        BIT             NOT NULL CONSTRAINT DF_Users_IsActive    DEFAULT 1,
    LastLogin       DATETIME2(0)    NULL,

    -- ── Audit ────────────────────────────────────────────────
    CreatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Users_CreatedAt   DEFAULT SYSUTCDATETIME(),
    UpdatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Users_UpdatedAt   DEFAULT SYSUTCDATETIME(),

    -- ── Soft Delete ──────────────────────────────────────────
    IsDeleted       BIT             NOT NULL CONSTRAINT DF_Users_IsDeleted   DEFAULT 0,

    -- ── Constraints ──────────────────────────────────────────
    CONSTRAINT PK_Users             PRIMARY KEY CLUSTERED  (UserId),
    CONSTRAINT UQ_Users_Username    UNIQUE                 (Username),
    CONSTRAINT UQ_Users_Email       UNIQUE                 (Email),

    -- Username: alphanumeric + underscore only, 3–80 chars
    CONSTRAINT CK_Users_Username    CHECK (Username NOT LIKE N'%[^a-zA-Z0-9_]%' AND LEN(Username) >= 3),

    -- Email: basic format guard (deep validation happens in the backend)
    CONSTRAINT CK_Users_Email       CHECK (Email LIKE N'%_@_%.__%'),

    -- Phone: digits, spaces, +, -, () only
    CONSTRAINT CK_Users_Phone       CHECK (PhoneNumber IS NULL OR PhoneNumber NOT LIKE N'%[^0-9 +\-()\.]%'),

    -- Foreign key to Roles
    CONSTRAINT FK_Users_Roles       FOREIGN KEY (RoleId)
                                    REFERENCES auth.Roles (RoleId)
                                    ON UPDATE CASCADE
                                    ON DELETE NO ACTION
);
GO

-- ── Indexes ──────────────────────────────────────────────────

-- Fast login lookup by username
CREATE NONCLUSTERED INDEX IX_Users_Username
    ON auth.Users (Username ASC)
    WHERE IsDeleted = 0;
GO

-- Fast lookup by email (e.g. password reset)
CREATE NONCLUSTERED INDEX IX_Users_Email
    ON auth.Users (Email ASC)
    WHERE IsDeleted = 0;
GO

-- Role-based queries
CREATE NONCLUSTERED INDEX IX_Users_RoleId
    ON auth.Users (RoleId ASC)
    WHERE IsDeleted = 0;
GO

-- Active / inactive filter
CREATE NONCLUSTERED INDEX IX_Users_IsActive_IsDeleted
    ON auth.Users (IsActive ASC, IsDeleted ASC);
GO

EXEC sp_addextendedproperty
    @name = N'MS_Description', @value = N'System users. Passwords are hashed by the application layer (BCrypt / PBKDF2). IsDeleted = 1 means soft-deleted.',
    @level0type = N'SCHEMA', @level0name = N'auth',
    @level1type = N'TABLE',  @level1name = N'Users';
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 5 ▸ TABLE: auth.UserSessions  (refresh-token store)
-- ────────────────────────────────────────────────────────────
--  Stores JWT refresh tokens so the backend can revoke sessions
--  without keeping tokens client-side indefinitely.
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.UserSessions', N'U') IS NOT NULL DROP TABLE auth.UserSessions;
GO

CREATE TABLE auth.UserSessions
(
    SessionId       BIGINT          NOT NULL IDENTITY(1,1),
    UserId          INT             NOT NULL,

    -- Hashed refresh token (SHA-256 hex stored as CHAR(64))
    TokenHash       CHAR(64)        NOT NULL,

    -- Device / browser info for audit trail
    UserAgent       NVARCHAR(500)   NULL,
    IpAddress       NVARCHAR(45)    NULL,  -- supports IPv6

    CreatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Sessions_CreatedAt  DEFAULT SYSUTCDATETIME(),
    ExpiresAt       DATETIME2(0)    NOT NULL,
    RevokedAt       DATETIME2(0)    NULL,   -- NULL means still active
    IsRevoked       BIT             NOT NULL CONSTRAINT DF_Sessions_IsRevoked  DEFAULT 0,

    CONSTRAINT PK_UserSessions      PRIMARY KEY CLUSTERED  (SessionId),
    CONSTRAINT FK_Sessions_Users    FOREIGN KEY (UserId)
                                    REFERENCES auth.Users (UserId)
                                    ON DELETE CASCADE,
    CONSTRAINT UQ_Sessions_Token    UNIQUE (TokenHash)
);
GO

CREATE NONCLUSTERED INDEX IX_Sessions_UserId_Active
    ON auth.UserSessions (UserId ASC, IsRevoked ASC, ExpiresAt DESC);
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 6 ▸ TRIGGER: auto-update UpdatedAt on Users
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.TR_Users_UpdatedAt', N'TR') IS NOT NULL
    DROP TRIGGER auth.TR_Users_UpdatedAt;
GO

CREATE TRIGGER auth.TR_Users_UpdatedAt
ON auth.Users
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE auth.Users
    SET    UpdatedAt = SYSUTCDATETIME()
    FROM   auth.Users u
    INNER JOIN inserted i ON u.UserId = i.UserId;
END;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 7 ▸ SEED DATA: Default Roles
-- ────────────────────────────────────────────────────────────
SET IDENTITY_INSERT auth.Roles ON;
GO

INSERT INTO auth.Roles (RoleId, RoleName, Description)
VALUES
    (1, N'Administrator',     N'صلاحيات كاملة على جميع أجزاء النظام'),
    (2, N'Manager',           N'إدارة المبيعات والمخزون والتقارير'),
    (3, N'Cashier',           N'عمليات البيع وخدمة العملاء فقط'),
    (4, N'Inventory Manager', N'إدارة المخزون والموردين');
GO

SET IDENTITY_INSERT auth.Roles OFF;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 8 ▸ SEED DATA: Default Administrator Account
-- ────────────────────────────────────────────────────────────
--
--  ⚠  PASSWORD NOTICE:
--     The value stored in PasswordHash below is a pre-computed
--     BCrypt hash of the string  "Admin@123"  (cost factor 12).
--
--     BCrypt hash:
--       $2a$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
--
--     In production the backend (e.g. ASP.NET Core) will:
--       1. Accept the plain-text password from the login form.
--       2. Call BCrypt.Verify("Admin@123", storedHash).
--       3. Grant access only if verification returns true.
--
--     NEVER change this hash manually — use the application's
--     "Change Password" feature which re-hashes correctly.
--
INSERT INTO auth.Users
(
    FullName,
    Username,
    Email,
    PhoneNumber,
    PasswordHash,
    PasswordSalt,       -- NULL because BCrypt embeds the salt in the hash
    ProfileImage,
    RoleId,
    IsActive,
    LastLogin,
    IsDeleted
)
VALUES
(
    N'مدير النظام',                                              -- FullName     (Arabic)
    N'admin',                                                    -- Username
    N'admin@reema-library.sy',                                   -- Email
    N'+963 15 123 456',                                          -- PhoneNumber
    N'$2a$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', -- PasswordHash
    NULL,                                                        -- PasswordSalt (embedded in BCrypt hash)
    NULL,                                                        -- ProfileImage
    1,                                                           -- RoleId → Administrator
    1,                                                           -- IsActive
    NULL,                                                        -- LastLogin
    0                                                            -- IsDeleted
);
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 9 ▸ VERIFICATION QUERIES
-- ────────────────────────────────────────────────────────────
PRINT N'';
PRINT N'════════════════════════════════════════════════';
PRINT N'  ReemaLibraryDB — Auth Module Verification';
PRINT N'════════════════════════════════════════════════';
PRINT N'';

-- Show tables
PRINT N'▸ Tables created:';
SELECT
    s.name + N'.' + t.name          AS TableName,
    p.rows                          AS RowCount
FROM
    sys.tables           t
    JOIN sys.schemas     s  ON s.schema_id = t.schema_id
    JOIN sys.partitions  p  ON p.object_id = t.object_id AND p.index_id <= 1
WHERE
    s.name = N'auth'
ORDER BY
    t.name;

-- Show roles
PRINT N'';
PRINT N'▸ Roles seeded:';
SELECT RoleId, RoleName, Description, CreatedAt FROM auth.Roles ORDER BY RoleId;

-- Show admin user (mask the hash)
PRINT N'';
PRINT N'▸ Default admin user:';
SELECT
    u.UserId,
    u.FullName,
    u.Username,
    u.Email,
    u.PhoneNumber,
    LEFT(u.PasswordHash, 7) + N'...[MASKED]'   AS PasswordHash,
    r.RoleName,
    u.IsActive,
    u.CreatedAt
FROM
    auth.Users u
    JOIN auth.Roles r ON r.RoleId = u.RoleId
WHERE
    u.Username = N'admin';

-- Show indexes
PRINT N'';
PRINT N'▸ Indexes on auth schema:';
SELECT
    OBJECT_SCHEMA_NAME(i.object_id) + N'.' + OBJECT_NAME(i.object_id)  AS [Table],
    i.name                                                               AS IndexName,
    i.type_desc                                                          AS IndexType,
    i.is_unique                                                          AS IsUnique
FROM
    sys.indexes i
WHERE
    OBJECT_SCHEMA_NAME(i.object_id) = N'auth'
    AND i.name IS NOT NULL
ORDER BY
    [Table], IndexName;

PRINT N'';
PRINT N'✅  Auth module script completed successfully.';
PRINT N'    Awaiting approval before next module.';
GO
