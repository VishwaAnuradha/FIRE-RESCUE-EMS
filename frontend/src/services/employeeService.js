import { employees } from '../data/employees'

export const listEmployees = () => employees
export const findEmployeeByEpf = (epf) => employees.find((employee) => employee.epf.toLowerCase() === epf.trim().toLowerCase())
