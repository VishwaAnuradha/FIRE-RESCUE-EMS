/*
  Migration: 004_create_authorized_users.sql
  Database: Fire&Rescue

  Creates dbo.AuthorizedUsers table and seeds the only authorized login accounts
  using SHA-512 hashed passwords:
  - EPF: 9486 (Password: AASL150)
  - EPF: 2987 (Password: AASL160)
  - EPF: 5013 (Password: AASL170)
  - EPF: 9259 (Password: AASL180)

  Query in SSMS:
    SELECT UserId, EpfNumber, PasswordHash, CreatedAt FROM dbo.AuthorizedUsers;
*/

USE [Fire&Rescue];
GO

IF OBJECT_ID(N'dbo.AuthorizedUsers', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.AuthorizedUsers
    (
        UserId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_AuthorizedUsers PRIMARY KEY,
        EpfNumber nvarchar(30) NOT NULL CONSTRAINT UQ_AuthorizedUsers_Epf UNIQUE,
        PasswordHash char(128) NOT NULL,
        CreatedAt datetime2(0) NOT NULL CONSTRAINT DF_AuthorizedUsers_CreatedAt DEFAULT (GETDATE())
    );

    INSERT INTO dbo.AuthorizedUsers (EpfNumber, PasswordHash) VALUES
    (N'9486', 'bac266d927eee8a9a9c77d40b27d0fc151cc955f6458ce5b99a947190c30db8394970e67f41da8f61eb0644cecf1e3cef7112080a0c1546b77a57955b8b19ed5'),
    (N'2987', '49ad5cffc565eaf2e3c965a83c2b8ba2491394530ac6f18637aa38c1b703036877071b53618c4b0305b71eff88d4e8066d2ec1519b08434157c5c057e6615768'),
    (N'5013', '2fadb2de9ba2527075c9618de4435f2e3b3cc5ef97e380b198a7928d1b1c70b488537d8a6bb689b89130323b13e2edf8d9bbc631b707d5acc8f9cd08fffbca51'),
    (N'9259', '47b8a27901d831f0494e27f81cb2a015a9cd61b8751e7f67e91169545a14e3b664ac827b40f28e57968886c873025276d21b14fb5dd9321298ef3f8c04046b4a');

    PRINT 'dbo.AuthorizedUsers created and seeded successfully with SHA-512 hashes.';
END
ELSE
BEGIN
    PRINT 'dbo.AuthorizedUsers already exists.';
END;
GO
