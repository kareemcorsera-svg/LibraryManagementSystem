SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
GO
USE ReemaLibraryDB;
GO

UPDATE dbo.Categories SET NameAr = N'القرطاسية'                 WHERE CategoryId = 1;
UPDATE dbo.Categories SET NameAr = N'اللوازم المكتبية'          WHERE CategoryId = 2;
UPDATE dbo.Categories SET NameAr = N'الكتب'                     WHERE CategoryId = 3;
UPDATE dbo.Categories SET NameAr = N'المواد التعليمية'           WHERE CategoryId = 4;
UPDATE dbo.Categories SET NameAr = N'الهدايا'                   WHERE CategoryId = 5;
UPDATE dbo.Categories SET NameAr = N'الألعاب'                   WHERE CategoryId = 6;
UPDATE dbo.Categories SET NameAr = N'الديكور'                   WHERE CategoryId = 7;
UPDATE dbo.Categories SET NameAr = N'مستحضرات التجميل'          WHERE CategoryId = 8;
UPDATE dbo.Categories SET NameAr = N'العطور'                    WHERE CategoryId = 9;
UPDATE dbo.Categories SET NameAr = N'خدمات الطباعة'             WHERE CategoryId = 10;

SELECT CategoryId, NameAr, NameEn FROM dbo.Categories ORDER BY CategoryId;
GO
