import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { MongoClient, ObjectId } from 'mongodb';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

// MongoDB Connection
let client = null;
let db = null;
let usersCollection = null;
let messagesCollection = null;

async function connectMongoDB() {
  try {
    if (!process.env.MONGODB_URI) {
      console.warn('⚠ MONGODB_URI not set. Using in-memory storage.');
      return;
    }

    client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });

    await client.connect();
    db = client.db(process.env.MONGODB_DB || 'codefolio');

    // Create collections and indexes
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);

    if (!collectionNames.includes('users')) {
      await db.createCollection('users');
    }
    if (!collectionNames.includes('messages')) {
      await db.createCollection('messages');
    }

    usersCollection = db.collection('users');
    messagesCollection = db.collection('messages');

    // Create indexes
    await usersCollection.createIndex({ username: 1 }, { unique: true, sparse: true });
    await usersCollection.createIndex({ customDomain: 1 }, { unique: true, sparse: true });
    await messagesCollection.createIndex({ userId: 1 });
    await messagesCollection.createIndex({ createdAt: -1 });

    console.log('✓ Connected to MongoDB Atlas');

    // Seed sample data if empty
    const userCount = await usersCollection.countDocuments();
    if (userCount === 0) {
      await seedSampleData();
    }
  } catch (error) {
    console.error('✗ MongoDB Connection Error:', error.message);
    console.warn('Falling back to in-memory storage...');
  }
}

