import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { Moon, Sun, Menu, X } from 'lucide-react'
import HomePage from './pages/HomePage'
import QuizPage from './pages/QuizPage'
import AdminPage from './pages/AdminPage'
import './App.css'

function App() {
  const [darkMode, setDarkMode] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      setDarkMode(true)
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  const toggleDarkMode = () => {
    const newMode = !darkMode
    setDarkMode(newMode)
    document.documentElement.setAttribute('data-theme', newMode ? 'dark' : 'light')
    localStorage.setItem('theme', newMode ? 'dark' : 'light')
  }

  return (
    <Router>
      <div className="app">
        <header className="header">
          <div className="header-content">
            <div className="logo-section">
              <div className="logo-placeholder">
                <span className="logo-text">SAQ Lab</span>
              </div>
            </div>

            <nav className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>Beranda</Link>
              <Link to="/quiz" onClick={() => setMobileMenuOpen(false)}>Quiz</Link>
              <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>Admin</Link>
            </nav>

            <div className="header-actions">
              <button className="theme-toggle" onClick={toggleDarkMode} aria-label="Toggle theme">
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              
              <button 
                className="mobile-menu-toggle" 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </header>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>

        <footer className="footer">
          <p>&copy; 2025 Software Architecture & Quality Laboratory. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  )
}

export default App
