# ⚡ Quick Start Guide - SAQ Lab Quiz Platform

## 🚀 Start dalam 3 Langkah

### 1️⃣ Install Dependencies
```bash
npm install
```

### 2️⃣ Run Development Server
```bash
npm run dev
```

### 3️⃣ Buka Browser
```
http://localhost:3000
```

Selesai! Website sudah jalan 🎉

---

## 🎯 Cara Menggunakan Platform

### Untuk Admin/Pemilik Website:

#### A. Upload Branding
1. Buka halaman **Beranda**
2. Scroll ke bagian **"Kelola Aset Visual"**
3. Upload:
   - **Logo SAQ** (card kiri)
   - **Struktur Organisasi** (card kanan)
4. Preview langsung muncul!

#### B. Buat Quiz
1. Buat form di **Microsoft Forms**
2. Klik **Share** → Get link
3. Copy URL yang didapat
4. Berikan URL ke peserta

#### C. Monitor Peserta
1. Buka halaman **Admin**
2. Lihat:
   - Tab **Pelanggaran**: Log semua violation
   - Tab **Rekaman Webcam**: Metadata recordings
   - Tab **Panduan**: Tutorial lengkap backend integration

### Untuk Peserta Quiz:

#### 1. Persiapan
- Pastikan webcam berfungsi
- Tutup semua tab lain
- Jangan ada aplikasi screen recording
- Siapkan koneksi internet stabil

#### 2. Mulai Quiz
1. Klik menu **Quiz** atau tombol **"Mulai Quiz"**
2. Masukkan **URL Microsoft Form** yang diberikan guru
3. Baca **warning notice** dengan seksama
4. Klik tombol **"Mulai Quiz"**
5. **Allow** akses webcam saat browser minta izin

#### 3. Selama Quiz
- ✅ **BOLEH**: Kerjakan quiz dengan fokus
- ❌ **JANGAN**: 
  - Screenshot
  - Pindah tab/window
  - Klik kanan
  - Buka developer tools
  - Keluar dari fullscreen

#### 4. Selesai Quiz
- Submit form seperti biasa
- Atau klik tombol **"Selesai Quiz"** di pojok kiri bawah

---

## 🎨 Kustomisasi

### Ubah Warna Utama
Edit `src/index.css`, cari section `:root`:
```css
:root {
  --accent-blue: #2563eb; /* Ganti dengan warna pilihan */
}
```

### Ubah Logo di Header
Upload via halaman Beranda, atau edit manual:
```javascript
// Edit src/App.jsx
<div className="logo-placeholder">
  <img src="path/to/logo.png" alt="SAQ Logo" />
</div>
```

### Ubah Judul Website
Edit `index.html`:
```html
<title>Nama Website Baru</title>
```

---

## 📱 Test Responsive

### Test di Device Asli:
1. Jalankan `npm run dev`
2. Di console akan muncul:
   ```
   Local: http://localhost:3000
   Network: http://192.168.x.x:3000
   ```
3. Buka URL Network di smartphone/tablet

### Test di Browser DevTools:
1. Buka website
2. Tekan **F12** atau **Ctrl+Shift+I**
3. Click **Toggle Device Toolbar** (icon device)
4. Pilih device: iPhone, iPad, dll

---

## 🔍 Testing Checklist

### Anti-Cheat Testing:
- [ ] Coba screenshot (Print Screen) → Dapat warning
- [ ] Coba pindah tab → Dapat warning
- [ ] Coba klik kanan → Context menu blocked
- [ ] Coba F12 → Blocked
- [ ] Coba Ctrl+S → Blocked
- [ ] Lakukan 3x pelanggaran → Quiz berakhir

### Webcam Testing:
- [ ] Quiz start → Camera request muncul
- [ ] Allow camera → Preview muncul di pojok kanan bawah
- [ ] Click icon minimize → Preview hilang
- [ ] Click icon maximize → Preview muncul
- [ ] Quiz end → Camera mati otomatis

### Responsive Testing:
- [ ] Mobile portrait (< 480px)
- [ ] Mobile landscape (480-768px)
- [ ] Tablet (768-1024px)
- [ ] Desktop (1024-1440px)
- [ ] Ultra-wide (> 1440px)

### Dark Mode Testing:
- [ ] Click icon moon → Dark mode active
- [ ] Click icon sun → Light mode active
- [ ] Refresh page → Theme persist

---

## 🐛 Troubleshooting

### ❌ Error: "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
```

### ❌ Error: "Port 3000 already in use"
```bash
# Option 1: Kill process
lsof -ti:3000 | xargs kill -9

# Option 2: Use different port
npm run dev -- --port 3001
```

### ❌ Webcam tidak muncul
- Check browser permissions (Settings → Privacy → Camera)
- Test di Chrome/Firefox/Edge (Safari kadang issue)
- Pastikan tidak ada aplikasi lain yang pakai camera
- Coba di HTTPS (localhost OK, tapi production butuh HTTPS)

### ❌ Microsoft Form tidak muncul
- Pastikan URL valid (harus dari forms.office.com)
- Check apakah form di-set "Anyone can respond"
- Disable browser extensions (AdBlock, etc.)

### ❌ Dark mode tidak persist
- Clear browser cache
- Check localStorage tidak di-disable
- Try incognito mode untuk test

---

## 📊 Production Checklist

Sebelum deploy ke production:

### Security
- [ ] Enable HTTPS
- [ ] Setup backend API untuk recordings
- [ ] Add authentication
- [ ] Enable CORS whitelist
- [ ] Add rate limiting
- [ ] Sanitize inputs

### Performance
- [ ] Run `npm run build`
- [ ] Test build locally: `npm run preview`
- [ ] Enable gzip compression
- [ ] Setup CDN (Cloudflare, etc.)
- [ ] Optimize images

### Monitoring
- [ ] Setup error tracking (Sentry)
- [ ] Add analytics (Google Analytics)
- [ ] Setup uptime monitoring
- [ ] Configure alerts

---

## 💡 Tips & Best Practices

### Untuk Admin:
1. **Regular Backups**: Export violation data secara berkala
2. **Clear Old Data**: Hapus recordings lama untuk free up storage
3. **Test Before Exam**: Selalu test quiz 1 hari sebelum ujian
4. **Backup URL**: Simpan Microsoft Form URL dengan aman
5. **Monitor Real-time**: Buka admin dashboard saat quiz berlangsung

### Untuk Peserta:
1. **Test Webcam**: Test webcam dulu sebelum quiz
2. **Stable Connection**: Gunakan WiFi, bukan mobile data
3. **Close Apps**: Tutup aplikasi tidak perlu
4. **Full Battery**: Atau hubungkan charger
5. **Quiet Place**: Cari tempat tenang untuk fokus

---

## 🎓 Learn More

- [Full Documentation](README.md)
- [Features List](FEATURES.md)
- [Deployment Guide](DEPLOYMENT.md)
- [React Docs](https://react.dev)
- [Vite Docs](https://vitejs.dev)

---

## 🆘 Need Help?

Jika ada pertanyaan:
1. Baca dokumentasi di `README.md`
2. Check `FEATURES.md` untuk list lengkap fitur
3. Check `DEPLOYMENT.md` untuk panduan deploy
4. Buka issue di GitHub
5. Hubungi tim SAQ Laboratory

---

**Happy Quizzing! 🎉**
