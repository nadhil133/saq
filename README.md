# SAQ Laboratory Quiz Platform 🎓

Platform Quiz dengan Sistem Anti-Kecurangan & Monitoring Webcam Terintegrasi untuk Software Architecture & Quality Laboratory.

## ✨ Fitur Utama

### 🛡️ Anti-Cheat System
- ✅ Deteksi Screenshot (Print Screen, Windows+Shift+S, Cmd+Shift+4)
- ✅ Deteksi Tab Switching / Window Blur
- ✅ Blokir Klik Kanan
- ✅ Blokir Inspect Element (F12, Ctrl+Shift+I/J/C)
- ✅ Blokir Save Page (Ctrl+S)
- ✅ Blokir Print (Ctrl+P)
- ✅ Blokir View Source (Ctrl+U)
- ✅ Sistem Peringatan 3 Tingkat
- ✅ Auto-terminate quiz setelah 3 peringatan

### 📹 Webcam Monitoring
- ✅ Auto-start webcam saat quiz dimulai
- ✅ Recording real-time dalam chunks
- ✅ Preview webcam untuk peserta
- ✅ Minimize/Maximize preview
- ✅ Auto-stop saat quiz selesai

### 📝 Microsoft Form Integration
- ✅ Embed Microsoft Form langsung di platform
- ✅ Validasi URL Microsoft Form
- ✅ Fullscreen mode saat quiz
- ✅ Seamless experience

### 🎨 UI/UX Features
- ✅ Dark Mode & Light Mode
- ✅ Fully Responsive (Mobile, Tablet, Desktop, Ultra-wide)
- ✅ Modern & Clean Design
- ✅ Warna Biru & Putih yang Elegan
- ✅ Smooth Animations & Transitions
- ✅ User-friendly Interface

### 📊 Admin Dashboard
- ✅ Monitoring pelanggaran real-time
- ✅ Log recording webcam
- ✅ Export data pelanggaran
- ✅ Panduan lengkap implementasi
- ✅ Clear & manage data

### 🖼️ Asset Management
- ✅ Upload Logo SAQ
- ✅ Upload Struktur Organisasi
- ✅ Preview real-time
- ✅ Persistent storage (localStorage)

## 🚀 Cara Menjalankan

### Prerequisites
- Node.js (v14 atau lebih tinggi)
- npm atau yarn

### Instalasi

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Buka Browser**
   ```
   http://localhost:3000
   ```

4. **Build untuk Production**
   ```bash
   npm run build
   ```

## 📖 Cara Menggunakan

### Untuk Peserta Quiz

1. **Buka Halaman Quiz**
   - Klik menu "Quiz" atau tombol "Mulai Quiz"

2. **Masukkan URL Microsoft Form**
   - Copy URL dari Microsoft Form yang ingin dikerjakan
   - Paste di kolom yang tersedia

3. **Baca Peraturan**
   - Perhatikan warning notice tentang aturan quiz
   - Pastikan webcam berfungsi

4. **Mulai Quiz**
   - Klik tombol "Mulai Quiz"
   - Izinkan akses webcam saat diminta
   - Mode fullscreen akan otomatis aktif

5. **Selama Quiz**
   - Webcam akan merekam selama quiz berlangsung
   - Hindari pelanggaran yang tercantum
   - Perhatikan counter peringatan di pojok kanan atas

6. **Selesai Quiz**
   - Klik tombol "Selesai Quiz" di pojok kiri bawah
   - Atau submit form seperti biasa

### Untuk Admin

1. **Buka Dashboard Admin**
   - Klik menu "Admin"

2. **Tab Pelanggaran**
   - Lihat semua pelanggaran yang terjadi
   - Export data jika diperlukan
   - Hapus data setelah selesai review

3. **Tab Rekaman Webcam**
   - Lihat log recording yang tersimpan
   - (Untuk playback, perlu implementasi backend)

4. **Tab Panduan**
   - Baca panduan lengkap untuk implementasi production
   - Copy code snippets untuk backend integration

## 🎯 Sistem Peringatan

### Level 1: Peringatan Pertama ⚠️
- Banner kuning muncul
- Counter bertambah 1/3
- Quiz masih berlanjut

### Level 2: Peringatan Kedua ⚠️⚠️
- Banner orange muncul
- Counter bertambah 2/3
- Quiz masih berlanjut (peringatan terakhir)

### Level 3: Quiz Berakhir ❌
- Banner merah muncul
- Quiz otomatis dihentikan
- Webcam berhenti merekam
- User dikembalikan ke homepage

## 🔒 Pelanggaran yang Terdeteksi

1. **Screenshot**: Print Screen, Win+Shift+S, Cmd+Shift+4
2. **Tab Switching**: Pindah ke tab/window lain
3. **Klik Kanan**: Context menu
4. **Developer Tools**: F12, Ctrl+Shift+I/J/C
5. **View Source**: Ctrl+U
6. **Save Page**: Ctrl+S
7. **Print**: Ctrl+P

