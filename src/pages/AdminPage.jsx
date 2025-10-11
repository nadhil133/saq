import React, { useState, useEffect } from 'react'
import { Camera, AlertTriangle, Download, Trash2, RefreshCw, Video, Clock } from 'lucide-react'
import './AdminPage.css'

function AdminPage() {
  const [violations, setViolations] = useState([])
  const [recordings, setRecordings] = useState([])
  const [activeTab, setActiveTab] = useState('violations')
  const [selectedVideo, setSelectedVideo] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    // Load violations
    const storedViolations = JSON.parse(localStorage.getItem('quiz-violations') || '[]')
    setViolations(storedViolations)

    // Load recordings info
    const storedRecordings = JSON.parse(localStorage.getItem('quiz-recordings') || '[]')
    setRecordings(storedRecordings)
  }

  const clearViolations = () => {
    if (window.confirm('Yakin ingin menghapus semua data pelanggaran?')) {
      localStorage.removeItem('quiz-violations')
      setViolations([])
    }
  }

  const clearRecordings = () => {
    if (window.confirm('Yakin ingin menghapus semua data recording?')) {
      localStorage.removeItem('quiz-recordings')
      setRecordings([])
    }
  }

  const formatDate = (isoString) => {
    const date = new Date(isoString)
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const exportViolations = () => {
    const dataStr = JSON.stringify(violations, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `quiz-violations-${Date.now()}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="admin-page">
      <div className="admin-container">
        <div className="admin-header">
          <div>
            <h1>Dashboard Admin</h1>
            <p>Monitoring dan manajemen data quiz</p>
          </div>
          <button onClick={loadData} className="btn-refresh">
            <RefreshCw size={18} />
            Refresh Data
          </button>
        </div>

        <div className="admin-tabs">
          <button
            className={`tab-button ${activeTab === 'violations' ? 'active' : ''}`}
            onClick={() => setActiveTab('violations')}
          >
            <AlertTriangle size={20} />
            Pelanggaran ({violations.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'recordings' ? 'active' : ''}`}
            onClick={() => setActiveTab('recordings')}
          >
            <Camera size={20} />
            Rekaman Webcam ({recordings.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'guide' ? 'active' : ''}`}
            onClick={() => setActiveTab('guide')}
          >
            <Video size={20} />
            Panduan Akses Webcam
          </button>
        </div>

        <div className="admin-content">
          {activeTab === 'violations' && (
            <div className="violations-section">
              <div className="section-header">
                <h2>Data Pelanggaran</h2>
                <div className="section-actions">
                  {violations.length > 0 && (
                    <>
                      <button onClick={exportViolations} className="btn-action btn-export">
                        <Download size={18} />
                        Export
                      </button>
                      <button onClick={clearViolations} className="btn-action btn-danger">
                        <Trash2 size={18} />
                        Hapus Semua
                      </button>
                    </>
                  )}
                </div>
              </div>

              {violations.length === 0 ? (
                <div className="empty-state">
                  <AlertTriangle size={60} />
                  <h3>Belum ada data pelanggaran</h3>
                  <p>Pelanggaran akan muncul di sini ketika peserta melanggar aturan quiz</p>
                </div>
              ) : (
                <div className="violations-list">
                  {violations.map((violation, index) => (
                    <div key={index} className={`violation-card warning-level-${violation.warningNumber}`}>
                      <div className="violation-badge">
                        Peringatan {violation.warningNumber}
                      </div>
                      <div className="violation-content">
                        <h4>{violation.reason}</h4>
                        <div className="violation-meta">
                          <Clock size={14} />
                          <span>{formatDate(violation.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'recordings' && (
            <div className="recordings-section">
              <div className="section-header">
                <h2>Rekaman Webcam</h2>
                <div className="section-actions">
                  {recordings.length > 0 && (
                    <button onClick={clearRecordings} className="btn-action btn-danger">
                      <Trash2 size={18} />
                      Hapus Semua
                    </button>
                  )}
                </div>
              </div>

              {recordings.length === 0 ? (
                <div className="empty-state">
                  <Camera size={60} />
                  <h3>Belum ada rekaman webcam</h3>
                  <p>Rekaman akan tersimpan otomatis saat peserta mengerjakan quiz</p>
                </div>
              ) : (
                <div className="recordings-list">
                  {recordings.map((recording, index) => (
                    <div key={recording.id} className="recording-card">
                      <div className="recording-icon">
                        <Video size={30} />
                      </div>
                      <div className="recording-info">
                        <h4>Rekaman #{index + 1}</h4>
                        <div className="recording-meta">
                          <Clock size={14} />
                          <span>{formatDate(recording.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="recording-note">
                <AlertTriangle size={20} />
                <p>
                  <strong>Catatan:</strong> Rekaman webcam disimpan sementara di browser. 
                  Untuk implementasi production, rekaman harus dikirim ke server untuk penyimpanan permanen.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="guide-section">
              <h2>Panduan Akses Webcam Peserta</h2>
              
              <div className="guide-card">
                <h3>🎥 Cara Kerja Sistem Webcam</h3>
                <ol>
                  <li>
                    <strong>Otomatis Aktif:</strong> Webcam peserta akan otomatis aktif saat quiz dimulai
                  </li>
                  <li>
                    <strong>Recording Real-time:</strong> Sistem merekam video dalam chunk 10 detik untuk efisiensi
                  </li>
                  <li>
                    <strong>Storage Sementara:</strong> Video tersimpan sementara di browser peserta
                  </li>
                  <li>
                    <strong>Privacy & Security:</strong> Peserta harus memberikan izin akses kamera
                  </li>
                </ol>
              </div>

              <div className="guide-card">
                <h3>💾 Untuk Implementasi Production</h3>
                <p>Untuk implementasi di production environment, Anda perlu:</p>
                <ul>
                  <li>
                    <strong>Backend API:</strong> Setup server dengan endpoint untuk menerima upload video
                    <pre className="code-block">POST /api/quiz/upload-recording</pre>
                  </li>
                  <li>
                    <strong>Cloud Storage:</strong> Gunakan layanan seperti AWS S3, Google Cloud Storage, atau Azure Blob Storage
                  </li>
                  <li>
                    <strong>Database:</strong> Simpan metadata recording (timestamp, user_id, quiz_id, storage_url)
                  </li>
                  <li>
                    <strong>Stream Upload:</strong> Kirim video chunks secara berkala ke server untuk menghindari loss data
                  </li>
                </ul>
              </div>

              <div className="guide-card">
                <h3>🔒 Akses Webcam Recording</h3>
                <div className="code-example">
                  <h4>Di halaman Quiz (QuizPage.jsx), lihat fungsi:</h4>
                  <pre className="code-block">
{`// Mulai recording
const startRecording = (stream) => {
  const mediaRecorder = new MediaRecorder(stream)
  
  mediaRecorder.ondataavailable = (event) => {
    // Simpan chunk
    chunks.push(event.data)
  }
  
  mediaRecorder.onstop = () => {
    // Buat blob dan simpan
    const blob = new Blob(chunks, { type: 'video/webm' })
    
    // TODO: Upload ke server
    // await uploadToServer(blob)
  }
  
  mediaRecorder.start(10000) // 10 detik
}`}
                  </pre>
                </div>
              </div>

              <div className="guide-card">
                <h3>📡 Contoh Upload ke Server</h3>
                <pre className="code-block">
{`const uploadRecording = async (blob, metadata) => {
  const formData = new FormData()
  formData.append('video', blob, 'recording.webm')
  formData.append('userId', metadata.userId)
  formData.append('quizId', metadata.quizId)
  formData.append('timestamp', metadata.timestamp)
  
  try {
    const response = await fetch('/api/quiz/recordings', {
      method: 'POST',
      body: formData,
      headers: {
        'Authorization': 'Bearer ' + token
      }
    })
    
    const data = await response.json()
    console.log('Recording uploaded:', data.url)
  } catch (error) {
    console.error('Upload failed:', error)
  }
}`}
                </pre>
              </div>

              <div className="guide-card highlight">
                <h3>✅ Status Implementasi Saat Ini</h3>
                <ul className="checklist">
                  <li className="checked">✓ Webcam auto-start saat quiz dimulai</li>
                  <li className="checked">✓ Recording video dalam chunks</li>
                  <li className="checked">✓ Tampilan preview webcam untuk peserta</li>
                  <li className="checked">✓ Minimize/maximize webcam preview</li>
                  <li className="checked">✓ Auto-stop saat quiz selesai</li>
                  <li className="pending">○ Upload ke server (perlu backend API)</li>
                  <li className="pending">○ Playback video di dashboard admin</li>
                  <li className="pending">○ Cloud storage integration</li>
                </ul>
              </div>

              <div className="guide-card info">
                <h3>🎯 Next Steps</h3>
                <ol>
                  <li>Setup backend server (Node.js/Express, Python/Django, dll)</li>
                  <li>Konfigurasi cloud storage untuk video</li>
                  <li>Tambahkan authentication & authorization</li>
                  <li>Implementasi database schema untuk recordings</li>
                  <li>Update frontend untuk upload chunks ke server</li>
                  <li>Buat halaman playback untuk review video</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminPage
