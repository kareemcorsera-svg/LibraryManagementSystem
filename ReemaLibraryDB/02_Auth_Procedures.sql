-- ============================================================
--  ReemaLibraryDB — Authentication Stored Procedures
--  Module   : 02 — Login & Register
--  Version  : 1.0.0
--  Target   : Microsoft SQL Server 2019+
-- ============================================================

SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

USE ReemaLibraryDB;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 1 ▸ HELPER VIEW: Active Users (excludes soft-deleted)
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.vw_ActiveUsers', N'V') IS NOT NULL
    DROP VIEW auth.vw_ActiveUsers;
GO

CREATE VIEW auth.vw_ActiveUsers
AS
SELECT
    u.UserId,
    u.FullName,
    u.Username,
    u.Email,
    u.PhoneNumber,
    u.PasswordHash,
    u.PasswordSalt,
    u.ProfileImage,
    u.RoleId,
    r.RoleName,
    r.Description   AS RoleDescription,
    u.IsActive,
    u.LastLogin,
    u.CreatedAt,
    u.UpdatedAt
FROM
    auth.Users  u
    JOIN auth.Roles r ON r.RoleId = u.RoleId
WHERE
    u.IsDeleted = 0;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 2 ▸ SP: auth.usp_Register
-- ────────────────────────────────────────────────────────────
--
--  Called by the backend AFTER it has already:
--    1. Validated input (email format, password strength, etc.)
--    2. Checked uniqueness (optional — SP also checks)
--    3. Computed PasswordHash + PasswordSalt using BCrypt/PBKDF2
--
--  Returns:
--    ResultCode   0  = success
--                -1  = username already exists
--                -2  = email already exists
--                -3  = invalid RoleId
--                -99 = unexpected error
--    UserId       of the newly created user (0 on failure)
--    Message      human-readable Arabic message
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.usp_Register', N'P') IS NOT NULL
    DROP PROCEDURE auth.usp_Register;
GO

