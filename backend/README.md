# Fire & Rescue API

This Express API stores employee records in the SQL Server database created by
`../database/FireRescueDB.sql`. The API binds to `127.0.0.1` by default and is
intended for local development; it does not implement user authentication and
must not be exposed to a network or the public internet as-is.

## Setup

1. In SSMS, connect to your SQL Server Database Engine and run
   `../database/FireRescueDB.sql` once.
   If the database was created from the earlier schema version, run
   `../database/migrations/001_add_other_course_notes.sql` instead.
2. Create a SQL Server login for the API and ensure SQL Server authentication is
   enabled. Do not use the `sa` account for the application.
3. Copy `.env.example` to `.env` and set the SQL Server host, database, login,
   and password. Keep `.env` private; it is excluded by `.gitignore`.
4. From this directory, run `npm install`, then `npm run dev`.
5. Check `http://127.0.0.1:5000/api/health`; it should report that the database
   is connected. Start the frontend with `npm run dev` from `../frontend`.

For a named SQL Server Express instance, set `DB_SERVER` to its instance name
and configure the connection port in SQL Server Configuration Manager. The
sample uses SQL Server authentication; integrated Windows authentication needs
an appropriately configured SQL Server driver and is not enabled by this API.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check API and database connectivity |
| GET | `/api/employees` | List employees; accepts `epf`, `name`, `designation`, `nic`, `rank`, `station`, and `status` filters |
| POST | `/api/employees` | Create an employee with related personnel records |
| GET | `/api/employees/:epf` | Read employee with family, emergency contact, promotion, vehicle, training, marks, and other-course details |
| PUT | `/api/employees/:epf` | Update an employee and replace its related form records atomically |
| DELETE | `/api/employees/:epf` | Delete an employee and cascade its related records |

The database must be initialized with the schema and lookup values before
employees can be created.
