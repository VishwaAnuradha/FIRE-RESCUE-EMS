import { createContext, useContext } from 'react'

const AuthContext = createContext({ role: 'Deputy Head' })
export const useAuth = () => useContext(AuthContext)
export default AuthContext
