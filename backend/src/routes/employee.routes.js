import { Router } from 'express'
import {
  createEmployee,
  deleteEmployee,
  getEmployee,
  listEmployees,
  updateEmployee
} from '../controllers/employee.controller.js'

const router = Router()

const asyncHandler = (handler) => (request, response, next) => {
  Promise.resolve(handler(request, response, next)).catch(next)
}

router.get('/', asyncHandler(listEmployees))
router.post('/', asyncHandler(createEmployee))
router.get('/:epf', asyncHandler(getEmployee))
router.put('/:epf', asyncHandler(updateEmployee))
router.delete('/:epf', asyncHandler(deleteEmployee))

export default router
