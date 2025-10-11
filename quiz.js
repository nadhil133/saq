// ==================== GLOBAL VARIABLES ====================
let warningCount = 0;
const MAX_WARNINGS = 3;
let webcamStream = null;
let mediaRecorder = null;
let recordedChunks = [];
let quizStartTime = null;
let timerInterval = null;
let isQuizActive = false;

// ==================== DOM ELEMENTS ====================
const setupScreen = document.getElementById('setupScreen');
const quizScreen = document.getElementById('quizScreen');
const setupWebcam = document.getElementById('setupWebcam');
const webcam = document.getElementById('webcam');
const startQuizBtn = document.getElementById('startQuizBtn');
const formUrlInput = document.getElementById('formUrl');
const quizFrame = document.getElementById('quizFrame');
const warningCountDisplay = document.getElementById('warningCount');
const warningModal = document.getElementById('warningModal');
const finalWarningModal = document.getElementById('finalWarningModal');
const closeWarningBtn = document.getElementById('closeWarningBtn');
const warningMessage = document.getElementById('warningMessage');
const modalWarningCount = document.getElementById('modalWarningCount');
const webcamStatus = document.getElementById('webcamStatus');
const timer = document.getElementById('timer');

// ==================== DARK MODE ====================
const darkModeToggle = document.getElementById('darkModeToggle');
const html = document.documentElement;

const currentTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', currentTheme);
updateDarkModeIcon(currentTheme);

darkModeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateDarkModeIcon(newTheme);
});

function updateDarkModeIcon(theme) {
    const icon = darkModeToggle.querySelector('i');
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// ==================== WEBCAM SETUP ====================
async function initializeWebcam() {
    try {
        webcamStatus.textContent = 'Meminta akses webcam...';
        webcamStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }, 
            audio: true 
        });
        
        setupWebcam.srcObject = webcamStream;
        webcamStatus.textContent = '✓ Webcam berhasil diaktifkan!';
        webcamStatus.style.color = 'var(--success-color)';
        
        // Enable start quiz button when form URL is provided
        formUrlInput.addEventListener('input', validateFormUrl);
        validateFormUrl();
        
        return true;
    } catch (error) {
        console.error('Error accessing webcam:', error);
        webcamStatus.textContent = '✗ Gagal mengakses webcam. Pastikan Anda memberikan izin akses kamera.';
        webcamStatus.style.color = 'var(--danger-color)';
        alert('Webcam diperlukan untuk melanjutkan quiz. Mohon izinkan akses kamera.');
        return false;
    }
}

function validateFormUrl() {
    const url = formUrlInput.value.trim();
    const isValid = url.length > 0 && (url.includes('forms.office.com') || url.includes('forms.microsoft.com') || url.startsWith('http'));
    startQuizBtn.disabled = !isValid;
}

// Initialize webcam on page load
initializeWebcam();

// ==================== START QUIZ ====================
startQuizBtn.addEventListener('click', startQuiz);

function startQuiz() {
    const formUrl = formUrlInput.value.trim();
    
    if (!formUrl) {
        alert('Mohon masukkan URL Microsoft Form terlebih dahulu.');
        return;
    }
    
    // Hide setup screen and show quiz screen
    setupScreen.style.display = 'none';
    quizScreen.style.display = 'block';
    
    // Load Microsoft Form
    quizFrame.src = formUrl;
    
    // Start webcam recording
    webcam.srcObject = webcamStream;
    startWebcamRecording();
    
    // Start timer
    quizStartTime = Date.now();
    startTimer();
    
    // Enable anti-cheating measures
    isQuizActive = true;
    enableAntiCheating();
    
    // Enter fullscreen
    enterFullscreen();
}

// ==================== WEBCAM RECORDING ====================
function startWebcamRecording() {
    try {
        recordedChunks = [];
        
        const options = {
            mimeType: 'video/webm;codecs=vp9',
            videoBitsPerSecond: 2500000
        };
        
        // Fallback for browsers that don't support vp9
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options.mimeType = 'video/webm';
        }
        
        mediaRecorder = new MediaRecorder(webcamStream, options);
        
        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };
        
        mediaRecorder.onstop = () => {
            saveRecording();
        };
        
        // Record in chunks of 10 seconds
        mediaRecorder.start(10000);
        
        console.log('Webcam recording started');
    } catch (error) {
        console.error('Error starting recording:', error);
    }
}

function saveRecording() {
    if (recordedChunks.length === 0) return;
    
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    
    // Create download link
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = `quiz-recording-${Date.now()}.webm`;
    document.body.appendChild(a);
    
    // Auto-download
    a.click();
    
    // Cleanup
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
    
    console.log('Recording saved');
}

