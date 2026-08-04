SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO

USE ReemaLibraryDB;
GO

-- Check current value
SELECT UserId, FullName, 
       CONVERT(VARBINARY(MAX), FullName) AS HexValue,
       LEN(FullName) AS Length
FROM auth.Users
WHERE Email = N'karim@test.sy';
GO

-- Delete and re-insert with correct encoding
DELETE FROM auth.Users WHERE Email = N'karim@test.sy';
GO

-- Re-insert with correct Arabic text
SET IDENTITY_INSERT auth.Users ON;
GO

INSERT INTO auth.Users 
    (UserId, FullName, Username, Email, PhoneNumber, PasswordHash, PasswordSalt, ProfileImage, RoleId, IsActive, IsDeleted, CreatedAt, UpdatedAt)
VALUES
(
    3,
    N'كريم الاختبار',
    N'karimtest',
    N'karim@test.sy',
    N'+963 93 123 4567',
    N'$2a$12$KrTpOcDlagHXH3XFp7cvkerrDLoznDtpZAvJbhwB0RUmh9WWJ8DMu',
    NULL,
    NULL,
    2,
    1,
    0,
    '2026-07-25',
    SYSUTCDATETIME()
);
GO

SET IDENTITY_INSERT auth.Users OFF;
GO

-- Verify
SELECT UserId, FullName, Username, Email, PhoneNumber
FROM auth.Users
WHERE Email = N'karim@test.sy';
GO

PRINT N'تم إصلاح encoding للمستخدم كريم!';
GO
