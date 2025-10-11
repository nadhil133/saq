import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Camera, Shield, Monitor, Upload, Image as ImageIcon } from 'lucide-react'
import './HomePage.css'

function HomePage() {
  const [logoPreview, setLogoPreview] = useState(null)
  const [orgStructurePreview, setOrgStructurePreview] = useState(null)

  const handleLogoUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setLogoPreview(reader.result)
        localStorage.setItem('saq-logo', reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleOrgStructureUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setOrgStructurePreview(reader.result)
        localStorage.setItem('saq-org-structure', reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  React.useEffect(() => {
    const savedLogo = localStorage.getItem('saq-logo')
    const savedOrgStructure = localStorage.getItem('saq-org-structure')
    if (savedLogo) setLogoPreview(savedLogo)
    if (savedOrgStructure) setOrgStructurePreview(savedOrgStructure)
  }, [])

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-logo-container">
            {logoPreview ? (
              <img src={logoPreview} alt="SAQ Logo" className="hero-logo-image" />
            ) : (
              <div className="hero-logo-placeholder">
                <ImageIcon size={80} />
                <p>Logo SAQ</p>
              </div>
            )}
          </div>
          
          <h1 className="hero-title fade-in">
            Software Architecture & Quality Laboratory
          </h1>
          <p className="hero-subtitle fade-in">
            Platform Quiz dengan Sistem Anti-Kecurangan & Monitoring Terintegrasi
          </p>
          
          <div className="hero-actions fade-in">
            <Link to="/quiz" className="btn btn-primary">
              Mulai Quiz
            </Link>
            <Link to="/admin" className="btn btn-secondary">
              Dashboard Admin
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2 className="section-title">Fitur Unggulan</h2>
        
        <div className="features-grid">
          <div className="feature-card fade-in">
            <div className="feature-icon">
              <Shield size={40} />
            </div>
            <h3>Anti-Kecurangan</h3>
            <p>Sistem deteksi otomatis untuk screenshot, tab switching, inspect element, dan shortcut curang lainnya</p>
          </div>

          <div className="feature-card fade-in">
            <div className="feature-icon">
              <Camera size={40} />
            </div>
            <h3>Monitoring Webcam</h3>
            <p>Pengawasan real-time melalui webcam selama mengerjakan quiz untuk memastikan integritas ujian</p>
          </div>

          <div className="feature-card fade-in">
            <div className="feature-icon">
              <BookOpen size={40} />
            </div>
            <h3>Microsoft Form Integration</h3>
            <p>Quiz terintegrasi dengan Microsoft Form langsung di platform SAQ Lab</p>
          </div>

          <div className="feature-card fade-in">
            <div className="feature-icon">
              <Monitor size={40} />
            </div>
            <h3>Fully Responsive</h3>
            <p>Tampilan optimal di semua ukuran layar - mobile, tablet, desktop, dan ultra-wide</p>
          </div>
        </div>
      </section>

      {/* Upload Section */}
      <section className="upload-section">
        <h2 className="section-title">Kelola Aset Visual</h2>
        
        <div className="upload-grid">
          <div className="upload-card">
            <div className="upload-header">
              <ImageIcon size={30} />
              <h3>Logo SAQ</h3>
            </div>
            
            {logoPreview ? (
              <div className="preview-container">
                <img src={logoPreview} alt="Logo Preview" className="preview-image" />
              </div>
            ) : (
              <div className="preview-placeholder">
                <Upload size={40} />
                <p>Belum ada logo</p>
              </div>
            )}
            
            <label className="upload-btn">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleLogoUpload}
                style={{ display: 'none' }}
              />
              <Upload size={18} />
              Upload Logo
            </label>
          </div>

          <div className="upload-card">
            <div className="upload-header">
              <ImageIcon size={30} />
              <h3>Struktur Organisasi</h3>
            </div>
            
            {orgStructurePreview ? (
              <div className="preview-container">
                <img src={orgStructurePreview} alt="Org Structure Preview" className="preview-image" />
              </div>
            ) : (
              <div className="preview-placeholder">
                <Upload size={40} />
                <p>Belum ada struktur organisasi</p>
              </div>
            )}
            
            <label className="upload-btn">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleOrgStructureUpload}
                style={{ display: 'none' }}
              />
              <Upload size={18} />
              Upload Struktur Organisasi
            </label>
          </div>
        </div>
      </section>

      {/* Organization Structure Display */}
      {orgStructurePreview && (
        <section className="org-structure-section">
          <h2 className="section-title">Struktur Organisasi SAQ Lab</h2>
          <div className="org-structure-display">
            <img src={orgStructurePreview} alt="Struktur Organisasi SAQ" />
          </div>
        </section>
      )}

      {/* Info Section */}
      <section className="info-section">
        <div className="info-content">
          <h2>Sistem Peringatan 3 Tingkat</h2>
          <p>
            Platform kami dilengkapi dengan sistem peringatan berjenjang. Setiap pelanggaran 
            akan memberikan peringatan, dan setelah 3 kali peringatan, quiz akan otomatis 
            diakhiri untuk menjaga integritas ujian.
          </p>
          
          <div className="warning-levels">
            <div className="warning-level">
              <div className="level-badge warning-1">1</div>
              <p>Peringatan Pertama</p>
            </div>
            <div className="warning-level">
              <div className="level-badge warning-2">2</div>
              <p>Peringatan Kedua</p>
            </div>
            <div className="warning-level">
              <div className="level-badge warning-3">3</div>
              <p>Quiz Berakhir</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
