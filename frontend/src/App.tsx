import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import CheckPage from './pages/CheckPage'
import HomePage from './pages/HomePage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path=":categoryId" element={<CheckPage />} />
      </Route>
    </Routes>
  )
}