CREATE PROCEDURE auth.usp_Register
(
    @FullName       NVARCHAR(150),
    @Username       NVARCHAR(80),
    @Email          NVARCHAR(254),
    @PhoneNumber    NVARCHAR(20)    = NULL,
    @PasswordHash   NVARCHAR(256),          -- pre-hashed by backend
    @PasswordSalt   NVARCHAR(256)   = NULL, -- NULL when using BCrypt
    @ProfileImage   NVARCHAR(500)   = NULL,
    @RoleId         INT             = 3,    -- default: Cashier

    -- OUT params
    @UserId         INT             OUTPUT,
    @ResultCode     INT             OUTPUT,
    @Message        NVARCHAR(500)   OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    -- Initialise outputs
    SET @UserId     = 0;
    SET @ResultCode = 0;
    SET @Message    = N'';

    BEGIN TRY
        BEGIN TRANSACTION;

        -- ── Guard 1: Username uniqueness ────────────────────
        IF EXISTS (
            SELECT 1 FROM auth.Users
            WHERE Username = @Username AND IsDeleted = 0
        )
        BEGIN
            ROLLBACK TRANSACTION;
            SET @ResultCode = -1;
            SET @Message    = N'اسم المستخدم "' + @Username + N'" مستخدم بالفعل.';
            RETURN;
        END

        -- ── Guard 2: Email uniqueness ───────────────────────
        IF EXISTS (
            SELECT 1 FROM auth.Users
            WHERE Email = @Email AND IsDeleted = 0
        )
        BEGIN
            ROLLBACK TRANSACTION;
            SET @ResultCode = -2;
            SET @Message    = N'البريد الإلكتروني "' + @Email + N'" مسجّل بالفعل.';
            RETURN;
        END

        -- ── Guard 3: Valid Role ─────────────────────────────
        IF NOT EXISTS (SELECT 1 FROM auth.Roles WHERE RoleId = @RoleId)
        BEGIN
            ROLLBACK TRANSACTION;
            SET @ResultCode = -3;
            SET @Message    = N'الدور المحدد (RoleId=' + CAST(@RoleId AS NVARCHAR) + N') غير موجود.';
            RETURN;
        END

        -- ── INSERT ──────────────────────────────────────────
        INSERT INTO auth.Users
        (
            FullName, Username, Email, PhoneNumber,
            PasswordHash, PasswordSalt, ProfileImage,
            RoleId, IsActive, IsDeleted
        )
        VALUES
        (
            @FullName, @Username, @Email, @PhoneNumber,
            @PasswordHash, @PasswordSalt, @ProfileImage,
            @RoleId, 1, 0
        );

        SET @UserId     = SCOPE_IDENTITY();
        SET @ResultCode = 0;
        SET @Message    = N'تم إنشاء الحساب بنجاح.';

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SET @ResultCode = -99;
        SET @Message    = N'خطأ غير متوقع: ' + ERROR_MESSAGE();
        THROW;
    END CATCH
END;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 3 ▸ SP: auth.usp_Login
-- ────────────────────────────────────────────────────────────
--
--  Flow:
--    1. SP fetches the user row by Username OR Email.
--    2. Returns PasswordHash + PasswordSalt to the backend.
--    3. Backend verifies the password using BCrypt.Verify().
--    4. If valid, backend calls auth.usp_UpdateLastLogin.
--
--  Why verify in backend, not in the SP?
--    BCrypt/Argon2 are intentionally slow (work-factor).
--    Running them inside T-SQL would block SQL Server threads.
--    Password comparison MUST happen in the application layer.
--
--  Returns:
--    ResultCode   0   = user found — backend must verify password
--                -1   = user not found
--                -2   = account is inactive / disabled
--                -3   = account soft-deleted
--    Full user row on success so the backend can build the JWT.
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.usp_Login', N'P') IS NOT NULL
    DROP PROCEDURE auth.usp_Login;
GO

CREATE PROCEDURE auth.usp_Login
(
    @UsernameOrEmail    NVARCHAR(254),   -- accepts username OR email
    @ResultCode         INT             OUTPUT,
    @Message            NVARCHAR(500)   OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;

    SET @ResultCode = 0;
    SET @Message    = N'';

    -- ── Fetch user ──────────────────────────────────────────
    DECLARE
        @UserId         INT,
        @IsActive       BIT,
        @IsDeleted      BIT;

    SELECT
        @UserId         = UserId,
        @IsActive       = IsActive,
        @IsDeleted      = IsDeleted
    FROM auth.Users
    WHERE
        Username = @UsernameOrEmail
        OR Email = @UsernameOrEmail;

    -- ── Guard: not found ────────────────────────────────────
    IF @UserId IS NULL
    BEGIN
        SET @ResultCode = -1;
        SET @Message    = N'اسم المستخدم أو البريد الإلكتروني غير صحيح.';
        -- Return empty result set so backend always gets same shape
        SELECT
            CAST(NULL AS INT)           AS UserId,
            CAST(NULL AS NVARCHAR(150)) AS FullName,
            CAST(NULL AS NVARCHAR(80))  AS Username,
            CAST(NULL AS NVARCHAR(254)) AS Email,
            CAST(NULL AS NVARCHAR(20))  AS PhoneNumber,
            CAST(NULL AS NVARCHAR(256)) AS PasswordHash,
            CAST(NULL AS NVARCHAR(256)) AS PasswordSalt,
            CAST(NULL AS NVARCHAR(500)) AS ProfileImage,
            CAST(NULL AS INT)           AS RoleId,
            CAST(NULL AS NVARCHAR(50))  AS RoleName,
            CAST(NULL AS BIT)           AS IsActive;
        RETURN;
    END

    -- ── Guard: soft-deleted ──────────────────────────────────
    IF @IsDeleted = 1
    BEGIN
        SET @ResultCode = -3;
        SET @Message    = N'هذا الحساب محذوف. يرجى التواصل مع المسؤول.';
        SELECT
            CAST(NULL AS INT)           AS UserId,
            CAST(NULL AS NVARCHAR(150)) AS FullName,
            CAST(NULL AS NVARCHAR(80))  AS Username,
            CAST(NULL AS NVARCHAR(254)) AS Email,
            CAST(NULL AS NVARCHAR(20))  AS PhoneNumber,
            CAST(NULL AS NVARCHAR(256)) AS PasswordHash,
            CAST(NULL AS NVARCHAR(256)) AS PasswordSalt,
            CAST(NULL AS NVARCHAR(500)) AS ProfileImage,
            CAST(NULL AS INT)           AS RoleId,
            CAST(NULL AS NVARCHAR(50))  AS RoleName,
            CAST(NULL AS BIT)           AS IsActive;
        RETURN;
    END

    -- ── Guard: inactive ─────────────────────────────────────
    IF @IsActive = 0
    BEGIN
        SET @ResultCode = -2;
        SET @Message    = N'الحساب موقوف مؤقتاً. يرجى التواصل مع المسؤول.';
        SELECT
            CAST(NULL AS INT)           AS UserId,
            CAST(NULL AS NVARCHAR(150)) AS FullName,
            CAST(NULL AS NVARCHAR(80))  AS Username,
            CAST(NULL AS NVARCHAR(254)) AS Email,
            CAST(NULL AS NVARCHAR(20))  AS PhoneNumber,
            CAST(NULL AS NVARCHAR(256)) AS PasswordHash,
            CAST(NULL AS NVARCHAR(256)) AS PasswordSalt,
            CAST(NULL AS NVARCHAR(500)) AS ProfileImage,
            CAST(NULL AS INT)           AS RoleId,
            CAST(NULL AS NVARCHAR(50))  AS RoleName,
            CAST(NULL AS BIT)           AS IsActive;
        RETURN;
    END

    -- ── Success: return full row for JWT building ────────────
    SET @ResultCode = 0;
    SET @Message    = N'المستخدم موجود — تحقق من كلمة المرور في التطبيق.';

    SELECT
        u.UserId,
        u.FullName,
        u.Username,
        u.Email,
        u.PhoneNumber,
        u.PasswordHash,     -- backend calls BCrypt.Verify(inputPassword, this)
        u.PasswordSalt,
        u.ProfileImage,
        u.RoleId,
        r.RoleName,
        u.IsActive
    FROM
        auth.Users  u
        JOIN auth.Roles r ON r.RoleId = u.RoleId
    WHERE
        u.UserId = @UserId;
END;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 4 ▸ SP: auth.usp_UpdateLastLogin
-- ────────────────────────────────────────────────────────────
--  Called by the backend AFTER successful password verification.
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.usp_UpdateLastLogin', N'P') IS NOT NULL
    DROP PROCEDURE auth.usp_UpdateLastLogin;
GO

CREATE PROCEDURE auth.usp_UpdateLastLogin
(
    @UserId     INT,
    @IpAddress  NVARCHAR(45) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE auth.Users
    SET    LastLogin = SYSUTCDATETIME()
    WHERE  UserId   = @UserId
      AND  IsDeleted = 0;
END;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 5 ▸ SP: auth.usp_SaveSession (Refresh Token)
-- ────────────────────────────────────────────────────────────
--  Stores a hashed refresh token after successful login.
--  The backend hashes the raw token with SHA-256 before passing.
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.usp_SaveSession', N'P') IS NOT NULL
    DROP PROCEDURE auth.usp_SaveSession;
GO

CREATE PROCEDURE auth.usp_SaveSession
(
    @UserId         INT,
    @TokenHash      CHAR(64),
    @UserAgent      NVARCHAR(500)   = NULL,
    @IpAddress      NVARCHAR(45)    = NULL,
    @ExpiresAt      DATETIME2(0),
    @SessionId      BIGINT          OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Revoke all expired sessions for this user (cleanup)
        UPDATE auth.UserSessions
        SET    IsRevoked = 1,
               RevokedAt = SYSUTCDATETIME()
        WHERE  UserId    = @UserId
          AND  IsRevoked = 0
          AND  ExpiresAt < SYSUTCDATETIME();

        -- Insert new session
        INSERT INTO auth.UserSessions
            (UserId, TokenHash, UserAgent, IpAddress, ExpiresAt)
        VALUES
            (@UserId, @TokenHash, @UserAgent, @IpAddress, @ExpiresAt);

        SET @SessionId = SCOPE_IDENTITY();

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 6 ▸ SP: auth.usp_RevokeSession
-- ────────────────────────────────────────────────────────────
--  Called on Logout — invalidates the refresh token.
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.usp_RevokeSession', N'P') IS NOT NULL
    DROP PROCEDURE auth.usp_RevokeSession;
GO

CREATE PROCEDURE auth.usp_RevokeSession
(
    @TokenHash      CHAR(64),
    @ResultCode     INT             OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE auth.UserSessions
    SET    IsRevoked = 1,
           RevokedAt = SYSUTCDATETIME()
    WHERE  TokenHash = @TokenHash
      AND  IsRevoked = 0;

    SET @ResultCode = CASE WHEN @@ROWCOUNT > 0 THEN 0 ELSE -1 END;
END;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 7 ▸ SP: auth.usp_ChangePassword
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'auth.usp_ChangePassword', N'P') IS NOT NULL
    DROP PROCEDURE auth.usp_ChangePassword;
GO

CREATE PROCEDURE auth.usp_ChangePassword
(
    @UserId             INT,
    @NewPasswordHash    NVARCHAR(256),
    @NewPasswordSalt    NVARCHAR(256)   = NULL,
    @ResultCode         INT             OUTPUT,
    @Message            NVARCHAR(500)   OUTPUT
)
AS
BEGIN
    SET NOCOUNT ON;

    SET @ResultCode = 0;
    SET @Message    = N'';

    IF NOT EXISTS (SELECT 1 FROM auth.Users WHERE UserId = @UserId AND IsDeleted = 0)
    BEGIN
        SET @ResultCode = -1;
        SET @Message    = N'المستخدم غير موجود.';
        RETURN;
    END

    UPDATE auth.Users
    SET
        PasswordHash = @NewPasswordHash,
        PasswordSalt = @NewPasswordSalt,
        UpdatedAt    = SYSUTCDATETIME()
    WHERE
        UserId = @UserId;

    -- Revoke all active sessions — force re-login on all devices
    UPDATE auth.UserSessions
    SET    IsRevoked = 1,
           RevokedAt = SYSUTCDATETIME()
    WHERE  UserId    = @UserId
      AND  IsRevoked = 0;

    SET @ResultCode = 0;
    SET @Message    = N'تم تغيير كلمة المرور بنجاح. يرجى تسجيل الدخول مجدداً.';
END;
GO

-- ────────────────────────────────────────────────────────────
-- SECTION 8 ▸ VERIFICATION & TEST
-- ────────────────────────────────────────────────────────────
PRINT N'';
PRINT N'════════════════════════════════════════════════';
PRINT N'  Auth Procedures — Verification';
PRINT N'════════════════════════════════════════════════';

-- List all auth procedures
SELECT
    SCHEMA_NAME(o.schema_id) + N'.' + o.name   AS ProcedureName,
    o.create_date,
    o.modify_date
FROM
    sys.objects o
WHERE
    o.type = 'P'
    AND SCHEMA_NAME(o.schema_id) = N'auth'
ORDER BY
    o.name;

-- ── TEST: Register a sample cashier ──────────────────────────
PRINT N'';
PRINT N'▸ TEST 1: Register new user';

DECLARE
    @outUserId     INT,
    @outCode       INT,
    @outMsg        NVARCHAR(500);

EXEC auth.usp_Register
    @FullName     = N'ريما العلي',
    @Username     = N'reema',
    @Email        = N'reema@reema-library.sy',
    @PhoneNumber  = N'+963 93 111 2233',
    @PasswordHash = N'$2a$12$placeholder_hash_for_test_only_xxxxxxxxxxxxxxxxxxxxx',
    @PasswordSalt = NULL,
    @RoleId       = 3,   -- Cashier
    @UserId       = @outUserId  OUTPUT,
    @ResultCode   = @outCode    OUTPUT,
    @Message      = @outMsg     OUTPUT;

SELECT
    @outCode    AS ResultCode,
    @outUserId  AS NewUserId,
    @outMsg     AS Message;

-- ── TEST: Login lookup ───────────────────────────────────────
PRINT N'';
PRINT N'▸ TEST 2: Login lookup (returns hash for backend to verify)';

DECLARE
    @loginCode  INT,
    @loginMsg   NVARCHAR(500);

EXEC auth.usp_Login
    @UsernameOrEmail = N'admin',
    @ResultCode      = @loginCode   OUTPUT,
    @Message         = @loginMsg    OUTPUT;

SELECT @loginCode AS ResultCode, @loginMsg AS Message;

-- ── TEST: Duplicate username ─────────────────────────────────
PRINT N'';
PRINT N'▸ TEST 3: Duplicate username guard';

EXEC auth.usp_Register
    @FullName     = N'مستخدم مكرر',
    @Username     = N'admin',
    @Email        = N'other@reema.sy',
    @PasswordHash = N'$2a$12$dummy_hash_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    @RoleId       = 3,
    @UserId       = @outUserId  OUTPUT,
    @ResultCode   = @outCode    OUTPUT,
    @Message      = @outMsg     OUTPUT;

SELECT @outCode AS ResultCode, @outUserId AS UserId, @outMsg AS Message;

-- Show final user list
PRINT N'';
PRINT N'▸ Final users table:';
SELECT
    UserId,
    FullName,
    Username,
    Email,
    RoleId,
    IsActive,
    CreatedAt
FROM auth.Users
ORDER BY UserId;

PRINT N'';
PRINT N'✅  Module 02 (Login & Register) completed.';
GO
