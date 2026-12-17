import { useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import EmployeeDetails from './pages/EmployeeDetails'
import EmployeeList from './pages/EmployeeList'
import EmployeeSearch from './pages/EmployeeSearch'
import EditEmployee from './pages/EditEmployee'
import AddEmployee from './pages/AddEmployee'
import Login from './pages/Login'
import Loading from './components/Loading'
import { createEmployee, listEmployees, logoutUser, removeEmployee, updateEmployee } from './services/api'

export default function App() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [apiError, setApiError] = useState('')

  const [authSession, setAuthSession] = useState(() => {
    try {
      localStorage.removeItem('fireRescueAuth')
      const saved = sessionStorage.getItem('fireRescueAuth')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (!authSession && pathname !== '/login') {
      navigate('/login', { replace: true })
    } else if (authSession && pathname === '/login') {
      navigate('/', { replace: true })
    }
  }, [authSession, pathname, navigate])

  const fetchRecords = () => {
    setLoading(true)
    setLoadError('')
    listEmployees()
      .then(setRecords)
      .catch((error) => setLoadError(error.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (authSession && pathname !== '/login') {
      fetchRecords()
    }
  }, [pathname, authSession])

  const handleLogout = async () => {
    try {
      if (authSession?.loginId) {
        await logoutUser(authSession.loginId)
      }
    } catch (error) {
      console.error('Error recording logout in database:', error)
    } finally {
      sessionStorage.removeItem('fireRescueAuth')
      localStorage.removeItem('fireRescueAuth')
      setAuthSession(null)
      navigate('/login')
    }
  }

  const saveEmployee = async (originalEpf, employee) => {
    try {
      const updated = await updateEmployee(originalEpf, employee)
      setRecords((current) => current.map((item) => item.epf === originalEpf ? { ...item, ...updated } : item))
      setApiError('')
      return updated
    } catch (error) {
      setApiError(error.message)
      throw error
    }
  }

  const addEmployee = async (employee) => {
    try {
      const created = await createEmployee(employee)
      setRecords((current) => [...current, created])
      setApiError('')
      return created
    } catch (error) {
      setApiError(error.message)
      throw error
    }
  }

  const deleteEmployee = async (epf) => {
    try {
      await removeEmployee(epf)
      setRecords((current) => current.filter((employee) => employee.epf !== epf))
      setApiError('')
    } catch (error) {
      setApiError(error.message)
    }
  }

  if (!authSession || pathname === '/login') {
    return <Login onLoginSuccess={(session) => setAuthSession(session)} />
  }

  return (
    <MainLayout authSession={authSession} onLogout={handleLogout}>
      {apiError && (
        <div role="alert" className="mb-5 rounded border border-[#f4c9c5] bg-[#fcebea] px-3 py-2 text-sm text-[#a83e35]">
          {apiError}
        </div>
      )}
      {loading && records.length === 0 ? (
        <Loading />
      ) : (
        <Routes>
          <Route path="/" element={<Dashboard records={records} />} />
          <Route path="/search" element={<EmployeeSearch records={records} />} />
          <Route path="/employees/new" element={<AddEmployee onSave={addEmployee} />} />
          <Route path="/employees" element={<EmployeeList records={records} onDelete={deleteEmployee} />} />
          <Route path="/employees/:epf/edit" element={<EditEmployee records={records} onSave={saveEmployee} />} />
          <Route path="/employees/:epf" element={<EmployeeDetails onDelete={deleteEmployee} />} />
        </Routes>
      )}
    </MainLayout>
  )
}
