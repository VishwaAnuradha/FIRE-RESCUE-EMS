/*
  Fire & Rescue employee database
  Run this once in SQL Server Management Studio (SSMS) against a new database.
  The script creates the database and normalized employee-related tables.
*/

IF DB_ID(N'FireRescueDB') IS NULL
BEGIN
    CREATE DATABASE FireRescueDB;
END;
GO

USE FireRescueDB;
GO

CREATE TABLE dbo.Departments
(
    DepartmentId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Departments PRIMARY KEY,
    DepartmentName nvarchar(100) NOT NULL CONSTRAINT UQ_Departments_DepartmentName UNIQUE
);
GO

CREATE TABLE dbo.Stations
(
    StationId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Stations PRIMARY KEY,
    DepartmentId int NOT NULL,
    StationName nvarchar(100) NOT NULL,
    CONSTRAINT FK_Stations_Departments FOREIGN KEY (DepartmentId)
        REFERENCES dbo.Departments (DepartmentId),
    CONSTRAINT UQ_Stations_Department_Station UNIQUE (DepartmentId, StationName)
);
GO

CREATE TABLE dbo.Ranks
(
    RankId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Ranks PRIMARY KEY,
    RankCode nvarchar(20) NOT NULL CONSTRAINT UQ_Ranks_RankCode UNIQUE
);
GO

