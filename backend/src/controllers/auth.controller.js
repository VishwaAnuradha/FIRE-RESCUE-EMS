import crypto from 'crypto'
import { getPool, sql } from '../config/database.js'

let tableInitialized = false

// The only EPF numbers authorized to log in, mapped to their SHA-512 hashed passwords
export const AUTHORIZED_ACCOUNTS = {
  // EPF: 9486 | Password: AASL150
  '9486': {
    passwordHash: 'bac266d927eee8a9a9c77d40b27d0fc151cc955f6458ce5b99a947190c30db8394970e67f41da8f61eb0644cecf1e3cef7112080a0c1546b77a57955b8b19ed5'
  },
  // EPF: 2987 | Password: AASL160
  '2987': {
    passwordHash: '49ad5cffc565eaf2e3c965a83c2b8ba2491394530ac6f18637aa38c1b703036877071b53618c4b0305b71eff88d4e8066d2ec1519b08434157c5c057e6615768'
  },
  // EPF: 5013 | Password: AASL170
  '5013': {
    passwordHash: '2fadb2de9ba2527075c9618de4435f2e3b3cc5ef97e380b198a7928d1b1c70b488537d8a6bb689b89130323b13e2edf8d9bbc631b707d5acc8f9cd08fffbca51'
  },
  // EPF: 9259 | Password: AASL180
  '9259': {
    passwordHash: '47b8a27901d831f0494e27f81cb2a015a9cd61b8751e7f67e91169545a14e3b664ac827b40f28e57968886c873025276d21b14fb5dd9321298ef3f8c04046b4a'
  }
}

export async function ensureUserLoginsTable(pool) {
  if (tableInitialized) return
  await pool.request().batch(`
    IF OBJECT_ID(N'dbo.UserLogins', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.UserLogins
        (
            LoginId bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_UserLogins PRIMARY KEY,
            EpfNumber nvarchar(30) NOT NULL,
            Password nvarchar(128) NOT NULL,
            LoginTime datetime2(0) NOT NULL CONSTRAINT DF_UserLogins_LoginTime DEFAULT (GETDATE()),
            LogoutTime datetime2(0) NULL
        );

        CREATE INDEX IX_UserLogins_EpfNumber ON dbo.UserLogins (EpfNumber);
        CREATE INDEX IX_UserLogins_LoginTime ON dbo.UserLogins (LoginTime DESC);
    END;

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
    END;
  `)
  tableInitialized = true
}

export function hashPassword(password) {
  return crypto.createHash('sha512').update(password).digest('hex')
}

export async function login(request, response) {
  const { epfNumber, password } = request.body || {}

  const cleanedEpf = (typeof epfNumber === 'string') ? epfNumber.trim() : ''

  if (!cleanedEpf) {
    return response.status(400).json({ error: 'EPF number is required to login to the system.' })
  }

  if (typeof password !== 'string' || !password.trim()) {
    return response.status(400).json({ error: 'Password is required to login to the system.' })
  }

  // Check if the EPF number is in the authorized accounts list
  const account = AUTHORIZED_ACCOUNTS[cleanedEpf]
  if (!account) {
    return response.status(401).json({ error: 'Access denied. Unauthorized EPF number.' })
  }

  // Verify the password with SHA-512
  const inputHash = hashPassword(password)
  const isMatch = crypto.timingSafeEqual(
    Buffer.from(inputHash, 'hex'),
    Buffer.from(account.passwordHash, 'hex')
  )

  if (!isMatch) {
    return response.status(401).json({ error: 'Incorrect password. Access denied.' })
  }

  let loginRecord = null
  let fullName = null

  try {
    const pool = await getPool()
    await ensureUserLoginsTable(pool)

    const insertResult = await pool.request()
      .input('EpfNumber', sql.NVarChar(30), cleanedEpf)
      .input('Password', sql.NVarChar(128), inputHash)
      .query(`
        INSERT INTO dbo.UserLogins (EpfNumber, Password, LoginTime)
        OUTPUT INSERTED.LoginId, INSERTED.EpfNumber, INSERTED.Password, INSERTED.LoginTime
        VALUES (@EpfNumber, @Password, GETDATE());
      `)

    if (insertResult?.recordset?.length > 0) {
      loginRecord = insertResult.recordset[0]
    }

    const empResult = await pool.request()
      .input('Epf', sql.NVarChar(30), cleanedEpf)
      .query('SELECT FullName FROM dbo.Employees WHERE EpfNumber = @Epf')
    if (empResult?.recordset?.length > 0) {
      fullName = empResult.recordset[0].FullName
    }
  } catch (error) {
    console.warn('⚠️ SQL Server logging/lookup notice:', error.message)
  }

  response.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    session: {
      loginId: loginRecord?.LoginId || Date.now(),
      epfNumber: cleanedEpf,
      loginTime: loginRecord?.LoginTime || new Date().toISOString(),
      fullName
    }
  })
}

export async function logout(request, response) {
  const { loginId } = request.body || {}

  if (!loginId) {
    return response.status(200).json({ success: true, message: 'Logged out without session ID.' })
  }

  try {
    const pool = await getPool()
    await ensureUserLoginsTable(pool)

    await pool.request()
      .input('LoginId', sql.BigInt, loginId)
      .query(`
        UPDATE dbo.UserLogins
        SET LogoutTime = GETDATE()
        WHERE LoginId = @LoginId AND LogoutTime IS NULL;
      `)
  } catch (error) {
    console.warn('⚠️ SQL Server logout update notice:', error.message)
  }

  response.status(200).json({
    success: true,
    message: 'Logged out successfully.'
  })
}

export async function getLoginHistory(_request, response) {
  const pool = await getPool()
  await ensureUserLoginsTable(pool)

  const result = await pool.request().query(`
    SELECT TOP 100 LoginId, EpfNumber, Password, LoginTime, LogoutTime
    FROM dbo.UserLogins
    ORDER BY LoginTime DESC;
  `)

  response.json(result.recordset)
}
