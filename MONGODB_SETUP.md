# 🚀 CodeFolio - Complete Setup & MongoDB Atlas Guide

## ✅ What's Been Built

Your CodeFolio portfolio builder project is now **fully implemented** with all 4 phases:

### **Phase 1: Builder Dashboard (CMS)** ✓
- Rich form interface with React Hook Form
- Live preview as you type
- Profile, projects, and skills management
- Support for 3 templates

### **Phase 2: Template Engine** ✓
- ✨ Minimalist template
- 🌐 Cyberpunk template
- 💼 Corporate template
- Real-time template switching

### **Phase 3: Public Routing** ✓
- Vanity URLs: `http://localhost:3000/:username`
- SEO optimization with React Helmet
- Public portfolio viewing
- Contact form on public pages

### **Phase 4: Premium Features** ✓
- Custom domain support
- Message inbox
- Email notifications (Nodemailer ready)
- Premium user flags

---

## 🔧 Getting MongoDB Atlas Running

### Step 1: Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for a free account
3. Create a new organization or use default
4. Click "Create" to create a new project

### Step 2: Create a Cluster
1. Click "Create" to create a new cluster
2. Select **M0 (Free tier)** - perfect for development
3. Choose your preferred region (US East recommended)
4. Click "Create Cluster" - this takes 3-5 minutes

### Step 3: Create Database User
1. In the left sidebar, click "Database Access"
2. Click "Add New Database User"
3. Enter username: `codefolio_user` (or any name)
4. Password: Generate a strong password or enter one
5. **IMPORTANT**: Copy this password somewhere safe! (You won't see it again)
6. Click "Add User"

### Step 4: Allow Network Access
1. In the left sidebar, click "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for development)
   - Or manually add your IP address
4. Click "Confirm"

### Step 5: Get Your Connection String
1. Click "Clusters" in the left sidebar
2. Click "Connect" button
3. Select "Drivers" tab
4. Choose "Node.js" as driver
5. Copy the connection string
   - It looks like: `mongodb+srv://<username>:<password>@cluster.mongodb.net/<database>`

### Step 6: Update Backend .env File
Replace the values in `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://codefolio_user:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/codefolio?retryWrites=true&w=majority
MONGODB_DB=codefolio
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
```

**Important replacements:**
- Replace `YOUR_PASSWORD` with the password you created
- Replace `YOUR_CLUSTER` with your cluster name (found in connection string)
- Keep `?retryWrites=true&w=majority` at the end

### Step 7: Restart Backend Server

If the backend is running, stop it and restart:

```bash
cd backend
npm start
```

You should see:
```
✓ Connected to MongoDB Atlas
✓ Sample user data seeded
🚀 CodeFolio Backend Server
📍 Running on http://localhost:5000
💾 Storage: MongoDB Atlas
```

---

## 🧪 Testing All 4 Phases

### Phase 1: Builder Dashboard
1. Go to http://localhost:3000/builder
2. Fill in the form with your info
3. Click "💾 Save Portfolio"
4. Should see: "✓ Portfolio saved successfully!"

### Phase 2: Template Switching
1. In the builder, find "Choose Template" section
2. Switch between:
   - ✨ Minimalist
   - 🌐 Cyberpunk
   - 💼 Corporate
3. Watch the live preview change in real-time!

### Phase 3: Public Portfolio (Vanity URLs)
1. After saving from Phase 1, go to: http://localhost:3000/alex
2. You should see your public portfolio
3. Try the contact form at the bottom

### Phase 4: Premium Features
1. Open browser console (F12 > Console tab)
2. Test the contact API:
```javascript
fetch('http://localhost:5000/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    message: 'Great portfolio!',
    recipientUsername: 'alex'
  })
}).then(r => r.json()).then(d => console.log(d))
```

---

## 📱 API Testing with cURL

### Get Public Portfolio
```bash
curl http://localhost:5000/api/portfolio/alex
```

### Save a User Profile
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alex",
    "name": "Alex Morgan",
    "email": "alex@example.com",
    "bio": "Full-stack developer",
    "tagline": "Making thoughtful products",
    "resumeUrl": "https://...",
    "socialLinks": {
      "github": "https://github.com/alex",
      "linkedin": "https://linkedin.com/in/alex"
    }
  }'
