import { Menu, Shield, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import './Navbar.css'

interface NavbarProps {
  menuOpen: boolean
  onToggleMenu: () => void
}

export default function Navbar({ menuOpen, onToggleMenu }: NavbarProps) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-start">
          <button
            className="navbar-menu"
            type="button"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            onClick={onToggleMenu}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <Link to="/" className="navbar-brand">
            <Shield size={20} />
            <span className="navbar-title">PlagioGuard</span>
          </Link>
        </div>
        <span className="navbar-tagline">Plagiarism checker</span>
      </div>
    </nav>
  )
}
