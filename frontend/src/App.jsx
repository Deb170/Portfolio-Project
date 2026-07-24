import { useEffect, useState } from 'react';
import { Routes, Route, Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useFieldArray, useForm } from 'react-hook-form';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ========== PHASE 1: BUILDER DASHBOARD (CMS) ==========

function Dashboard() {
  const { register, handleSubmit, control, watch, reset } = useForm({
    defaultValues: {
      username: 'alex',
      name: 'Alex Morgan',
      email: 'alex@example.com',
      bio: 'Full-stack developer building AI-powered products for modern startups.',
      tagline: 'Designing thoughtful software with speed and clarity.',
      resumeUrl: 'https://example.com/alex-resume.pdf',
      templateId: 'minimalist',
      customDomain: '',
      socialLinks: {
        github: 'https://github.com/alex',
        linkedin: 'https://linkedin.com/in/alex',
        email: 'alex@example.com'
      },
      projects: [
        {
          title: 'CodeFolio CMS',
          description: 'A no-code portfolio builder for developers.',
          techStack: 'React, Node.js, Express, MongoDB',
          repoLink: 'https://github.com/alex/codefolio',
          liveLink: 'https://codefolio.dev',
          screenshot: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=900&q=80'
        }
      ],
      skills: [
        { category: 'Frontend', items: 'React, Tailwind CSS, Vite' },
        { category: 'Backend', items: 'Node.js, Express, REST APIs, MongoDB' },
        { category: 'DevOps', items: 'Docker, CI/CD, AWS' }
      ]
    }
  });

  const { fields: projectFields, append: appendProject, remove: removeProject } = useFieldArray({ 
    control, 
    name: 'projects' 
  });
  const { fields: skillFields, append: appendSkill, remove: removeSkill } = useFieldArray({ 
    control, 
    name: 'skills' 
  });
  
  const formData = watch();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Load user data from API on mount
    const loadUserData = async () => {
      try {
        const res = await fetch(`${API_URL}/api/users/alex`);
        const data = await res.json();
        if (data.ok) {
          reset({
            username: data.user.username,
            name: data.user.name,
            email: data.user.email || '',
            bio: data.user.bio,
            tagline: data.user.tagline,
            resumeUrl: data.user.resumeUrl,
            templateId: data.user.templateId,
            socialLinks: data.user.socialLinks,
            projects: data.user.projects || [],
            skills: data.user.skills || [],
            customDomain: data.user.customDomain || ''
          });
        }
      } catch (error) {
        console.error('Failed to load user:', error);
      }
    };
    loadUserData();
  }, [reset]);

  const onSubmit = async (data) => {
    setLoading(true);
    setMessage('');
    
    try {
      // Save user profile
      const profileRes = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: data.username,
          name: data.name,
          email: data.email,
          bio: data.bio,
          tagline: data.tagline,
          resumeUrl: data.resumeUrl,
          socialLinks: data.socialLinks
        })
      });
      const profileResult = await profileRes.json();
      
      if (!profileResult.ok) throw new Error(profileResult.error);

      // Save projects
      const projectsRes = await fetch(`${API_URL}/api/users/${data.username}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify((data.projects || []).map(p => {
          const techStack = Array.isArray(p.techStack) 
            ? p.techStack 
            : (p.techStack || '').split(',').map(t => t.trim()).filter(Boolean);
          return {
            title: p.title,
            description: p.description,
            techStack,
            repoLink: p.repoLink,
            liveLink: p.liveLink,
            screenshot: p.screenshot
          };
        }))
      });
      
      // Save skills
      const skillsRes = await fetch(`${API_URL}/api/users/${data.username}/skills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify((data.skills || []).map(s => {
          const items = Array.isArray(s.items) 
            ? s.items 
            : (s.items || '').split(',').map(i => i.trim()).filter(Boolean);
          return {
            category: s.category,
            items
          };
        }))
      });

      // Save template
      if (data.templateId) {
        await fetch(`${API_URL}/api/users/${data.username}/template`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ templateId: data.templateId })
        });
      }

      setMessage('✓ Portfolio saved successfully!');
    } catch (error) {
      setMessage(`✗ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <Helmet>
        <title>CodeFolio Builder Dashboard - Phase 1</title>
        <meta name="description" content="Create and customize your developer portfolio with CodeFolio." />
      </Helmet>
      
      <div className="header">
        <h1 className="title">🎨 CodeFolio Builder Dashboard</h1>
        <p className="subtitle">Create your profile, structure your projects, organize your skills, and preview your site in real-time.</p>
      </div>

      <div className="grid two-col">
        {/* LEFT: Form Editor */}
        <div className="card editor-panel">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Profile Section */}
            <section className="form-section">
              <h3>👤 Profile Information</h3>
              <div className="form-group">
                <label>Username</label>
                <input {...register('username')} placeholder="your-username" />
              </div>
              <div className="form-group">
                <label>Name</label>
                <input {...register('name')} placeholder="Your Full Name" />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" {...register('email')} placeholder="your@email.com" />
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea rows="3" {...register('bio')} placeholder="Tell the world about yourself..." />
              </div>
              <div className="form-group">
                <label>Tagline</label>
                <input {...register('tagline')} placeholder="Your professional tagline" />
              </div>
              <div className="form-group">
                <label>Resume URL</label>
                <input {...register('resumeUrl')} placeholder="https://example.com/resume.pdf" />
              </div>
            </section>

            {/* Social Links */}
            <section className="form-section">
              <h3>🔗 Social Links</h3>
              <div className="form-group">
                <label>GitHub</label>
                <input {...register('socialLinks.github')} placeholder="https://github.com/..." />
              </div>
              <div className="form-group">
                <label>LinkedIn</label>
                <input {...register('socialLinks.linkedin')} placeholder="https://linkedin.com/in/..." />
              </div>
            </section>

            {/* Template Selection */}
            <section className="form-section">
              <h3>🎭 Choose Template</h3>
              <div className="form-group">
                <label>Template</label>
                <select {...register('templateId')}>
                  <option value="minimalist">✨ Minimalist - Clean & Simple</option>
                  <option value="cyberpunk">🌐 Cyberpunk - Modern Neon</option>
                  <option value="corporate">💼 Corporate - Professional</option>
                </select>
              </div>
            </section>

            {/* Projects Section */}
            <section className="form-section">
              <h3>📱 Projects</h3>
              {projectFields.map((field, index) => (
                <div key={field.id} className="nested-form">
                  <h4>Project #{index + 1}</h4>
                  <div className="form-group">
                    <label>Title</label>
                    <input {...register(`projects.${index}.title`)} placeholder="Project name" />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea rows="2" {...register(`projects.${index}.description`)} placeholder="What does this project do?" />
                  </div>
                  <div className="form-group">
                    <label>Tech Stack (comma-separated)</label>
                    <input {...register(`projects.${index}.techStack`)} placeholder="React, Node.js, Express" />
                  </div>
                  <div className="form-group">
                    <label>Repository URL</label>
                    <input {...register(`projects.${index}.repoLink`)} placeholder="https://github.com/..." />
                  </div>
                  <div className="form-group">
                    <label>Live Link</label>
                    <input {...register(`projects.${index}.liveLink`)} placeholder="https://your-project.com" />
                  </div>
                  <div className="form-group">
                    <label>Screenshot URL</label>
                    <input {...register(`projects.${index}.screenshot`)} placeholder="https://..." />
                  </div>
                  <button 
                    type="button" 
                    onClick={() => removeProject(index)}
                    className="btn-secondary"
                  >
                    Remove Project
                  </button>
                </div>
              ))}
              <button 
                type="button" 
                onClick={() => appendProject({ 
                  title: '', 
                  description: '', 
                  techStack: '', 
                  repoLink: '', 
                  liveLink: '', 
                  screenshot: '' 
                })}
                className="btn-secondary"
              >
                + Add Project
              </button>
            </section>

            {/* Skills Section */}
            <section className="form-section">
              <h3>⚡ Skills</h3>
              {skillFields.map((field, index) => (
                <div key={field.id} className="nested-form">
                  <h4>Skill Group #{index + 1}</h4>
                  <div className="form-group">
                    <label>Category</label>
                    <input {...register(`skills.${index}.category`)} placeholder="e.g., Frontend, Backend, DevOps" />
                  </div>
                  <div className="form-group">
                    <label>Skills (comma-separated)</label>
                    <input {...register(`skills.${index}.items`)} placeholder="React, Tailwind CSS, Vite" />
                  </div>
                  <button 
                    type="button" 
                    onClick={() => removeSkill(index)}
                    className="btn-secondary"
                  >
                    Remove Group
                  </button>
                </div>
              ))}
              <button 
                type="button" 
                onClick={() => appendSkill({ category: '', items: '' })}
                className="btn-secondary"
              >
                + Add Skill Group
              </button>
            </section>

            {/* Submit Button */}
            <div className="form-actions">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Saving...' : '💾 Save Portfolio'}
              </button>
              {message && (
                <p className={`status-message ${message.includes('✗') ? 'error' : 'success'}`}>
                  {message}
                </p>
              )}
            </div>
          </form>
        </div>

        {/* RIGHT: Live Preview */}
        <div className="card preview-panel">
          <h3>👁️ Live Preview</h3>
          <PortfolioPreview data={formData} />
        </div>
      </div>
    </div>
  );
}

// ========== PHASE 2: TEMPLATE ENGINE ==========

function PortfolioPreview({ data }) {
  const templateId = data?.templateId || 'minimalist';
  const layouts = {
    minimalist: MinimalistLayout,
    cyberpunk: CyberpunkLayout,
    corporate: CorporateLayout
  };
  const Layout = layouts[templateId] || MinimalistLayout;
  return <Layout data={data} />;
}

function MinimalistLayout({ data }) {
  const skills = Array.isArray(data?.skills) ? data.skills : [];
  const projects = Array.isArray(data?.projects) ? data.projects : [];

  return (
    <div className="template minimalist">
      <h2>{data?.name || 'Your Name'}</h2>
      <p className="tagline">{data?.tagline || 'Developer • Builder • Creator'}</p>
      <p className="bio">{data?.bio || 'Tell the world about yourself.'}</p>

      {data?.resumeUrl && (
        <div className="resume-link">
          <a href={data.resumeUrl} target="_blank" rel="noopener noreferrer">
            📄 View Resume
          </a>
        </div>
      )}

      <div className="social-links">
        {data?.socialLinks?.github && (
          <a href={data.socialLinks.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        )}
        {data?.socialLinks?.linkedin && (
          <a href={data.socialLinks.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        )}
      </div>

      {skills.length > 0 && (
        <>
          <h3>Skills</h3>
          {skills.map((skill, idx) => (
            <div key={idx} className="skill-group">
              <strong>{skill.category}:</strong> {Array.isArray(skill.items) ? (skill.items || []).join(', ') : skill.items || ''}
            </div>
          ))}
        </>
      )}

      {projects.length > 0 && (
        <>
          <h3>Projects</h3>
          {projects.map((project, idx) => (
            <div key={idx} className="project-card">
              <h4>{project.title}</h4>
              <p>{project.description}</p>
              {project.techStack && (
                <div className="tech-stack">
                  {Array.isArray(project.techStack) ? project.techStack.join(', ') : project.techStack}
                </div>
              )}
              {(project.liveLink || project.repoLink) && (
                <div className="project-links">
                  {project.repoLink && <a href={project.repoLink} target="_blank" rel="noopener noreferrer">Repo</a>}
                  {project.liveLink && <a href={project.liveLink} target="_blank" rel="noopener noreferrer">Live</a>}
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function CyberpunkLayout({ data }) {
  const skills = Array.isArray(data?.skills) ? data.skills : [];
  const projects = Array.isArray(data?.projects) ? data.projects : [];

  return (
    <div className="template cyberpunk">
      <h2 style={{ color: '#8b5cf6' }}>⚡ {data?.name || 'Your Name'}</h2>
      <p style={{ color: '#c4b5fd' }}>{data?.tagline || 'Future-ready developer.'}</p>
      <p>{data?.bio || 'Building the next generation.'}</p>

      <div style={{ marginTop: '20px' }}>
        <strong style={{ color: '#8b5cf6' }}>Tech Stack</strong>
        {skills.map((skill, idx) => (
          <div key={idx} style={{ marginTop: '8px' }}>
            <span style={{ color: '#c4b5fd' }}>{skill.category}:</span> {Array.isArray(skill.items) ? (skill.items || []).join(', ') : skill.items || ''}
          </div>
        ))}
      </div>

      {projects.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <strong style={{ color: '#8b5cf6' }}>Projects</strong>
          {projects.map((project, idx) => (
            <div key={idx} style={{ marginTop: '12px', paddingLeft: '12px', borderLeft: '2px solid #8b5cf6' }}>
              <h4 style={{ margin: '0', color: '#c4b5fd' }}>{project.title}</h4>
              <p style={{ margin: '4px 0', fontSize: '0.9em' }}>{project.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CorporateLayout({ data }) {
  const skills = Array.isArray(data?.skills) ? data.skills : [];
  const projects = Array.isArray(data?.projects) ? data.projects : [];

  return (
    <div className="template corporate">
      <h2 style={{ borderBottom: '2px solid #3b82f6', paddingBottom: '12px' }}>
        {data?.name || 'Your Name'}
      </h2>
      <p style={{ color: '#4b5563', marginBottom: '8px' }}>{data?.tagline}</p>
      <p>{data?.bio || 'Professional software engineer.'}</p>

      <div style={{ marginTop: '20px' }}>
        <strong>Core Skills</strong>
        {skills.map((skill, idx) => (
          <div key={idx} style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
            <span style={{ fontWeight: 'bold', color: '#3b82f6' }}>{skill.category}:</span>
            <span>{Array.isArray(skill.items) ? (skill.items || []).join(', ') : skill.items || ''}</span>
          </div>
        ))}
      </div>

      {projects.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <strong>Featured Projects</strong>
          {projects.map((project, idx) => (
            <div key={idx} style={{ marginTop: '12px', padding: '12px', backgroundColor: '#f3f4f6', borderRadius: '8px' }}>
              <h4 style={{ margin: '0', color: '#1f2937' }}>{project.title}</h4>
              <p style={{ margin: '4px 0', fontSize: '0.9em', color: '#4b5563' }}>{project.description}</p>
              {project.techStack && (
                <p style={{ margin: '4px 0', fontSize: '0.85em' }}>
                  <strong>Tech:</strong> {Array.isArray(project.techStack) ? project.techStack.join(', ') : project.techStack}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ========== PHASE 3: PUBLIC ACCESS & ROUTING ==========

function PublicPortfolio() {
  const { username } = useParams();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactStatus, setContactStatus] = useState('');

  useEffect(() => {
    const loadPortfolio = async () => {
      try {
        const res = await fetch(`${API_URL}/api/portfolio/${username}`);
        const data = await res.json();
        if (data.ok) {
          setPortfolio(data.portfolio);
        } else {
          setError('Portfolio not found');
        }
      } catch (err) {
        setError('Failed to load portfolio');
      } finally {
        setLoading(false);
      }
    };
    loadPortfolio();
  }, [username]);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactForm.name,
          email: contactForm.email,
          message: contactForm.message,
          recipientUsername: username
        })
      });
      const data = await res.json();
      setContactStatus(data.message || 'Message sent successfully!');
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setContactStatus(''), 5000);
    } catch (err) {
      setContactStatus('Failed to send message');
    }
  };

  if (loading) return <div className="container"><p>Loading portfolio...</p></div>;
  if (error) return <div className="container"><h2>❌ {error}</h2></div>;
  if (!portfolio) return <div className="container"><p>Portfolio not found</p></div>;

  const layoutMap = {
    minimalist: MinimalistLayout,
    cyberpunk: CyberpunkLayout,
    corporate: CorporateLayout
  };
  const Layout = layoutMap[portfolio.templateId] || MinimalistLayout;

  return (
    <div className="container">
      <Helmet>
        <title>{portfolio.name} | CodeFolio</title>
        <meta name="description" content={portfolio.bio} />
        <meta property="og:title" content={`${portfolio.name} | CodeFolio`} />
        <meta property="og:description" content={portfolio.bio} />
      </Helmet>

      <div className="grid two-col">
        <div className="card">
          <Layout data={portfolio} />
        </div>
        <div className="card">
          <h3>✉️ Send a Message</h3>
          <form onSubmit={handleContactSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input 
                type="text"
                value={contactForm.name}
                onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input 
                type="email"
                value={contactForm.email}
                onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea 
                rows="5"
                value={contactForm.message}
                onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                required
              />
            </div>
            <button type="submit" className="btn-primary">Send Message</button>
            {contactStatus && <p className="status-message success">{contactStatus}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}

// ========== PHASE 4: PREMIUM FEATURES ==========

function Home() {
  return (
    <div className="container">
      <Helmet>
        <title>CodeFolio - Developer Portfolio Builder</title>
        <meta name="description" content="A no-code CMS for developers to build beautiful portfolio pages." />
      </Helmet>

      <div className="header">
        <h1 className="title">🚀 CodeFolio</h1>
        <p className="subtitle">A Linktree-on-steroids platform for developers to publish polished portfolios in minutes.</p>
      </div>

      <div className="grid two-col">
        <div className="card">
          <h3>✨ What You Can Do</h3>
          <ul>
            <li>✅ Create a profile and publish a public portfolio</li>
            <li>✅ Choose from multiple portfolio templates (Minimalist, Cyberpunk, Corporate)</li>
            <li>✅ Showcase projects and organize skill groups</li>
            <li>✅ Receive messages from visitors</li>
            <li>🔒 Premium: Use custom domains for professional routing</li>
          </ul>
          <Link to="/builder">
            <button className="btn-primary">Open Builder →</button>
          </Link>
        </div>

        <div className="card">
          <h3>🔗 Quick Links</h3>
          <p><strong>Phase 1:</strong> Builder Dashboard with form</p>
          <p><strong>Phase 2:</strong> Multiple template engines</p>
          <p><strong>Phase 3:</strong> Public vanity URLs (/{'{'}username{'}'})  </p>
          <p><strong>Phase 4:</strong> Premium custom domains & messaging</p>
          <br />
          <p>Try the demo:</p>
          <Link to="/alex">
            <button className="btn-secondary">View /alex Portfolio</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/builder" element={<Dashboard />} />
      <Route path="/:username" element={<PublicPortfolio />} />
    </Routes>
  );
}
