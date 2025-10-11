# 🚀 Panduan Deployment SAQ Lab Quiz Platform

## Deployment ke Production

### Option 1: Vercel (Recommended - Gratis & Mudah)

1. **Push ke GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SAQ Lab Quiz Platform"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Deploy ke Vercel**
   - Buka [vercel.com](https://vercel.com)
   - Sign in dengan GitHub
   - Click "New Project"
   - Import repository Anda
   - Vercel akan auto-detect Vite config
   - Click "Deploy"
   - Done! Website live dalam 2 menit

3. **Custom Domain (Optional)**
   - Di Vercel dashboard, masuk ke Settings > Domains
   - Tambahkan custom domain (misal: quiz.saqlab.com)
   - Update DNS records sesuai instruksi

### Option 2: Netlify

1. **Push ke GitHub** (sama seperti di atas)

2. **Deploy ke Netlify**
   - Buka [netlify.com](https://netlify.com)
   - Sign in dengan GitHub
   - Click "New site from Git"
   - Pilih repository
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `dist`
   - Click "Deploy site"

### Option 3: GitHub Pages

1. **Install gh-pages**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Update package.json**
   ```json
   {
     "homepage": "https://<username>.github.io/<repo-name>",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     }
   }
   ```

3. **Update vite.config.js**
   ```javascript
   export default defineConfig({
     base: '/<repo-name>/',
     plugins: [react()],
   })
   ```

4. **Deploy**
   ```bash
   npm run deploy
   ```

### Option 4: Self-Hosted (VPS/Server)

1. **Build project**
   ```bash
   npm run build
   ```

2. **Upload dist folder** ke server Anda

3. **Nginx Config**
   ```nginx
   server {
       listen 80;
       server_name quiz.saqlab.com;
       root /var/www/saq-quiz/dist;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }

       # Enable gzip
       gzip on;
       gzip_types text/css application/javascript application/json;
   }
   ```

4. **SSL dengan Let's Encrypt**
   ```bash
   sudo certbot --nginx -d quiz.saqlab.com
   ```

## Backend Integration (Untuk Webcam Recording)

### Setup Backend API

#### Option A: Node.js + Express

1. **Create backend folder**
   ```bash
   mkdir backend && cd backend
   npm init -y
   npm install express multer aws-sdk cors dotenv
   ```

2. **Create server.js**
   ```javascript
   const express = require('express')
   const multer = require('multer')
   const AWS = require('aws-sdk')
   const cors = require('cors')
   require('dotenv').config()

   const app = express()
   app.use(cors())
   app.use(express.json())

   // Configure AWS S3
   const s3 = new AWS.S3({
     accessKeyId: process.env.AWS_ACCESS_KEY,
     secretAccessKey: process.env.AWS_SECRET_KEY,
     region: process.env.AWS_REGION
   })

   // Multer config
   const upload = multer({ storage: multer.memoryStorage() })

   // Upload endpoint
   app.post('/api/quiz/recordings', upload.single('video'), async (req, res) => {
     try {
       const { userId, quizId, timestamp } = req.body
       const file = req.file

       // Upload to S3
       const params = {
         Bucket: process.env.S3_BUCKET,
         Key: `recordings/${userId}/${Date.now()}.webm`,
         Body: file.buffer,
         ContentType: 'video/webm'
       }

       const result = await s3.upload(params).promise()

       // TODO: Save to database
       // await db.recordings.create({
       //   userId, quizId, timestamp,
       //   videoUrl: result.Location
       // })

       res.json({ 
         success: true, 
         url: result.Location 
       })
     } catch (error) {
       console.error(error)
       res.status(500).json({ error: 'Upload failed' })
     }
   })

   // Get recordings
   app.get('/api/quiz/recordings/:userId', async (req, res) => {
     try {
       const { userId } = req.params
       
       // TODO: Fetch from database
       // const recordings = await db.recordings.findAll({ 
       //   where: { userId } 
       // })
       
       res.json({ recordings: [] })
     } catch (error) {
       res.status(500).json({ error: 'Fetch failed' })
     }
   })

   const PORT = process.env.PORT || 5000
   app.listen(PORT, () => {
     console.log(`Server running on port ${PORT}`)
   })
   ```

3. **Create .env**
   ```
   AWS_ACCESS_KEY=your_access_key
   AWS_SECRET_KEY=your_secret_key
   AWS_REGION=us-east-1
   S3_BUCKET=saq-quiz-recordings
   PORT=5000
   ```

4. **Run backend**
   ```bash
   node server.js
   ```

#### Option B: Python + Flask

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import boto3
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

s3 = boto3.client('s3',
    aws_access_key_id=os.getenv('AWS_ACCESS_KEY'),
    aws_secret_access_key=os.getenv('AWS_SECRET_KEY'),
    region_name=os.getenv('AWS_REGION')
)

@app.route('/api/quiz/recordings', methods=['POST'])
def upload_recording():
    try:
        video = request.files['video']
        user_id = request.form['userId']
        quiz_id = request.form['quizId']
        
        filename = f"recordings/{user_id}/{datetime.now().timestamp()}.webm"
        
        s3.upload_fileobj(
            video,
            os.getenv('S3_BUCKET'),
            filename,
            ExtraArgs={'ContentType': 'video/webm'}
        )
        
        url = f"https://{os.getenv('S3_BUCKET')}.s3.amazonaws.com/{filename}"
        
        return jsonify({'success': True, 'url': url})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)
```

### Update Frontend untuk Upload

Edit `src/pages/QuizPage.jsx`:

```javascript
// Tambahkan di dalam startRecording function
mediaRecorder.onstop = async () => {
  const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' })
  
  // Upload ke server
  await uploadToServer(blob)
  
  recordedChunksRef.current = []
}

// Tambahkan function baru
const uploadToServer = async (blob) => {
  const formData = new FormData()
  formData.append('video', blob, 'recording.webm')
  formData.append('userId', 'USER_ID_HERE') // Get from auth
  formData.append('quizId', 'QUIZ_ID_HERE')
  formData.append('timestamp', new Date().toISOString())
  
  try {
    const response = await fetch('http://localhost:5000/api/quiz/recordings', {
      method: 'POST',
      body: formData
    })
    
    const data = await response.json()
    console.log('Uploaded:', data.url)
  } catch (error) {
    console.error('Upload error:', error)
  }
}
```

## Environment Variables

### Development (.env.development)
```
VITE_API_URL=http://localhost:5000
VITE_ENABLE_RECORDING=true
```

### Production (.env.production)
```
VITE_API_URL=https://api.saqlab.com
VITE_ENABLE_RECORDING=true
```

## Security Checklist

- [ ] Implement user authentication
- [ ] Add CORS whitelist untuk production domain
- [ ] Encrypt sensitive data
- [ ] Rate limiting untuk API
- [ ] Input validation & sanitization
- [ ] HTTPS only (no HTTP)
- [ ] Secure headers (CSP, HSTS, etc.)
- [ ] Regular security audits

## Performance Optimization

1. **Enable compression**
   - Nginx: gzip
   - CDN: Cloudflare, AWS CloudFront

2. **Lazy loading**
   - Images
   - Routes
   - Components

3. **Code splitting**
   ```javascript
   const AdminPage = lazy(() => import('./pages/AdminPage'))
   ```

4. **CDN untuk static assets**

## Monitoring & Analytics

1. **Google Analytics**
   - Track page views
   - User behavior
   - Quiz completion rate

2. **Sentry** (Error tracking)
   ```bash
   npm install @sentry/react
   ```

3. **LogRocket** (Session replay)

## Maintenance

### Regular Tasks
- Update dependencies monthly
- Backup database weekly
- Monitor storage usage
- Review error logs
- Check API rate limits

### Updates
```bash
# Check outdated packages
npm outdated

# Update all
npm update

# Update specific package
npm install react@latest
```

## Support

Jika ada masalah saat deployment:
1. Check browser console untuk errors
2. Check network tab untuk failed requests
3. Verify environment variables
4. Test di local dulu sebelum deploy
5. Check server logs

---

Happy Deploying! 🚀
