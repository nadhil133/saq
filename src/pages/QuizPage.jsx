import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Camera, Eye, EyeOff, X, Shield } from 'lucide-react'
import './QuizPage.css'

function QuizPage() {
  const navigate = useNavigate()
  const [quizStarted, setQuizStarted] = useState(false)
  const [warnings, setWarnings] = useState(0)
  const [warningMessage, setWarningMessage] = useState('')
  const [showWarning, setShowWarning] = useState(false)
  const [microsoftFormUrl, setMicrosoftFormUrl] = useState('')
  const [webcamEnabled, setWebcamEnabled] = useState(false)
  const [webcamStream, setWebcamStream] = useState(null)
  const [showWebcam, setShowWebcam] = useState(true)
  const [recordings, setRecordings] = useState([])
  
  const videoRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const recordedChunksRef = useRef([])

  // Anti-cheat detection functions
  const triggerWarning = (reason) => {
    const newWarningCount = warnings + 1
    setWarnings(newWarningCount)
    setWarningMessage(reason)
    setShowWarning(true)

    // Save violation to localStorage for admin
    const violations = JSON.parse(localStorage.getItem('quiz-violations') || '[]')
    violations.push({
      timestamp: new Date().toISOString(),
      reason: reason,
      warningNumber: newWarningCount
    })
    localStorage.setItem('quiz-violations', JSON.stringify(violations))

    setTimeout(() => {
      setShowWarning(false)
    }, 5000)

    if (newWarningCount >= 3) {
      endQuiz('Terlalu banyak pelanggaran! Quiz dihentikan.')
    }
  }

  // Detect tab/window blur (user switches tab)
  useEffect(() => {
    if (!quizStarted) return

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerWarning('Terdeteksi berpindah tab/window!')
      }
    }

    const handleBlur = () => {
      triggerWarning('Terdeteksi meninggalkan halaman quiz!')
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handleBlur)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('blur', handleBlur)
    }
  }, [quizStarted, warnings])

  // Detect right click, F12, Ctrl+Shift+I, etc.
  useEffect(() => {
    if (!quizStarted) return

    const handleContextMenu = (e) => {
      e.preventDefault()
      triggerWarning('Klik kanan tidak diperbolehkan!')
    }

    const handleKeyDown = (e) => {
      // F12
      if (e.keyCode === 123) {
        e.preventDefault()
        triggerWarning('Shortcut developer tools terdeteksi!')
      }
      
      // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+U
      if (
        (e.ctrlKey && e.shiftKey && (e.keyCode === 73 || e.keyCode === 74 || e.keyCode === 67)) ||
        (e.ctrlKey && e.keyCode === 85)
      ) {
        e.preventDefault()
        triggerWarning('Shortcut tidak diperbolehkan!')
      }

      // Ctrl+S (Save)
      if (e.ctrlKey && e.keyCode === 83) {
        e.preventDefault()
        triggerWarning('Menyimpan halaman tidak diperbolehkan!')
      }

      // Ctrl+P (Print)
      if (e.ctrlKey && e.keyCode === 80) {
        e.preventDefault()
        triggerWarning('Mencetak tidak diperbolehkan!')
      }

      // Print Screen
      if (e.keyCode === 44) {
        e.preventDefault()
        triggerWarning('Screenshot terdeteksi!')
      }
    }

    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [quizStarted, warnings])

  // Detect screenshot attempts (additional layer)
  useEffect(() => {
    if (!quizStarted) return

    const handleKeyUp = (e) => {
      // Windows: Win+Shift+S, Mac: Cmd+Shift+4/5
      if (
        (e.key === 'Meta' && e.shiftKey) ||
        (e.key === 'PrintScreen') ||
        (e.keyCode === 44)
      ) {
        triggerWarning('Percobaan screenshot terdeteksi!')
      }
    }

    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [quizStarted, warnings])

  // Start webcam
  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 },
        audio: false 
      })
      
      setWebcamStream(stream)
      setWebcamEnabled(true)
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }

      // Start recording
      startRecording(stream)
    } catch (err) {
      console.error('Error accessing webcam:', err)
      alert('Tidak dapat mengakses webcam. Pastikan Anda memberikan izin akses kamera.')
    }
  }

  // Start recording
  const startRecording = (stream) => {
    try {
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9'
      })

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' })
        const url = URL.createObjectURL(blob)
        
        const newRecording = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          url: url,
          blob: blob
        }

        const existingRecordings = JSON.parse(localStorage.getItem('quiz-recordings') || '[]')
        existingRecordings.push({
          id: newRecording.id,
          timestamp: newRecording.timestamp
        })
        localStorage.setItem('quiz-recordings', JSON.stringify(existingRecordings))
        
        setRecordings(prev => [...prev, newRecording])
        recordedChunksRef.current = []
      }

      mediaRecorderRef.current = mediaRecorder
      mediaRecorder.start(10000) // Record in 10-second chunks
    } catch (err) {
      console.error('Error starting recording:', err)
    }
  }

  // Stop webcam
  const stopWebcam = () => {
    if (webcamStream) {
      webcamStream.getTracks().forEach(track => track.stop())
      setWebcamStream(null)
      setWebcamEnabled(false)
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
  }

  // Start quiz
  const handleStartQuiz = () => {
    if (!microsoftFormUrl) {
      alert('Silakan masukkan URL Microsoft Form terlebih dahulu!')
      return
    }

    if (!microsoftFormUrl.includes('forms.office.com') && !microsoftFormUrl.includes('forms.microsoft.com')) {
      alert('URL tidak valid! Harap masukkan URL Microsoft Form yang benar.')
      return
    }

    setQuizStarted(true)
    startWebcam()

    // Enter fullscreen
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(err => {
        console.log('Fullscreen request failed:', err)
      })
    }
  }

  // End quiz
  const endQuiz = (message) => {
    stopWebcam()
    setQuizStarted(false)
    
    // Exit fullscreen
    if (document.exitFullscreen && document.fullscreenElement) {
      document.exitFullscreen()
    }

    alert(message || 'Quiz selesai!')
    navigate('/')
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopWebcam()
    }
  }, [])

  if (!quizStarted) {
    return (
      <div className="quiz-setup-page">
        <div className="quiz-setup-container">
          <div className="quiz-setup-header">
            <Shield size={60} />
            <h1>Persiapan Quiz</h1>
            <p>Platform quiz dengan sistem anti-kecurangan terintegrasi</p>
          </div>

          <div className="quiz-setup-form">
            <div className="form-group">
              <label>URL Microsoft Form</label>
              <input
                type="text"
                placeholder="https://forms.office.com/..."
                value={microsoftFormUrl}
                onChange={(e) => setMicrosoftFormUrl(e.target.value)}
                className="form-input"
              />
              <small>Masukkan URL Microsoft Form yang ingin dikerjakan</small>
            </div>

            <div className="warning-notice">
              <AlertTriangle size={24} />
              <div>
                <h3>Perhatian!</h3>
                <ul>
                  <li>Webcam akan diaktifkan untuk monitoring</li>
                  <li>Anda akan mendapat 3 peringatan maksimal</li>
                  <li>Dilarang: screenshot, berpindah tab, klik kanan, inspect element</li>
                  <li>Setelah 3 peringatan, quiz akan otomatis berakhir</li>
                  <li>Mode fullscreen akan diaktifkan</li>
                </ul>
              </div>
            </div>

            <button onClick={handleStartQuiz} className="btn-start-quiz">
              <Camera size={20} />
              Mulai Quiz
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="quiz-page quiz-active">
      {/* Warning Display */}
      {showWarning && (
        <div className={`warning-banner shake ${warnings >= 3 ? 'danger' : ''}`}>
          <AlertTriangle size={24} />
          <div>
            <strong>Peringatan {warnings}/3:</strong> {warningMessage}
          </div>
          <button onClick={() => setShowWarning(false)} className="warning-close">
            <X size={20} />
          </button>
        </div>
      )}

      {/* Warning Counter */}
      <div className="warning-counter">
        <AlertTriangle size={18} />
        <span>Peringatan: {warnings}/3</span>
      </div>

      {/* Webcam Display */}
      {webcamEnabled && (
        <div className={`webcam-container ${showWebcam ? 'visible' : 'minimized'}`}>
          <div className="webcam-header">
            <Camera size={16} />
            <span>Monitoring Aktif</span>
            <button onClick={() => setShowWebcam(!showWebcam)} className="webcam-toggle">
              {showWebcam ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {showWebcam && (
            <video ref={videoRef} autoPlay muted className="webcam-video" />
          )}
        </div>
      )}

      {/* Microsoft Form Iframe */}
      <div className="quiz-content">
        <iframe
          src={microsoftFormUrl}
          className="quiz-iframe"
          title="Microsoft Form Quiz"
          frameBorder="0"
          allowFullScreen
        />
      </div>

      {/* End Quiz Button */}
      <button onClick={() => endQuiz('Quiz diakhiri oleh peserta')} className="btn-end-quiz">
        Selesai Quiz
      </button>
    </div>
  )
}

export default QuizPage
