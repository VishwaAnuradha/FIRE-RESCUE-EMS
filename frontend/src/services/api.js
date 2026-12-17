import { employees as defaultEmployees } from '../data/employees'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api'
const LOCAL_STORAGE_KEY = 'fireRescueEmployees'

// Pre-computed SHA-512 hashes for authorized EPF numbers
const AUTHORIZED_ACCOUNTS = {
  '9486': 'bac266d927eee8a9a9c77d40b27d0fc151cc955f6458ce5b99a947190c30db8394970e67f41da8f61eb0644cecf1e3cef7112080a0c1546b77a57955b8b19ed5',
  '2987': '49ad5cffc565eaf2e3c965a83c2b8ba2491394530ac6f18637aa38c1b703036877071b53618c4b0305b71eff88d4e8066d2ec1519b08434157c5c057e6615768',
  '5013': '2fadb2de9ba2527075c9618de4435f2e3b3cc5ef97e380b198a7928d1b1c70b488537d8a6bb689b89130323b13e2edf8d9bbc631b707d5acc8f9cd08fffbca51',
  '9259': '47b8a27901d831f0494e27f81cb2a015a9cd61b8751e7f67e91169545a14e3b664ac827b40f28e57968886c873025276d21b14fb5dd9321298ef3f8c04046b4a'
}

function getLocalEmployees() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultEmployees))
      return [...defaultEmployees]
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...defaultEmployees]
  } catch {
    return [...defaultEmployees]
  }
}

function saveLocalEmployees(list) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list))
  } catch (err) {
    console.warn('LocalStorage save warning:', err)
  }
}

