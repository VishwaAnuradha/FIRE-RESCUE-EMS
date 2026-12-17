import cors from 'cors'
import express from 'express'
import authRoutes from './routes/auth.routes.js'
import employeeRoutes from './routes/employee.routes.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { getPool } from './config/database.js'

const app = express()

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }))
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', async (_request, response, next) => {
  try {
    const pool = await getPool()
    await pool.request().query('SELECT 1')
    response.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    next(error)
  }
})
app.use('/api/auth', authRoutes)
app.use('/api/employees', employeeRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

export default app