CREATE TABLE dbo.Employees
(
    EmployeeId bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Employees PRIMARY KEY,
    EpfNumber nvarchar(30) NOT NULL,
    NameWithInitial nvarchar(150) NOT NULL,
    FullName nvarchar(200) NOT NULL,
    Designation nvarchar(100) NOT NULL,
    DepartmentId int NOT NULL,
    StationId int NULL,
    DateOfBirth date NOT NULL,
    HomeAddress nvarchar(500) NOT NULL,
    BloodGroup varchar(3) NULL,
    LandlineNumber nvarchar(30) NULL,
    MobileNumber nvarchar(30) NOT NULL,
    NicNumber nvarchar(20) NOT NULL,
    BiaPassNumber nvarchar(50) NULL,
    CiarPassNumber nvarchar(50) NULL,
    MriaPassNumber nvarchar(50) NULL,
    DrivingLicenceNumber nvarchar(50) NULL,
    AirsideDrivingPermitNumber nvarchar(50) NULL,
    MedicalNumber nvarchar(50) NULL,
    BusPassNumber nvarchar(50) NULL,
    BusNumber nvarchar(30) NULL,
    TravelFrom nvarchar(150) NULL,
    RankId int NOT NULL,
    DateOfAppointment date NOT NULL,
    DateOfRetirement date NULL,
    EmploymentStatus varchar(10) NOT NULL
        CONSTRAINT DF_Employees_EmploymentStatus DEFAULT ('Active'),
    CreatedAt datetime2(0) NOT NULL
        CONSTRAINT DF_Employees_CreatedAt DEFAULT (SYSUTCDATETIME()),
    RowVersion rowversion NOT NULL,
    CONSTRAINT UQ_Employees_EpfNumber UNIQUE (EpfNumber),
    CONSTRAINT UQ_Employees_NicNumber UNIQUE (NicNumber),
    CONSTRAINT FK_Employees_Departments FOREIGN KEY (DepartmentId)
        REFERENCES dbo.Departments (DepartmentId),
    CONSTRAINT FK_Employees_Stations FOREIGN KEY (StationId)
        REFERENCES dbo.Stations (StationId),
    CONSTRAINT FK_Employees_Ranks FOREIGN KEY (RankId)
        REFERENCES dbo.Ranks (RankId),
    CONSTRAINT CK_Employees_BloodGroup CHECK
        (BloodGroup IS NULL OR BloodGroup IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    CONSTRAINT CK_Employees_EmploymentStatus CHECK
        (EmploymentStatus IN ('Active', 'Inactive')),
    CONSTRAINT CK_Employees_RetirementAfterAppointment CHECK
        (DateOfRetirement IS NULL OR DateOfRetirement > DateOfAppointment)
);
GO

CREATE INDEX IX_Employees_Name ON dbo.Employees (FullName);
CREATE INDEX IX_Employees_Designation ON dbo.Employees (Designation);
CREATE INDEX IX_Employees_Status ON dbo.Employees (EmploymentStatus);
CREATE INDEX IX_Employees_StationId ON dbo.Employees (StationId);
GO

CREATE TABLE dbo.FamilyMembers
(
    FamilyMemberId bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_FamilyMembers PRIMARY KEY,
    EmployeeId bigint NOT NULL,
    Relationship nvarchar(50) NULL,
    FullName nvarchar(200) NULL,
    DateOfBirth date NULL,
    Occupation nvarchar(100) NULL,
    IsDependent bit NULL,
    SharesEmployeeAddress bit NULL,
    PhoneNumber nvarchar(30) NULL,
    CONSTRAINT FK_FamilyMembers_Employees FOREIGN KEY (EmployeeId)
        REFERENCES dbo.Employees (EmployeeId) ON DELETE CASCADE
);
GO

CREATE INDEX IX_FamilyMembers_EmployeeId ON dbo.FamilyMembers (EmployeeId);
GO

CREATE TABLE dbo.EmergencyContacts
(
    EmergencyContactId bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_EmergencyContacts PRIMARY KEY,
    EmployeeId bigint NOT NULL,
    FullName nvarchar(200) NOT NULL,
    Relationship nvarchar(50) NOT NULL,
    PhoneNumber nvarchar(30) NOT NULL,
    AlternatePhoneNumber nvarchar(30) NULL,
    ContactAddress nvarchar(500) NULL,
    CONSTRAINT FK_EmergencyContacts_Employees FOREIGN KEY (EmployeeId)
        REFERENCES dbo.Employees (EmployeeId) ON DELETE CASCADE
);
GO

CREATE INDEX IX_EmergencyContacts_EmployeeId ON dbo.EmergencyContacts (EmployeeId);
GO

CREATE TABLE dbo.PromotionTypes
(
    PromotionTypeId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_PromotionTypes PRIMARY KEY,
    PromotionCode nvarchar(30) NOT NULL CONSTRAINT UQ_PromotionTypes_Code UNIQUE,
    PromotionName nvarchar(100) NOT NULL
);
GO

CREATE TABLE dbo.EmployeePromotions
(
    EmployeeId bigint NOT NULL,
    PromotionTypeId int NOT NULL,
    ExamDate date NULL,
    InterviewDate date NULL,
    PromotionDate date NULL,
    CONSTRAINT PK_EmployeePromotions PRIMARY KEY (EmployeeId, PromotionTypeId),
    CONSTRAINT FK_EmployeePromotions_Employees FOREIGN KEY (EmployeeId)
        REFERENCES dbo.Employees (EmployeeId) ON DELETE CASCADE,
    CONSTRAINT FK_EmployeePromotions_PromotionTypes FOREIGN KEY (PromotionTypeId)
        REFERENCES dbo.PromotionTypes (PromotionTypeId)
);
GO

CREATE TABLE dbo.VehicleTypes
(
    VehicleTypeId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_VehicleTypes PRIMARY KEY,
    VehicleCode nvarchar(30) NOT NULL CONSTRAINT UQ_VehicleTypes_Code UNIQUE,
    VehicleName nvarchar(50) NOT NULL
);
GO

CREATE TABLE dbo.EmployeeVehicleAccess
(
    EmployeeId bigint NOT NULL,
    VehicleTypeId int NOT NULL,
    HasAccess bit NOT NULL CONSTRAINT DF_EmployeeVehicleAccess_HasAccess DEFAULT (0),
    CONSTRAINT PK_EmployeeVehicleAccess PRIMARY KEY (EmployeeId, VehicleTypeId),
    CONSTRAINT FK_EmployeeVehicleAccess_Employees FOREIGN KEY (EmployeeId)
        REFERENCES dbo.Employees (EmployeeId) ON DELETE CASCADE,
    CONSTRAINT FK_EmployeeVehicleAccess_VehicleTypes FOREIGN KEY (VehicleTypeId)
        REFERENCES dbo.VehicleTypes (VehicleTypeId)
);
GO

CREATE TABLE dbo.Courses
(
    CourseId int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Courses PRIMARY KEY,
    CourseCode nvarchar(50) NOT NULL CONSTRAINT UQ_Courses_CourseCode UNIQUE,
    CourseName nvarchar(150) NOT NULL
);
GO

CREATE TABLE dbo.EmployeeTraining
(
    EmployeeId bigint NOT NULL,
    CourseId int NOT NULL,
    TrainingCategory varchar(10) NOT NULL,
    CompletedOn date NULL,
    CONSTRAINT PK_EmployeeTraining PRIMARY KEY (EmployeeId, CourseId),
    CONSTRAINT FK_EmployeeTraining_Employees FOREIGN KEY (EmployeeId)
        REFERENCES dbo.Employees (EmployeeId) ON DELETE CASCADE,
    CONSTRAINT FK_EmployeeTraining_Courses FOREIGN KEY (CourseId)
        REFERENCES dbo.Courses (CourseId),
    CONSTRAINT CK_EmployeeTraining_Category CHECK
        (TrainingCategory IN ('Local', 'Overseas'))
);
GO

CREATE TABLE dbo.EmployeeCourseMarks
(
    EmployeeId bigint NOT NULL,
    CourseId int NOT NULL,
    Mark tinyint NOT NULL,
    CONSTRAINT PK_EmployeeCourseMarks PRIMARY KEY (EmployeeId, CourseId),
    CONSTRAINT FK_EmployeeCourseMarks_Employees FOREIGN KEY (EmployeeId)
        REFERENCES dbo.Employees (EmployeeId) ON DELETE CASCADE,
    CONSTRAINT FK_EmployeeCourseMarks_Courses FOREIGN KEY (CourseId)
        REFERENCES dbo.Courses (CourseId),
    CONSTRAINT CK_EmployeeCourseMarks_Mark CHECK (Mark BETWEEN 0 AND 100)
);
GO

CREATE TABLE dbo.EmployeeOtherCourseNotes
(
    EmployeeId bigint NOT NULL CONSTRAINT PK_EmployeeOtherCourseNotes PRIMARY KEY,
    CourseDetails nvarchar(1000) NOT NULL,
    CONSTRAINT FK_EmployeeOtherCourseNotes_Employees FOREIGN KEY (EmployeeId)
        REFERENCES dbo.Employees (EmployeeId) ON DELETE CASCADE
);
GO

CREATE TABLE dbo.UserLogins
(
    LoginId bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_UserLogins PRIMARY KEY,
    EpfNumber nvarchar(30) NULL,
    Password nvarchar(128) NOT NULL,
    LoginTime datetime2(0) NOT NULL CONSTRAINT DF_UserLogins_LoginTime DEFAULT (GETDATE()),
    LogoutTime datetime2(0) NULL
);
GO

CREATE INDEX IX_UserLogins_EpfNumber ON dbo.UserLogins (EpfNumber);
CREATE INDEX IX_UserLogins_LoginTime ON dbo.UserLogins (LoginTime DESC);
GO

INSERT INTO dbo.Departments (DepartmentName)
SELECT N'Fire & Rescue'
WHERE NOT EXISTS
(
    SELECT 1 FROM dbo.Departments WHERE DepartmentName = N'Fire & Rescue'
);
GO

INSERT INTO dbo.Stations (DepartmentId, StationName)
SELECT d.DepartmentId, s.StationName
FROM dbo.Departments AS d
CROSS JOIN
(
    VALUES (N'Main Fire Station'), (N'Terminal 1 Station'), (N'Terminal 2 Station')
) AS s(StationName)
WHERE d.DepartmentName = N'Fire & Rescue'
  AND NOT EXISTS
  (
      SELECT 1
      FROM dbo.Stations AS existing
      WHERE existing.DepartmentId = d.DepartmentId
        AND existing.StationName = s.StationName
  );
GO

INSERT INTO dbo.Ranks (RankCode)
SELECT r.RankCode
FROM (VALUES (N'STF'), (N'FRT'), (N'TFF'), (N'GR 1'), (N'GR 2'), (N'FSL'),
             (N'AFO'), (N'SAFO'), (N'CFO'), (N'DHOD'), (N'HOD')) AS r(RankCode)
WHERE NOT EXISTS
(
    SELECT 1 FROM dbo.Ranks AS existing WHERE existing.RankCode = r.RankCode
);
GO

INSERT INTO dbo.PromotionTypes (PromotionCode, PromotionName)
SELECT p.PromotionCode, p.PromotionName
FROM
(
    VALUES (N'ffToGr1', N'FF to GR 1'),
           (N'gr1ToFsl', N'GR 1 to FSL'),
           (N'fslToAfo', N'FSL to AFO'),
           (N'afoToSafo', N'AFO to SAFO'),
           (N'safoToCfo', N'SAFO to CFO')
) AS p(PromotionCode, PromotionName)
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.PromotionTypes AS existing
    WHERE existing.PromotionCode = p.PromotionCode
);
GO