async function verifyClientSha512(password) {
  const buf = await crypto.subtle.digest('SHA-512', new TextEncoder().encode(password))
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function request(path, options = {}) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 3500)

  let response
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers
      }
    })
    clearTimeout(timeoutId)
  } catch {
    clearTimeout(timeoutId)
    const error = new Error('Backend server is currently offline.')
    error.isConnectionError = true
    throw error
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}.`
    let isDbOffline = false
    try {
      const body = await response.json()
      if (body.error) {
        message = body.error
        if (response.status === 503 || body.error.toLowerCase().includes('sql') || body.error.toLowerCase().includes('connect')) {
          isDbOffline = true
        }
      }
    } catch {
      // Keep HTTP status text
    }
    const err = new Error(message)
    if (isDbOffline) err.isConnectionError = true
    throw err
  }

  return response.status === 204 ? null : response.json()
}

export const listEmployees = async (filters = {}, options = {}) => {
  try {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(filters)) {
      if (value && value !== 'All') params.set(key, value.trim())
    }
    const query = params.toString()
    const data = await request(`/employees${query ? `?${query}` : ''}`, options)
    if (Array.isArray(data)) {
      saveLocalEmployees(data)
      return data
    }
  } catch (err) {
    console.warn('Backend/Database offline. Loading from local storage fallback:', err.message)
  }

  // Seamless fallback to local storage
  let items = getLocalEmployees()
  if (filters.name) {
    const q = filters.name.toLowerCase()
    items = items.filter((e) => e.name?.toLowerCase().includes(q))
  }
  if (filters.epf) {
    const q = filters.epf.toLowerCase()
    items = items.filter((e) => e.epf?.toLowerCase().includes(q))
  }
  if (filters.designation && filters.designation !== 'All') {
    items = items.filter((e) => e.designation?.toLowerCase().includes(filters.designation.toLowerCase()))
  }
  if (filters.status && filters.status !== 'All') {
    items = items.filter((e) => e.status === filters.status)
  }
  if (filters.rank && filters.rank !== 'All') {
    items = items.filter((e) => e.rank === filters.rank)
  }
  if (filters.station && filters.station !== 'All') {
    items = items.filter((e) => e.station === filters.station)
  }
  return items
}

export const createEmployee = async (employee) => {
  try {
    const result = await request('/employees', {
      method: 'POST',
      body: JSON.stringify(employee)
    })
    if (result) return result
  } catch (err) {
    console.warn('Backend offline, saving employee locally:', err.message)
  }

  const list = getLocalEmployees()
  const newEmp = {
    id: Date.now(),
    ...employee,
    epf: employee.epf || employee.personalDetails?.epf,
    name: employee.name || employee.personalDetails?.fullName || employee.personalDetails?.nameWithInitial,
    nic: employee.nic || employee.personalDetails?.nicNumber,
    dob: employee.dob || employee.personalDetails?.dateOfBirth,
    contact: employee.contact || employee.personalDetails?.mobileNumber,
    address: employee.address || employee.personalDetails?.address,
    designation: employee.designation || employee.personalDetails?.designation,
    department: employee.department || employee.personalDetails?.department,
    station: employee.station || employee.personalDetails?.station,
    joined: employee.joined || employee.personalDetails?.dateOfAppointment,
    status: employee.status || employee.employmentStatus || 'Active',
    rank: employee.rank || employee.personalDetails?.rank
  }
  list.unshift(newEmp)
  saveLocalEmployees(list)
  return newEmp
}

export const getEmployee = async (epf) => {
  try {
    return await request(`/employees/${encodeURIComponent(epf)}`)
  } catch {
    const list = getLocalEmployees()
    const found = list.find((e) => e.epf?.toLowerCase() === epf.trim().toLowerCase())
    if (found) return found
    throw new Error('Employee not found.')
  }
}

export const updateEmployee = async (epf, employee) => {
  try {
    const result = await request(`/employees/${encodeURIComponent(epf)}`, {
      method: 'PUT',
      body: JSON.stringify(employee)
    })
    if (result) return result
  } catch (err) {
    console.warn('Backend offline, updating employee locally:', err.message)
  }

  const list = getLocalEmployees()
  const index = list.findIndex((e) => e.epf?.toLowerCase() === epf.trim().toLowerCase())
  if (index !== -1) {
    list[index] = { ...list[index], ...employee }
    saveLocalEmployees(list)
    return list[index]
  }
  throw new Error('Employee not found.')
}

export const removeEmployee = async (epf) => {
  try {
    await request(`/employees/${encodeURIComponent(epf)}`, { method: 'DELETE' })
  } catch (err) {
    console.warn('Backend offline, removing employee locally:', err.message)
  }

  let list = getLocalEmployees()
  list = list.filter((e) => e.epf?.toLowerCase() !== epf.trim().toLowerCase())
  saveLocalEmployees(list)
  return true
}

export const loginUser = async ({ epfNumber, password }) => {
  const cleanedEpf = (typeof epfNumber === 'string') ? epfNumber.trim() : ''

  if (!cleanedEpf) {
    throw new Error('EPF number is required to login to the system.')
  }

  if (typeof password !== 'string' || !password.trim()) {
    throw new Error('Password is required to login to the system.')
  }

  try {
    return await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ epfNumber: cleanedEpf, password })
    })
  } catch (err) {
    // If backend or SQL Server is offline, authenticate with client-side SHA-512 fallback
    if (err.isConnectionError) {
      const expectedHash = AUTHORIZED_ACCOUNTS[cleanedEpf]
      if (!expectedHash) {
        throw new Error('Access denied. Unauthorized EPF number.')
      }

      const inputHash = await verifyClientSha512(password)
      if (inputHash !== expectedHash) {
        throw new Error('Incorrect password. Access denied.')
      }

      const localList = getLocalEmployees()
      const emp = localList.find((e) => e.epf?.toLowerCase() === cleanedEpf.toLowerCase())

      return {
        success: true,
        message: 'Logged in successfully.',
        session: {
          loginId: Date.now(),
          epfNumber: cleanedEpf,
          loginTime: new Date().toISOString(),
          fullName: emp?.name || null,
          isOffline: true
        }
      }
    }

    // Re-throw genuine credential rejection errors from backend
    throw err
  }
}

export const logoutUser = async (loginId) => {
  try {
    return await request('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ loginId })
    })
  } catch {
    return { success: true }
  }
}

export const getLoginHistory = async () => {
  try {
    return await request('/auth/history')
  } catch {
    return []
  }
}
