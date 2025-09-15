USE [TEST1];
GO

-- 1. Create table
IF OBJECT_ID('dbo.applicant', 'U') IS NOT NULL DROP TABLE dbo.applicant;
CREATE TABLE dbo.applicant
(
    app_id INT IDENTITY(1,1) PRIMARY KEY,
    app_no VARCHAR(10) NOT NULL UNIQUE,
    app_date DATETIME NOT NULL,
    app_name VARCHAR(250) NOT NULL,
    app_position VARCHAR(250) NOT NULL,
    app_dob DATETIME NOT NULL,
    app_age INT NOT NULL,
    app_gender VARCHAR(15) NOT NULL,
    app_mobile VARCHAR(15) NULL,
    app_email VARCHAR(50) NULL,
    app_reason VARCHAR(250) NULL,
    app_noyears DECIMAL(10,2) NULL,
    app_currentemployer VARCHAR(250) NULL,
    app_np INT NULL
);
GO

-- 2. Save/Update stored procedure
IF OBJECT_ID('dbo.SP_APPLICANT_SAVE','P') IS NOT NULL
    DROP PROCEDURE dbo.SP_APPLICANT_SAVE;
GO

CREATE PROCEDURE dbo.SP_APPLICANT_SAVE
    @app_id INT = 0,
    @app_no VARCHAR(10),
    @app_date DATETIME,
    @app_name VARCHAR(250),
    @app_position VARCHAR(250),
    @app_dob DATETIME,
    @app_age INT,
    @app_gender VARCHAR(15),
    @app_mobile VARCHAR(15) = NULL,
    @app_email VARCHAR(50) = NULL,
    @app_reason VARCHAR(250) = NULL,
    @app_noyears DECIMAL(10,2) = NULL,
    @app_currentemployer VARCHAR(250) = NULL,
    @app_np INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @app_id IS NULL OR @app_id = 0
    BEGIN
        INSERT INTO dbo.applicant (
            app_no, app_date, app_name, app_position, app_dob, app_age, app_gender,
            app_mobile, app_email, app_reason, app_noyears, app_currentemployer, app_np
        ) VALUES (
            @app_no, @app_date, @app_name, @app_position, @app_dob, @app_age, @app_gender,
            @app_mobile, @app_email, @app_reason, @app_noyears, @app_currentemployer, @app_np
        );

        SELECT SCOPE_IDENTITY() AS app_id;
    END
    ELSE
    BEGIN
        UPDATE dbo.applicant
        SET
            app_no = @app_no,
            app_date = @app_date,
            app_name = @app_name,
            app_position = @app_position,
            app_dob = @app_dob,
            app_age = @app_age,
            app_gender = @app_gender,
            app_mobile = @app_mobile,
            app_email = @app_email,
            app_reason = @app_reason,
            app_noyears = @app_noyears,
            app_currentemployer = @app_currentemployer,
            app_np = @app_np
        WHERE app_id = @app_id;

        SELECT @app_id AS app_id;
    END
END
GO

-- 3. Delete stored procedure
IF OBJECT_ID('dbo.SP_APPLICANT_DELETE','P') IS NOT NULL
    DROP PROCEDURE dbo.SP_APPLICANT_DELETE;
GO

CREATE PROCEDURE dbo.SP_APPLICANT_DELETE
    @app_id INT
AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM dbo.applicant WHERE app_id = @app_id;
END
GO

-- 4. Fetch stored procedure (all or by id)
IF OBJECT_ID('dbo.SP_APPLICANT_FETCH','P') IS NOT NULL
    DROP PROCEDURE dbo.SP_APPLICANT_FETCH;
GO

CREATE PROCEDURE dbo.SP_APPLICANT_FETCH
    @app_id INT = 0
AS
BEGIN
    SET NOCOUNT ON;
    IF @app_id IS NULL OR @app_id = 0
        SELECT * FROM dbo.applicant ORDER BY app_id DESC;
    ELSE
        SELECT * FROM dbo.applicant WHERE app_id = @app_id;
END
GO
