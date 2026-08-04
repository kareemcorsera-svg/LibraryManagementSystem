SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

-- ============================================================
--  TABLE: PasswordResetTokens
-- ============================================================
IF OBJECT_ID(N'auth.PasswordResetTokens','U') IS NOT NULL DROP TABLE auth.PasswordResetTokens;
GO

CREATE TABLE auth.PasswordResetTokens
(
    TokenId      BIGINT          NOT NULL IDENTITY(1,1),
    UserId       INT             NOT NULL,
    TokenHash    CHAR(64)        NOT NULL,  -- SHA256 hash
    ExpiresAt    DATETIME2(0)    NOT NULL,
    IsUsed       BIT             NOT NULL DEFAULT 0,
    UsedAt       DATETIME2(0)    NULL,
    CreatedAt    DATETIME2(0)    NOT NULL DEFAULT SYSUTCDATETIME(),

    CONSTRAINT PK_PasswordResetTokens PRIMARY KEY CLUSTERED (TokenId),
    CONSTRAINT FK_PRT_User            FOREIGN KEY (UserId) REFERENCES auth.Users (UserId),
    CONSTRAINT UQ_PRT_TokenHash       UNIQUE (TokenHash)
);
GO

CREATE NONCLUSTERED INDEX IX_PRT_UserId    ON auth.PasswordResetTokens (UserId);
CREATE NONCLUSTERED INDEX IX_PRT_ExpiresAt ON auth.PasswordResetTokens (ExpiresAt DESC);
GO

-- ============================================================
--  SP: usp_CreateResetToken
-- ============================================================
IF OBJECT_ID(N'auth.usp_CreateResetToken','P') IS NOT NULL DROP PROCEDURE auth.usp_CreateResetToken;
GO
CREATE PROCEDURE auth.usp_CreateResetToken
(
    @Email        NVARCHAR(254),
    @TokenHash    CHAR(64),
    @ExpiresAt    DATETIME2,
    @ResultCode   INT             OUTPUT,
    @Message      NVARCHAR(500)   OUTPUT,
    @UserId       INT             OUTPUT,
    @UserEmail    NVARCHAR(254)   OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N''; SET @UserId = 0;

    -- Find user by email
    SELECT @UserId = UserId, @UserEmail = Email
    FROM auth.Users
    WHERE Email = @Email AND IsDeleted = 0;

    IF @UserId = 0
    BEGIN
        SET @ResultCode = -1;
        SET @Message = N'البريد الإلكتروني غير مسجل.';
        RETURN;
    END

    -- Check if user is active
    IF NOT EXISTS (SELECT 1 FROM auth.Users WHERE UserId = @UserId AND IsActive = 1)
    BEGIN
        SET @ResultCode = -2;
        SET @Message = N'الحساب غير نشط.';
        RETURN;
    END

    -- Invalidate old unused tokens for this user
    UPDATE auth.PasswordResetTokens
    SET IsUsed = 1, UsedAt = SYSUTCDATETIME()
    WHERE UserId = @UserId AND IsUsed = 0;

    -- Create new token
    INSERT INTO auth.PasswordResetTokens (UserId, TokenHash, ExpiresAt)
    VALUES (@UserId, @TokenHash, @ExpiresAt);

    SET @Message = N'تم إنشاء رمز الاستعادة بنجاح.';
END;
GO

-- ============================================================
--  SP: usp_ValidateResetToken
-- ============================================================
IF OBJECT_ID(N'auth.usp_ValidateResetToken','P') IS NOT NULL DROP PROCEDURE auth.usp_ValidateResetToken;
GO
CREATE PROCEDURE auth.usp_ValidateResetToken
(
    @TokenHash    CHAR(64),
    @ResultCode   INT             OUTPUT,
    @Message      NVARCHAR(500)   OUTPUT,
    @UserId       INT             OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    SET @ResultCode = 0; SET @Message = N''; SET @UserId = 0;

    SELECT @UserId = UserId
    FROM auth.PasswordResetTokens
    WHERE TokenHash = @TokenHash
      AND IsUsed = 0
      AND ExpiresAt > SYSUTCDATETIME();

    IF @UserId = 0
    BEGIN
        SET @ResultCode = -1;
        SET @Message = N'الرمز غير صالح أو منتهي الصلاحية.';
        RETURN;
    END

    SET @Message = N'الرمز صالح.';
END;
GO

-- ============================================================
--  SP: usp_ResetPassword
-- ============================================================
IF OBJECT_ID(N'auth.usp_ResetPassword','P') IS NOT NULL DROP PROCEDURE auth.usp_ResetPassword;
GO
CREATE PROCEDURE auth.usp_ResetPassword
(
    @TokenHash       CHAR(64),
    @NewPasswordHash NVARCHAR(256),
    @ResultCode      INT             OUTPUT,
    @Message         NVARCHAR(500)   OUTPUT
)
AS BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    SET @ResultCode = 0; SET @Message = N'';

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @UserId INT, @TokenId BIGINT;

        -- Validate token
        SELECT @UserId = UserId, @TokenId = TokenId
        FROM auth.PasswordResetTokens
        WHERE TokenHash = @TokenHash
          AND IsUsed = 0
          AND ExpiresAt > SYSUTCDATETIME();

        IF @UserId IS NULL
        BEGIN
            SET @ResultCode = -1;
            SET @Message = N'الرمز غير صالح أو منتهي الصلاحية.';
            ROLLBACK;
            RETURN;
        END

        -- Update password
        UPDATE auth.Users
        SET PasswordHash = @NewPasswordHash,
            PasswordSalt = NULL,
            UpdatedAt    = SYSUTCDATETIME()
        WHERE UserId = @UserId;

        -- Mark token as used
        UPDATE auth.PasswordResetTokens
        SET IsUsed = 1, UsedAt = SYSUTCDATETIME()
        WHERE TokenId = @TokenId;

        -- Revoke all active sessions for security
        UPDATE auth.UserSessions
        SET IsRevoked = 1
        WHERE UserId = @UserId AND IsRevoked = 0;

        COMMIT TRANSACTION;
        SET @Message = N'تم تغيير كلمة المرور بنجاح. يرجى تسجيل الدخول.';
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SET @ResultCode = -99;
        SET @Message = ERROR_MESSAGE();
        THROW;
    END CATCH
END;
GO

PRINT 'SUCCESS: Password Reset module created.';
GO