INSERT INTO dbo.VehicleTypes (VehicleCode, VehicleName)
SELECT v.VehicleCode, v.VehicleName
FROM
(
    VALUES (N'hv', N'H.V'), (N'lv', N'L.V'), (N'ambulance', N'Ambulance'),
           (N'crash11', N'Crash 11'), (N'crash12', N'Crash 12'),
           (N'crash14', N'Crash 14'), (N'crash15', N'Crash 15'),
           (N'crash16', N'Crash 16'), (N'crash17', N'Crash 17'),
           (N'crash18', N'Crash 18'), (N'crash19', N'Crash 19'),
           (N'crash20', N'Crash 20'), (N'crash21', N'Crash 21'),
           (N'crash52', N'Crash 52'), (N'crash53', N'Crash 53'),
           (N'equipment', N'Equipment')
) AS v(VehicleCode, VehicleName)
WHERE NOT EXISTS
(
    SELECT 1 FROM dbo.VehicleTypes AS existing WHERE existing.VehicleCode = v.VehicleCode
);
GO

INSERT INTO dbo.Courses (CourseCode, CourseName)
SELECT c.CourseCode, c.CourseName
FROM
(
    VALUES (N'itc', N'ITC'),
           (N'pti', N'PTI'),
           (N'di', N'DI'),
           (N'coxWain', N'Cox Wain'),
           (N'trainingTechniqueCourse', N'Training Technique Course'),
           (N'trainingCourseDevelopment', N'Training Course Development'),
           (N'advanceFf', N'Advance FF'),
           (N'trainingMethodologyWorkshop', N'Training Methodology Workshop'),
           (N'juniorFireOfficer', N'Junior Fire Officer'),
           (N'seniorFireOfficer', N'Senior Fire Officer'),
           (N'firePreventionCourse', N'Fire Prevention Course'),
           (N'jaica', N'JAICA'),
           (N'factoryAcceptanceTestRiv', N'Factory Acceptance Test RIV'),
           (N'fireInvestigation', N'Fire Investigation'),
           (N'dangerousGoodsInspector', N'Dangerous Goods Inspector'),
           (N'fireSafetyManagement', N'Fire Safety Management'),
           (N'fireFlammabilityAndExpulsion', N'Fire Flammability and Expulsion'),
           (N'emergencyManagement', N'Emergency Management'),
           (N'fighterAcAndHelicopterFf', N'Fighter AC and Helicopter FF'),
           (N'juniorOfficerForeignCourse', N'Junior Officer Foreign Course'),
           (N'seniorOfficerForeignCourse', N'Senior Officer Foreign Course')
) AS c(CourseCode, CourseName)
WHERE NOT EXISTS
(
    SELECT 1 FROM dbo.Courses AS existing WHERE existing.CourseCode = c.CourseCode
);
GO

