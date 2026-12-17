import 'dotenv/config'
import app from './app.js'
import { getPool } from './config/database.js'

const port = Number(process.env.PORT || 5000)
const host = process.env.HOST || '127.0.0.1'

app.listen(port, host, () => {
  console.log(`Fire & Rescue API listening on http://${host}:${port}`)
  getPool()
    .then(() => console.log('Successfully connected to SQL Server database.'))
    .catch((error) => {
      console.warn('⚠️ SQL Server connection warning:', error.message)
      console.warn('The API server is running on port ' + port + ', but database operations will wait until SQL Server is started.')
    })
})
