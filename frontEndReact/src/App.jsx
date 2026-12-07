import { useState, useEffect } from 'react'
import { Navigate, useNavigate, Routes, Route } from 'react-router-dom'
import './App.css'

import LogIn from './components/LogIn'
import LoginLayout from './layouts/LoginLayout'
import Board from './pages/Board'
import Registro from './pages/Registo'
import CantidadRecolectada from './pages/CantidadRecolectada'
import Payment from './pages/Payment'
import Info from './pages/info'
import Copy from './pages/Copy'
import ProtectedLayout from './components/ProtectedLayout'

function App() {
  const navigate = useNavigate()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [loginError, setLoginError] = useState("")


  async function LogUser(user, password) {
    try {
      const respuesta = await fetch("/api/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, pwd: password })
      })
      const resultado = await respuesta.json()

      if (resultado.success) {
        setLoginError("")
        setIsAuthenticated(true)
        navigate("/board")
      } else {
        setLoginError(resultado.msg)
      }
    } catch (error) {
      setLoginError("No se pudo conectar con el servidor")
    }
  }

  async function LogOutUser() {
    try {
      await fetch("/api/logout", { method: "POST", credentials: "include" })
    } catch (error) {
      console.log("error al cerrar sesión", error)
    }
    setIsAuthenticated(false)
    navigate("/login")
  }

  

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route element={<LoginLayout />}>
        <Route path="/login" element={<LogIn onLogin={LogUser} errorMsg={loginError} />} />
      </Route>

      <Route element={<ProtectedLayout isAuthenticated={isAuthenticated} onLogout={LogOutUser} />}>
        <Route path="/board" element={<Board />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/cafe" element={<CantidadRecolectada />} />
        <Route path="/pay" element={<Payment />} />
        <Route path="/info" element={<Info />} />
        <Route path="/copy" element={<Copy />} />
      </Route>
    </Routes>
  )
}

export default App