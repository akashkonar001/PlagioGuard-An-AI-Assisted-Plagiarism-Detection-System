import { Home } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { categories } from '../data/categories'
import './Sidebar.css'

interface SidebarProps {
  open: boolean
  onNavigate: () => void
}

export default function Sidebar({ open, onNavigate }: SidebarProps) {
  return (
    <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
      <p className="sidebar-label">Workspace</p>
      <nav className="sidebar-nav" aria-label="Main">
        <NavLink to="/" end className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`} onClick={onNavigate}>
          <Home size={16} />
          <span>Home</span>
        </NavLink>
      </nav>

      <p className="sidebar-label">Document types</p>
      <nav className="sidebar-nav" aria-label="Document types">
        {categories.map((category) => {
          const Icon = category.icon
          return (
            <NavLink
              key={category.id}
              to={category.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`}
              onClick={onNavigate}
            >
              <Icon size={16} />
              <span>{category.navLabel}</span>
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}