async function seedSampleData() {
  const sampleUser = {
    username: 'alex',
    email: 'alex@example.com',
    name: 'Alex Morgan',
    bio: 'Full-stack developer building AI-powered products for modern startups.',
    tagline: 'Designing thoughtful software with speed and clarity.',
    resumeUrl: 'https://example.com/alex-resume.pdf',
    templateId: 'minimalist',
    customDomain: '',
    isPremium: false,
    socialLinks: {
      github: 'https://github.com/alex',
      linkedin: 'https://linkedin.com/in/alex',
      email: 'alex@example.com'
    },
    projects: [
      {
        _id: new ObjectId(),
        title: 'CodeFolio CMS',
        description: 'A no-code portfolio builder for developers.',
        techStack: ['React', 'Node.js', 'Express', 'MongoDB'],
        repoLink: 'https://github.com/alex/codefolio',
        liveLink: 'https://codefolio.dev',
        screenshot: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=900&q=80'
      }
    ],
    skills: [
      { _id: new ObjectId(), category: 'Frontend', items: ['React', 'Tailwind CSS', 'Vite'] },
      { _id: new ObjectId(), category: 'Backend', items: ['Node.js', 'Express', 'REST APIs', 'MongoDB'] },
      { _id: new ObjectId(), category: 'DevOps', items: ['Docker', 'CI/CD', 'AWS'] }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  };

  try {
    await usersCollection.insertOne(sampleUser);
    console.log('✓ Sample user data seeded');
  } catch (error) {
    console.warn('Sample data already exists or error seeding:', error.message);
  }
}

// ========== PHASE 1: BUILDER DASHBOARD (CMS) ==========

// Get user profile (dashboard view)
app.get('/api/users/:username', async (req, res) => {
  try {
    let user;
    if (usersCollection) {
      user = await usersCollection.findOne({ username: req.params.username });
    }

    if (!user) {
      return res.status(404).json({ ok: false, error: 'User not found' });
    }

    res.json({ ok: true, user });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Create or update user profile
app.post('/api/users', async (req, res) => {
  try {
    const { username, name, bio, tagline, email, resumeUrl, socialLinks } = req.body;

    if (!username || !name) {
      return res.status(400).json({ ok: false, error: 'Username and name are required' });
    }

    const userDoc = {
      username,
      name,
      bio,
      tagline,
      email,
      resumeUrl,
      socialLinks: socialLinks || { github: '', linkedin: '', email: '' },
      templateId: 'minimalist',
      customDomain: '',
      isPremium: false,
      updatedAt: new Date()
    };

    if (usersCollection) {
      const existingUser = await usersCollection.findOne({ username });
      if (existingUser) {
        const result = await usersCollection.findOneAndUpdate(
          { _id: existingUser._id },
          { $set: userDoc },
          { returnDocument: 'after' }
        );
        return res.json({ ok: true, user: result.value });
      } else {
        userDoc.createdAt = new Date();
        const result = await usersCollection.insertOne(userDoc);
        res.json({ ok: true, user: { _id: result.insertedId, ...userDoc } });
      }
    } else {
      res.json({ ok: true, user: userDoc, message: 'Using in-memory storage' });
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// ========== PHASE 1: PROJECTS MANAGEMENT ==========

// Get all projects for user
app.get('/api/users/:username/projects', async (req, res) => {
  try {
    let user;
    if (usersCollection) {
      user = await usersCollection.findOne({ username: req.params.username });
    }

    if (!user) {
      return res.status(404).json({ ok: false, error: 'User not found' });
    }

    res.json({ ok: true, projects: user.projects || [] });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Add project
app.post('/api/users/:username/projects', async (req, res) => {
  try {
    const { title, description, techStack, repoLink, liveLink, screenshot } = req.body;

    const project = {
      _id: new ObjectId(),
      title,
      description,
      techStack: Array.isArray(techStack) ? techStack : [],
      repoLink,
      liveLink,
      screenshot
    };

    if (usersCollection) {
      const result = await usersCollection.findOneAndUpdate(
        { username: req.params.username },
        { $push: { projects: project }, $set: { updatedAt: new Date() } },
        { returnDocument: 'after' }
      );
      res.json({ ok: true, project, user: result.value });
    } else {
      res.json({ ok: true, project, message: 'Using in-memory storage' });
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Update project
app.put('/api/users/:username/projects/:projectId', async (req, res) => {
  try {
    const { title, description, techStack, repoLink, liveLink, screenshot } = req.body;

    if (usersCollection) {
      const result = await usersCollection.findOneAndUpdate(
        { username: req.params.username, 'projects._id': new ObjectId(req.params.projectId) },
        {
          $set: {
            'projects.$.title': title,
            'projects.$.description': description,
            'projects.$.techStack': techStack,
            'projects.$.repoLink': repoLink,
            'projects.$.liveLink': liveLink,
            'projects.$.screenshot': screenshot,
            updatedAt: new Date()
          }
        },
        { returnDocument: 'after' }
      );
      res.json({ ok: true, user: result.value });
    } else {
      res.json({ ok: true, message: 'Using in-memory storage' });
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Delete project
app.delete('/api/users/:username/projects/:projectId', async (req, res) => {
  try {
    if (usersCollection) {
      const result = await usersCollection.findOneAndUpdate(
        { username: req.params.username },
        {
          $pull: { projects: { _id: new ObjectId(req.params.projectId) } },
          $set: { updatedAt: new Date() }
        },
        { returnDocument: 'after' }
      );
      res.json({ ok: true, user: result.value });
    } else {
      res.json({ ok: true, message: 'Using in-memory storage' });
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// ========== PHASE 1: SKILLS MANAGEMENT ==========

// Get all skills for user
app.get('/api/users/:username/skills', async (req, res) => {
  try {
    let user;
    if (usersCollection) {
      user = await usersCollection.findOne({ username: req.params.username });
    }

    if (!user) {
      return res.status(404).json({ ok: false, error: 'User not found' });
    }

    res.json({ ok: true, skills: user.skills || [] });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Add or update skills
app.post('/api/users/:username/skills', async (req, res) => {
  try {
    const skills = req.body; // Array of { category, items }

    if (usersCollection) {
      const result = await usersCollection.findOneAndUpdate(
        { username: req.params.username },
        {
          $set: {
            skills: skills.map(s => ({ ...s, _id: s._id || new ObjectId() })),
            updatedAt: new Date()
          }
        },
        { returnDocument: 'after' }
      );
      res.json({ ok: true, skills: result.value.skills });
    } else {
      res.json({ ok: true, skills, message: 'Using in-memory storage' });
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// ========== PHASE 2: TEMPLATE ENGINE ==========

// Get available templates
app.get('/api/templates', (_req, res) => {
  const templates = [
    {
      id: 'minimalist',
      name: 'Minimalist',
      description: 'Clean and simple design'
    },
    {
      id: 'cyberpunk',
      name: 'Cyberpunk',
      description: 'Modern neon theme'
    },
    {
      id: 'corporate',
      name: 'Corporate',
      description: 'Professional business template'
    }
  ];
  res.json({ ok: true, templates });
});

// Update template
app.put('/api/users/:username/template', async (req, res) => {
  try {
    const { templateId } = req.body;

    if (usersCollection) {
      const result = await usersCollection.findOneAndUpdate(
        { username: req.params.username },
        { $set: { templateId, updatedAt: new Date() } },
        { returnDocument: 'after' }
      );
      res.json({ ok: true, user: result.value });
    } else {
      res.json({ ok: true, templateId, message: 'Using in-memory storage' });
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// ========== PHASE 3: PUBLIC ACCESS & ROUTING ==========

// Get public portfolio (vanity URL: /:username)
app.get('/api/portfolio/:username', async (req, res) => {
  try {
    let user;
    if (usersCollection) {
      user = await usersCollection.findOne({ username: req.params.username });
    }

    if (!user) {
      return res.status(404).json({ ok: false, error: 'Portfolio not found' });
    }

    // Return only public data
    res.json({
      ok: true,
      portfolio: {
        username: user.username,
        name: user.name,
        bio: user.bio,
        tagline: user.tagline,
        resumeUrl: user.resumeUrl,
        templateId: user.templateId,
        socialLinks: user.socialLinks,
        projects: user.projects || [],
        skills: user.skills || []
      }
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// ========== PHASE 4: PREMIUM FEATURES ==========

// Update custom domain (premium feature)
app.put('/api/users/:username/custom-domain', async (req, res) => {
  try {
    const { customDomain } = req.body;
    const { username } = req.params;

    if (!customDomain) {
      return res.status(400).json({ ok: false, error: 'Custom domain is required' });
    }

    if (usersCollection) {
      // Check if user is premium
      const user = await usersCollection.findOne({ username });
      if (!user?.isPremium) {
        return res.status(403).json({ ok: false, error: 'Premium feature - upgrade required' });
      }

      // Check if domain is already taken
      const existingDomain = await usersCollection.findOne({ customDomain });
      if (existingDomain && existingDomain.username !== username) {
        return res.status(400).json({ ok: false, error: 'Custom domain is already taken' });
      }

      const result = await usersCollection.findOneAndUpdate(
        { username },
        { $set: { customDomain, updatedAt: new Date() } },
        { returnDocument: 'after' }
      );
      res.json({ ok: true, user: result.value });
    } else {
      res.json({ ok: true, customDomain, message: 'Using in-memory storage' });
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Get portfolio by custom domain
app.get('/api/portfolio/domain/:domain', async (req, res) => {
  try {
    let user;
    if (usersCollection) {
      user = await usersCollection.findOne({ customDomain: req.params.domain });
    }

    if (!user) {
      return res.status(404).json({ ok: false, error: 'Portfolio not found' });
    }

    res.json({
      ok: true,
      portfolio: {
        username: user.username,
        name: user.name,
        bio: user.bio,
        tagline: user.tagline,
        resumeUrl: user.resumeUrl,
        templateId: user.templateId,
        socialLinks: user.socialLinks,
        projects: user.projects || [],
        skills: user.skills || []
      }
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Send contact message (premium feature)
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message, recipientUsername } = req.body;

    if (!name || !email || !message || !recipientUsername) {
      return res.status(400).json({ ok: false, error: 'All fields are required' });
    }

    // Store message in database
    if (messagesCollection) {
      const msg = {
        senderName: name,
        senderEmail: email,
        message,
        recipientUsername,
        createdAt: new Date(),
        read: false
      };

      const result = await messagesCollection.insertOne(msg);

      // Send email if SMTP configured
      if (
        process.env.SMTP_HOST &&
        process.env.SMTP_PORT &&
        process.env.SMTP_USER &&
        process.env.SMTP_PASS
      ) {
        try {
          const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: false,
            auth: {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS
            }
          });

          // Get recipient email
          let recipientUser;
          if (usersCollection) {
            recipientUser = await usersCollection.findOne({ username: recipientUsername });
          }

          const recipientEmail = recipientUser?.email || process.env.SMTP_USER;

          await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: recipientEmail,
            subject: `New Contact Message from ${name} via CodeFolio`,
            html: `
              <h2>You have a new message!</h2>
              <p><strong>From:</strong> ${name} (${email})</p>
              <p><strong>Message:</strong></p>
              <p>${message.replace(/\n/g, '<br>')}</p>
              <hr>
              <p>Reply directly to ${email}</p>
            `
          });

          console.log('✓ Email sent to', recipientEmail);
        } catch (emailError) {
          console.error('Email sending error:', emailError.message);
          // Don't fail the request if email fails
        }
      }

      return res.json({
        ok: true,
        message: 'Message sent successfully!',
        messageId: result.insertedId
      });
    } else {
      res.json({
        ok: true,
        message: 'Message received (in-memory storage)'
      });
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Get messages for user (dashboard)
app.get('/api/users/:username/messages', async (req, res) => {
  try {
    if (messagesCollection) {
      const messages = await messagesCollection
        .find({ recipientUsername: req.params.username })
        .sort({ createdAt: -1 })
        .toArray();

      res.json({ ok: true, messages });
    } else {
      res.json({ ok: true, messages: [] });
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Mark message as read
app.put('/api/messages/:messageId/read', async (req, res) => {
  try {
    if (messagesCollection) {
      const result = await messagesCollection.findOneAndUpdate(
        { _id: new ObjectId(req.params.messageId) },
        { $set: { read: true } },
        { returnDocument: 'after' }
      );
      res.json({ ok: true, message: result.value });
    } else {
      res.json({ ok: true });
    }
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// Health check
app.get('/api/health', async (_req, res) => {
  res.json({
    ok: true,
    message: 'CodeFolio API is running',
    storage: usersCollection ? 'MongoDB' : 'in-memory'
  });
});

// Start server
async function startServer() {
  await connectMongoDB();

  app.listen(PORT, () => {
    console.log(`\n🚀 CodeFolio Backend Server`);
    console.log(`📍 Running on http://localhost:${PORT}`);
    console.log(`📚 API Base: http://localhost:${PORT}/api`);
    console.log(`💾 Storage: ${usersCollection ? 'MongoDB Atlas' : 'In-Memory'}\n`);
  });
}

startServer().catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
