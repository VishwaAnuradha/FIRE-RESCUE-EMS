/*
  Migration: 003_add_stf_rank.sql
  Database: Fire&Rescue

  Adds 'STF' rank over 'FRT' to dbo.Ranks
*/

USE [Fire&Rescue];
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Ranks WHERE RankCode = N'STF')
BEGIN
    INSERT INTO dbo.Ranks (RankCode) VALUES (N'STF');
    PRINT 'Rank STF added successfully.';
END
ELSE
BEGIN
    PRINT 'Rank STF already exists.';
END;
GO
