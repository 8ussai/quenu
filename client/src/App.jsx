import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Admin from './pages/Admin.jsx'
import BusinessMenu from './pages/BusinessMenu.jsx'
import Owner from './pages/Owner.jsx'
import ScrollLine from './components/ScrollLine.jsx'

function App() {
  return (
    <>
      <ScrollLine />
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/:slug/owner" element={<Owner />} />
        <Route path="/:slug" element={<BusinessMenu />} />
      </Routes>
    </>
  )
}

export default App