/*
  Example directory filter query.
  Pass NULL for any filter that should be ignored.

DECLARE @EpfNumber nvarchar(30) = NULL;
DECLARE @Name nvarchar(200) = NULL;
DECLARE @Designation nvarchar(100) = NULL;
DECLARE @NicNumber nvarchar(20) = NULL;
DECLARE @RankCode nvarchar(20) = NULL;
DECLARE @EmploymentStatus varchar(10) = NULL; -- Active or Inactive
DECLARE @StationId int = NULL;

SELECT e.EmployeeId, e.EpfNumber, e.FullName, e.Designation, e.NicNumber,
       r.RankCode, e.EmploymentStatus, s.StationName
FROM dbo.Employees AS e
JOIN dbo.Ranks AS r ON r.RankId = e.RankId
LEFT JOIN dbo.Stations AS s ON s.StationId = e.StationId
WHERE (@EpfNumber IS NULL OR e.EpfNumber LIKE N'%' + @EpfNumber + N'%')
  AND (@Name IS NULL OR e.FullName LIKE N'%' + @Name + N'%')
  AND (@Designation IS NULL OR e.Designation LIKE N'%' + @Designation + N'%')
  AND (@NicNumber IS NULL OR e.NicNumber LIKE N'%' + @NicNumber + N'%')
  AND (@RankCode IS NULL OR r.RankCode = @RankCode)
  AND (@EmploymentStatus IS NULL OR e.EmploymentStatus = @EmploymentStatus)
  AND (@StationId IS NULL OR e.StationId = @StationId)
ORDER BY e.FullName;
*/
