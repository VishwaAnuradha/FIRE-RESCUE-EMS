/*
  Migration: 002_create_user_logins.sql
  Database: Fire&Rescue

  Creates dbo.UserLogins table to track:
  - EpfNumber: Optional EPF number entered at login
  - Password: SHA-512 hashed password (128 hex characters)
  - LoginTime: Timestamp when login occurred
  - LogoutTime: Timestamp when user logged out

  Query in SSMS:
    SELECT LoginId, EpfNumber, Password, LoginTime, LogoutTime 
    FROM dbo.UserLogins 
    ORDER BY LoginTime DESC;
*/

IF OBJECT_ID(N'dbo.UserLogins', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.UserLogins
    (
        LoginId bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_UserLogins PRIMARY KEY,
        EpfNumber nvarchar(30) NULL,
        Password nvarchar(128) NOT NULL,
        LoginTime datetime2(0) NOT NULL CONSTRAINT DF_UserLogins_LoginTime DEFAULT (GETDATE()),
        LogoutTime datetime2(0) NULL
    );

    CREATE INDEX IX_UserLogins_EpfNumber ON dbo.UserLogins (EpfNumber);
    CREATE INDEX IX_UserLogins_LoginTime ON dbo.UserLogins (LoginTime DESC);
END;
GO
