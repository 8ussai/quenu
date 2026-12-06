import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Admin from './pages/Admin.jsx'
import BusinessMenu from './pages/BusinessMenu.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/home" element={<Home />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/:slug" element={<BusinessMenu />} />
    </Routes>
  )
}

export default App
