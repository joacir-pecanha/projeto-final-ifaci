import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState, createContext } from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Leitura from './pages/Leitura'
import Escrita from './pages/Escrita'

export const AuthContext = createContext(null)

function ProtectedRoute({ children, user }) {
  if (!user) {
    return <Navigate to="/" replace />
  }
  return children
}

function App() {
  const [user, setUser] = useState(null)

  const logout = () => {
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute user={user}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leitura"
            element={
              <ProtectedRoute user={user}>
                <Leitura />
              </ProtectedRoute>
            }
          />
          <Route
            path="/escrita"
            element={
              <ProtectedRoute user={user}>
                <Escrita />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}

export default App