// ==================== TIMER ====================
function startTimer() {
    timerInterval = setInterval(() => {
        const elapsed = Date.now() - quizStartTime;
        const hours = Math.floor(elapsed / 3600000);
        const minutes = Math.floor((elapsed % 3600000) / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        
        timer.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }, 1000);
}

function pad(num) {
    return num.toString().padStart(2, '0');
}

// ==================== ANTI-CHEATING SYSTEM ====================
function enableAntiCheating() {
    // Prevent right click
    document.addEventListener('contextmenu', handleContextMenu);
    
    // Prevent keyboard shortcuts
    document.addEventListener('keydown', handleKeydown);
    
    // Detect tab/window switch
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    
    // Prevent screenshot (limited effectiveness, but adds deterrent)
    document.addEventListener('keyup', handleScreenshot);
    
    // Detect devtools opening (limited effectiveness)
    detectDevTools();
}

function handleContextMenu(e) {
    if (isQuizActive) {
        e.preventDefault();
        showWarning('Klik kanan tidak diizinkan selama quiz!');
    }
}

function handleKeydown(e) {
    if (!isQuizActive) return;
    
    // Block F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+U
    const blockedKeys = [
        { key: 'F12' },
        { key: 'I', ctrl: true, shift: true },
        { key: 'J', ctrl: true, shift: true },
        { key: 'C', ctrl: true, shift: true },
        { key: 'U', ctrl: true },
        { key: 'S', ctrl: true }, // Prevent save page
    ];
    
    for (let blocked of blockedKeys) {
        if (e.key === blocked.key || e.code === blocked.key) {
            if ((!blocked.ctrl || e.ctrlKey) && (!blocked.shift || e.shiftKey)) {
                e.preventDefault();
                showWarning(`Shortcut keyboard ${e.key} tidak diizinkan selama quiz!`);
                return;
            }
        }
    }
}

function handleVisibilityChange() {
    if (!isQuizActive) return;
    
    if (document.hidden) {
        showWarning('Anda berpindah tab atau meminimalkan jendela! Harap tetap di halaman quiz.');
    }
}

function handleWindowBlur() {
    if (!isQuizActive) return;
    
    // Small delay to avoid false positives
    setTimeout(() => {
        if (document.hasFocus()) return;
        showWarning('Anda meninggalkan jendela quiz! Harap tetap fokus di halaman quiz.');
    }, 100);
}

function handleScreenshot(e) {
    if (!isQuizActive) return;
    
    // Detect Print Screen key
    if (e.key === 'PrintScreen') {
        showWarning('Screenshot tidak diizinkan selama quiz!');
    }
    
    // Detect Windows Snipping Tool shortcuts
    if ((e.key === 'S' && e.shiftKey && e.metaKey) || 
        (e.key === 'S' && e.shiftKey && e.ctrlKey)) {
        e.preventDefault();
        showWarning('Screenshot tidak diizinkan selama quiz!');
    }
}

// Detect if DevTools is opened
function detectDevTools() {
    const threshold = 160;
    let isDevToolsOpen = false;
    
    setInterval(() => {
        if (!isQuizActive) return;
        
        const widthThreshold = window.outerWidth - window.innerWidth > threshold;
        const heightThreshold = window.outerHeight - window.innerHeight > threshold;
        
        if (widthThreshold || heightThreshold) {
            if (!isDevToolsOpen) {
                isDevToolsOpen = true;
                showWarning('Developer tools terdeteksi! Mohon tutup developer tools.');
            }
        } else {
            isDevToolsOpen = false;
        }
    }, 1000);
}

// ==================== WARNING SYSTEM ====================
function showWarning(message) {
    warningCount++;
    warningCountDisplay.textContent = warningCount;
    
    if (warningCount >= MAX_WARNINGS) {
        endQuiz();
    } else {
        warningMessage.textContent = message;
        modalWarningCount.textContent = warningCount;
        warningModal.style.display = 'block';
    }
}

closeWarningBtn.addEventListener('click', () => {
    warningModal.style.display = 'none';
});

function endQuiz() {
    isQuizActive = false;
    
    // Stop recording
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
    }
    
    // Stop timer
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    // Show final warning modal
    finalWarningModal.style.display = 'block';
    
    // Stop webcam
    if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
    }
    
    // Log quiz end
    console.log('Quiz ended due to excessive warnings');
}

// ==================== FULLSCREEN ====================
function enterFullscreen() {
    const elem = document.documentElement;
    
    if (elem.requestFullscreen) {
        elem.requestFullscreen().catch(err => {
            console.log('Fullscreen request failed:', err);
        });
    } else if (elem.webkitRequestFullscreen) {
        elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) {
        elem.msRequestFullscreen();
    }
}

// Detect fullscreen exit
document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && isQuizActive) {
        showWarning('Anda keluar dari mode fullscreen! Harap tetap dalam mode fullscreen.');
        // Try to re-enter fullscreen
        setTimeout(enterFullscreen, 1000);
    }
});

// ==================== CLEANUP ====================
window.addEventListener('beforeunload', (e) => {
    if (isQuizActive) {
        e.preventDefault();
        e.returnValue = '';
        return 'Quiz sedang berlangsung. Yakin ingin meninggalkan halaman?';
    }
});

// Stop webcam when leaving page
window.addEventListener('unload', () => {
    if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
    }
});

// ==================== SAVE RECORDING PERIODICALLY ====================
// Auto-save recording every 5 minutes to prevent data loss
setInterval(() => {
    if (isQuizActive && mediaRecorder && mediaRecorder.state === 'recording') {
        // Create a backup of current recording
        if (recordedChunks.length > 0) {
            const blob = new Blob([...recordedChunks], { type: 'video/webm' });
            console.log(`Recording backup: ${blob.size} bytes`);
            // You can send this to a server for storage
        }
    }
}, 300000); // 5 minutes
