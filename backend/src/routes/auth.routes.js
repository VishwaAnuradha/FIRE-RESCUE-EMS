import { Router } from 'express'
import { getLoginHistory, login, logout } from '../controllers/auth.controller.js'

const router = Router()

const asyncHandler = (handler) => (request, response, next) => {
  Promise.resolve(handler(request, response, next)).catch(next)
}

router.post('/login', asyncHandler(login))
router.post('/logout', asyncHandler(logout))
router.get('/history', asyncHandler(getLoginHistory))

export default router
