import sql from 'mssql'

let poolPromise

export function getPool() {
  if (!poolPromise) {
    const config = {
      server: process.env.DB_SERVER,
      port: Number(process.env.DB_PORT || 1433),
      database: process.env.DB_NAME || 'FireRescueDB',
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true'
      },
      pool: { min: 0, max: 10, idleTimeoutMillis: 30000 },
      connectionTimeout: 2500,
      requestTimeout: 10000
    }

    if (!config.server || !config.user || !config.password) {
      throw new Error('Database settings are missing. Configure DB_SERVER, DB_USER, and DB_PASSWORD in backend/.env.')
    }

    poolPromise = new sql.ConnectionPool(config).connect().catch((error) => {
      poolPromise = undefined
      throw error
    })
  }

  return poolPromise
}

export { sql }