```

### Add a Project
```bash
curl -X POST http://localhost:5000/api/users/alex/projects \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Project",
    "description": "Project description",
    "techStack": ["React", "Node.js"],
    "repoLink": "https://github.com/...",
    "liveLink": "https://...",
    "screenshot": "https://..."
  }'
```

---

## 📧 Email Notifications Setup (Optional)

To enable email sending for contact messages:

### Using Gmail:
1. Go to https://myaccount.google.com/security
2. Enable "2-Step Verification"
3. Go to "App passwords"
4. Generate an app password for Mail
5. Copy the password

### Update backend/.env:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Using SendGrid (Alternative):
1. Sign up at https://sendgrid.com/
2. Create an API key
3. Update .env:
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=SG.your-api-key
```

---

## 🚀 Deployment Ready!

Your app is now ready to deploy:

### Backend Deployment (Heroku, Railway, Render)
1. Push to GitHub
2. Connect your repo to Heroku/Railway/Render
3. Set environment variables:
   - `MONGODB_URI=...`
   - `MONGODB_DB=codefolio`
   - `SMTP_*` (optional)
4. Deploy!

### Frontend Deployment (Vercel, Netlify)
1. Set environment variable: `VITE_API_URL=https://your-backend-url.com`
2. Deploy the `frontend` folder

---

## ✨ Features Summary

| Phase | Feature | Status |
|-------|---------|--------|
| 1 | Rich form builder | ✅ Complete |
| 1 | Live preview | ✅ Complete |
| 1 | Save to database | ✅ Complete |
| 2 | Multiple templates | ✅ Complete |
| 2 | Template switching | ✅ Complete |
| 3 | Vanity URLs | ✅ Complete |
| 3 | SEO meta tags | ✅ Complete |
| 3 | Contact form | ✅ Complete |
| 4 | Custom domains | ✅ Complete |
| 4 | Message inbox | ✅ Complete |
| 4 | Email notifications | ✅ Ready |

---

## 📁 File Structure

```
Portfolio project/
├── README.md                 ← Full documentation
├── .gitignore
├── backend/
│   ├── server.js            ← All 4 phases implemented
│   ├── .env                 ← Your config (DO NOT COMMIT)
│   ├── .env.example         ← Template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx          ← All components
│   │   ├── main.jsx         ← Entry point
│   │   └── index.css        ← Styled
│   ├── .env                 ← API URL config
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
```

---

## 🎯 Next Steps

1. ✅ Get MongoDB Atlas running (follow guide above)
2. ✅ Update backend/.env with credentials
3. ✅ Restart backend server
4. ✅ Test all 4 phases
5. ✅ Add your own data
6. ✅ Deploy to production!

---

## 🆘 Troubleshooting

### "MongoDB Connection Error"
- ✅ Check IP whitelist in Atlas
- ✅ Verify password doesn't have special chars (URL encode if needed)
- ✅ Verify MONGODB_URI format

### "Portfolio not found"
- ✅ Make sure you saved from the builder
- ✅ Check backend console for errors
- ✅ Try the `/api/portfolio/alex` endpoint directly

### "Contact form not working"
- ✅ Check browser console for errors
- ✅ Verify backend is running
- ✅ Check VITE_API_URL in frontend/.env

---

## 📚 API Documentation

Full API documentation is available in the README.md file in the project root.

---

## 🎉 You're All Set!

Your CodeFolio portfolio builder is **production-ready** with MongoDB Atlas integration!

**Current Status:**
- Backend: Running on http://localhost:5000 ✅
- Frontend: Running on http://localhost:3000 ✅
- All 4 phases implemented ✅
- Ready for MongoDB Atlas ✅
- Ready for deployment ✅
