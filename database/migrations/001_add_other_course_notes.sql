USE FireRescueDB;
GO

IF OBJECT_ID(N'dbo.EmployeeOtherCourseNotes', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.EmployeeOtherCourseNotes
    (
        EmployeeId bigint NOT NULL CONSTRAINT PK_EmployeeOtherCourseNotes PRIMARY KEY,
        CourseDetails nvarchar(1000) NOT NULL,
        CONSTRAINT FK_EmployeeOtherCourseNotes_Employees FOREIGN KEY (EmployeeId)
            REFERENCES dbo.Employees (EmployeeId) ON DELETE CASCADE
    );
END;
GO