## 🎥 Akses Webcam untuk Admin

### Current Implementation (Frontend Only)
Saat ini, recording webcam disimpan sementara di browser peserta menggunakan localStorage. Ini cocok untuk demo dan testing.

### Production Implementation (Recommended)

Untuk production, Anda perlu:

#### 1. Backend API
```javascript
// Express.js Example
app.post('/api/quiz/recordings', upload.single('video'), async (req, res) => {
  const { userId, quizId, timestamp } = req.body
  const video = req.file
  
  // Upload to cloud storage
  const url = await uploadToS3(video)
  
  // Save to database
  await Recording.create({
    userId,
    quizId,
    timestamp,
    videoUrl: url
  })
  
  res.json({ success: true, url })
})
```

#### 2. Frontend Upload
```javascript
// Modify QuizPage.jsx
const uploadRecording = async (blob, metadata) => {
  const formData = new FormData()
  formData.append('video', blob, 'recording.webm')
  formData.append('userId', metadata.userId)
  formData.append('quizId', metadata.quizId)
  formData.append('timestamp', metadata.timestamp)
  
  await fetch('/api/quiz/recordings', {
    method: 'POST',
    body: formData,
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
}
```

#### 3. Cloud Storage
- AWS S3
- Google Cloud Storage
- Azure Blob Storage
- Cloudinary

#### 4. Database Schema
```sql
CREATE TABLE recordings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER,
  quiz_id INTEGER,
  timestamp TIMESTAMP,
  video_url TEXT,
  duration INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 🎨 Kustomisasi

### Upload Logo SAQ
1. Buka halaman Beranda
2. Scroll ke section "Kelola Aset Visual"
3. Klik "Upload Logo" pada card pertama
4. Pilih file gambar (PNG, JPG, SVG)
5. Logo akan muncul di header dan hero section

### Upload Struktur Organisasi
1. Buka halaman Beranda
2. Scroll ke section "Kelola Aset Visual"
3. Klik "Upload Struktur Organisasi" pada card kedua
4. Pilih file gambar struktur organisasi
5. Gambar akan ditampilkan di section bawah

### Ubah Warna
Edit `src/index.css`:
```css
:root {
  --accent-blue: #2563eb; /* Warna utama */
  --accent-blue-hover: #1d4ed8; /* Warna hover */
}
```

## 📱 Responsive Breakpoints

- **Mobile**: < 480px
- **Tablet**: 481px - 768px
- **Desktop**: 769px - 1200px
- **Large Desktop**: 1201px - 1600px
- **Ultra-wide**: > 1600px

## 🛠️ Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Styling**: Pure CSS dengan CSS Variables
- **Media Recording**: MediaRecorder API
- **Webcam**: getUserMedia API

## 📦 Project Structure

```
saq-lab-quiz-platform/
├── public/
├── src/
│   ├── pages/
│   │   ├── HomePage.jsx          # Landing page & asset upload
│   │   ├── HomePage.css
│   │   ├── QuizPage.jsx          # Quiz dengan anti-cheat
│   │   ├── QuizPage.css
│   │   ├── AdminPage.jsx         # Dashboard admin
│   │   └── AdminPage.css
│   ├── App.jsx                   # Main app component
│   ├── App.css
│   ├── main.jsx                  # Entry point
│   └── index.css                 # Global styles
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🔮 Future Enhancements

- [ ] Backend API untuk recording storage
- [ ] User authentication & authorization
- [ ] Database integration
- [ ] Real-time admin monitoring dashboard
- [ ] Playback video recordings
- [ ] Face detection untuk memastikan peserta hadir
- [ ] Multiple person detection
- [ ] Quiz scheduling & management
- [ ] Results & analytics
- [ ] Email notifications
- [ ] PDF report generation

## 🤝 Kontribusi

Silakan berkontribusi dengan:
1. Fork repository
2. Buat branch baru (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buka Pull Request

## 📄 Lisensi

Proyek ini dibuat untuk Software Architecture & Quality Laboratory.

## 👨‍💻 Developer Notes

### Important Notes:
1. **Webcam Permission**: Browser akan meminta izin akses kamera. Pastikan peserta meng-allow.
2. **HTTPS Required**: Untuk production, webcam hanya bekerja di HTTPS (bukan HTTP).
3. **Browser Compatibility**: Tested di Chrome, Firefox, Safari, Edge modern versions.
4. **Storage Limitation**: localStorage memiliki limit ~5-10MB. Untuk production, wajib pakai backend.

### Testing Tips:
- Test di berbagai device & browser
- Test dengan berbagai ukuran Microsoft Form
- Test anti-cheat detection satu per satu
- Test dengan network throttling
- Test fullscreen behavior

## 📞 Support

Jika ada pertanyaan atau issues, silakan:
- Buka issue di GitHub repository
- Atau hubungi tim SAQ Laboratory

---

Made with ❤️ for SAQ Laboratory
