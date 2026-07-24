# CodeFolio - Developer Portfolio Builder

A full-stack, no-code portfolio builder with MongoDB Atlas integration, featuring 4 phases of development.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- MongoDB Atlas account (free tier available at https://www.mongodb.com/cloud/atlas)
- npm or yarn

### 1. MongoDB Atlas Setup

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for a free account
3. Create a new cluster (M0 free tier recommended)
4. Create a database user with a strong password
5. Add your IP address to the IP Whitelist
6. Get your connection string: `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>`

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file with MongoDB Atlas credentials
# Update MONGODB_URI with your connection string from MongoDB Atlas
# Example:
# MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/codefolio?retryWrites=true&w=majority
# MONGODB_DB=codefolio
# PORT=5000

# Start the backend server
npm run dev  # With auto-reload
# OR
npm start    # Regular start
```

The backend will:
- ✓ Connect to MongoDB Atlas
- ✓ Create necessary collections (users, messages)
- ✓ Seed sample user data
- ✓ Run on http://localhost:5000

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
# VITE_API_URL=http://localhost:5000

# Start the frontend dev server
npm run dev
```

Visit http://localhost:3000 in your browser.

---

## 📋 4 Phases Implementation

### Phase 1: Builder Dashboard (CMS)

**What it does:**
- Rich form interface for creating portfolios
- Live preview of portfolio as you type
- Manage profile info, projects, and skills
- Uses React Hook Form for state management

**Features:**
- ✅ Profile Information Form (name, bio, email, social links)
- ✅ Project Management (add/edit/delete projects)
- ✅ Skills Organization (categorized skill groups)
- ✅ Real-time live preview
- ✅ Save to MongoDB Atlas

**API Endpoints:**
```
POST   /api/users                          - Create/update user profile
GET    /api/users/:username                - Get user profile
POST   /api/users/:username/projects       - Add project
PUT    /api/users/:username/projects/:id   - Update project
DELETE /api/users/:username/projects/:id   - Delete project
POST   /api/users/:username/skills         - Save skills
GET    /api/users/:username/skills         - Get skills
```

**Data Structure:**
```javascript
{
  username: "alex",
  name: "Alex Morgan",
  email: "alex@example.com",
  bio: "Full-stack developer...",
  tagline: "Making thoughtful products",
  resumeUrl: "https://...",
  socialLinks: { github, linkedin, email },
  projects: [
    {
      title, description, techStack: [], 
      repoLink, liveLink, screenshot
    }
  ],
  skills: [
    { category: "Frontend", items: [] },
    { category: "Backend", items: [] }
  ],
  templateId: "minimalist",
  customDomain: "",
  isPremium: false
}
```

---

### Phase 2: Template Engine

**What it does:**
- Multiple portfolio templates (Minimalist, Cyberpunk, Corporate)
- Dynamic rendering based on selected template
- Real-time template switching in dashboard

**Available Templates:**
- ✨ **Minimalist**: Clean, simple design focused on content
- 🌐 **Cyberpunk**: Modern neon theme with purple accents
- 💼 **Corporate**: Professional business-oriented layout

**API Endpoints:**
```
GET    /api/templates                      - Get all available templates
PUT    /api/users/:username/template       - Update user's template choice
```

**Implementation:**
The template engine uses a mapping pattern:
```javascript
const PortfolioPreview = ({ data }) => {
  const templates = {
    minimalist: MinimalistLayout,
    cyberpunk: CyberpunkLayout,
    corporate: CorporateLayout
  };
  const Layout = templates[data.templateId];
  return <Layout data={data} />;
};
```

---

### Phase 3: Public Access & Routing

**What it does:**
- Public vanity URLs: `http://localhost:3000/username`
- SEO optimization with React Helmet
- Read-only portfolio view with contact form
- Dynamic meta tags for social sharing

**Features:**
- ✅ Vanity URL routing (`/:username`)
- ✅ SEO meta tags (title, description, og:*)
- ✅ Public portfolio view
- ✅ Contact form on public portfolios
- ✅ Messages stored in MongoDB

**API Endpoints:**
```
GET    /api/portfolio/:username            - Get public portfolio
POST   /api/contact                        - Send contact message
GET    /api/users/:username/messages       - Get received messages
PUT    /api/messages/:messageId/read       - Mark message as read
```

**Example URLs:**
- Dashboard: `http://localhost:3000/builder`
- Public Portfolio: `http://localhost:3000/alex`

---

### Phase 4: Premium Features

**What it does:**
- Custom domain mapping for portfolios
- Contact message management
- Premium feature flags
- Email notifications (Nodemailer/SendGrid)

**Features:**
- 🔒 Custom domain routing (premium only)
- 📧 Contact form with email notifications
- 💬 Message inbox for portfolio owners
- 🔐 Premium user flags

**API Endpoints:**
```
PUT    /api/users/:username/custom-domain  - Set custom domain (premium)
GET    /api/portfolio/domain/:domain       - Get portfolio by domain
POST   /api/contact                        - Send message to portfolio owner
```

**Email Configuration:**
To enable email notifications, set these environment variables:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

**Premium Feature Example:**
```javascript
// Update custom domain
PUT /api/users/alex/custom-domain
{
  "customDomain": "alex.dev"
}

// Access portfolio by domain
GET /api/portfolio/domain/alex.dev
```

---

## 🗂️ Project Structure

```
Portfolio project/
├── backend/
│   ├── server.js              # Express server with all 4 phases
│   ├── package.json           # Backend dependencies
│   ├── .env                   # MongoDB & SMTP config
│   └── .env.example           # Template
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # All 4 phases in one file
│   │   ├── main.jsx           # React entry point
│   │   └── index.css          # Styled components
│   ├── package.json           # Frontend dependencies
│   ├── vite.config.js         # Vite configuration
│   ├── .env                   # API URL config
│   └── index.html
```

---

## 🔑 Key Technologies

**Backend:**
- Express.js - Web server
- MongoDB - Database
- Nodemailer - Email sending
- CORS - Cross-origin handling

**Frontend:**
- React 18 - UI framework
- React Router - Client-side routing
- React Hook Form - Form management
- React Helmet - SEO meta tags
- Vite - Build tool

---

## 📡 API Examples

### Create/Update User Profile
```bash
POST http://localhost:5000/api/users
{
  "username": "alex",
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "bio": "Full-stack developer...",
  "tagline": "Making thoughtful products",
  "resumeUrl": "https://...",
  "socialLinks": {
    "github": "https://github.com/alex",
    "linkedin": "https://linkedin.com/in/alex",
    "email": "alex@example.com"
  }
}
```

### Add a Project
```bash
POST http://localhost:5000/api/users/alex/projects
{
  "title": "CodeFolio CMS",
  "description": "Portfolio builder for developers",
  "techStack": ["React", "Node.js", "MongoDB"],
  "repoLink": "https://github.com/alex/codefolio",
  "liveLink": "https://codefolio.dev",
  "screenshot": "https://..."
}
```

### Send Contact Message
```bash
POST http://localhost:5000/api/contact
{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "I'm interested in hiring you!",
  "recipientUsername": "alex"
}
```

### Get Public Portfolio
```bash
GET http://localhost:5000/api/portfolio/alex
```

---

## 🌐 Deployment

### Deploy Backend (Heroku, Railway, Render)

1. Push code to GitHub
2. Connect repository to deployment platform
3. Set environment variables (MONGODB_URI, MONGODB_DB)
4. Deploy!

### Deploy Frontend (Vercel, Netlify)

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy the `dist` folder to Vercel/Netlify

3. Set environment variable:
   ```
   VITE_API_URL=https://your-backend-url.com
   ```

---

## 🧪 Testing

### Test the Full Flow:

1. **Phase 1**: Go to `/builder`, fill in profile form, save
2. **Phase 2**: Switch templates in builder, see preview update
3. **Phase 3**: Visit `/alex` to see public portfolio
4. **Phase 4**: Send a contact message from public portfolio

### Check MongoDB:

```javascript
// In MongoDB Atlas Data Explorer
db.users.find()        // See all users
db.messages.find()     // See all messages
```

---

## 🐛 Troubleshooting

**MongoDB Connection Error:**
- Check your IP is whitelisted in Atlas
- Verify MONGODB_URI is correct
- Ensure password doesn't have special characters (URL encode them)

**Frontend can't reach backend:**
- Ensure backend is running on port 5000
- Check VITE_API_URL in frontend/.env
- Check CORS is enabled in backend

**No sample data in MongoDB:**
- Delete and recreate cluster, or
- Manually insert sample data, or
- Create a new user via the dashboard

---

## 📚 Learning Resources

- MongoDB Docs: https://docs.mongodb.com/
- Express Docs: https://expressjs.com/
- React Docs: https://react.dev/
- React Hook Form: https://react-hook-form.com/

---

## 📝 Notes

- All data is stored in MongoDB Atlas (no in-memory fallback in production)
- Email functionality requires SMTP configuration
- Custom domains (Phase 4) work locally with `/api/portfolio/domain/:domain`
- For production custom domains, use reverse proxy/DNS mapping

---

## ✨ Next Steps

1. ✅ Install dependencies
2. ✅ Set up MongoDB Atlas
3. ✅ Configure .env files
4. ✅ Start backend: `npm run dev`
5. ✅ Start frontend: `npm run dev`
6. ✅ Go to http://localhost:3000 and build your portfolio!

Happy coding! 🚀
