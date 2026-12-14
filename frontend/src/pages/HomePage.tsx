import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories } from '../data/categories'
import './HomePage.css'

export default function HomePage() {
  useEffect(() => {
    document.title = 'PlagioGuard'
  }, [])

  return (
    <main className="home">
      <header className="intro">
        <h1>Plagiarism Checker</h1>
        <p>
          Choose a document type to open its own checker. Each page keeps a
          separate reference library and reviews the kind of writing it is
          meant for.
        </p>
      </header>

      <div className="type-grid">
        {categories.map((category) => {
          const Icon = category.icon
          return (
            <Link key={category.id} to={category.path} className="type-card">
              <span className={`type-icon type-icon--${category.tone}`} aria-hidden="true">
                <Icon size={22} />
              </span>
              <h2>{category.title}</h2>
              <p>{category.description}</p>
              <span className="type-arrow" aria-hidden="true">
                <ArrowRight size={16} />
              </span>
            </Link>
          )
        })}
      </div>
    </main>
  )
}
