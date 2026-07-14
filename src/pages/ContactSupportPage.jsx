import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ContactSupportPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // In production, this would send to a backend/email service
    setSubmitted(true);
  };

  const faqs = [
    { q: 'How does the AI matching work?', a: 'Our AI engine compares item descriptions, categories, locations, and timestamps to find potential matches. When a high-confidence match is detected, both users are notified instantly.' },
    { q: 'Is my location data safe?', a: 'Yes. Location access is entirely optional and only used when you explicitly grant permission. We never track your location in the background. You can revoke access anytime through your browser settings.' },
    { q: 'Can I use FoundIt without signing in?', a: 'Yes, you can browse as a Guest to view the feed and map. However, posting items, chatting, and receiving match notifications require an account.' },
    { q: 'How do I delete my account?', a: 'Go to Settings → Account Settings. You can request account deletion by contacting support. All your data will be permanently removed within 30 days.' },
    { q: 'What should I do if I find a suspicious post?', a: 'Use the report button on any post to flag it. Our moderation team reviews all reports and takes action within 24 hours.' }
  ];

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <div className="page-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          <span className="material-symbols-rounded">arrow_back</span>
          Back
        </button>
      </div>

      <div className="page-content animate-fade-in" style={{ padding: 'var(--space-lg)' }}>
        <div style={{ marginBottom: 'var(--space-2xl)', textAlign: 'center' }}>
          <span className="dl-section-tag">We're Here to Help</span>
          <h1 className="text-headline-lg" style={{ marginTop: 'var(--space-md)' }}>Contact Support</h1>
          <p className="text-body-lg text-muted" style={{ maxWidth: 520, margin: '0 auto', marginTop: 'var(--space-sm)' }}>
            Have a question, feedback, or need help? Reach out to our team and we'll get back to you within 24 hours.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-xl)', marginBottom: 'var(--space-3xl)' }}>
          {/* Contact Form */}
          <div className="card" style={{ padding: 'var(--space-xl)' }}>
            <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-lg)', color: 'var(--primary)' }}>
              <span className="material-symbols-rounded" style={{ verticalAlign: 'middle', marginRight: 8 }}>mail</span>
              Send a Message
            </h2>

            {submitted ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
                <span className="material-symbols-rounded" style={{ fontSize: 56, color: 'var(--tertiary)', display: 'block', marginBottom: 'var(--space-md)' }}>check_circle</span>
                <h3 className="text-title-md" style={{ marginBottom: 'var(--space-sm)' }}>Message Sent!</h3>
                <p className="text-body-md text-muted">Thank you for reaching out. We'll get back to you within 24 hours at <strong>{formData.email}</strong>.</p>
                <button className="btn btn-ghost" style={{ marginTop: 'var(--space-lg)' }} onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', subject: '', message: '' }); }}>
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
                <div>
                  <label className="input-label">Your Name</label>
                  <input className="input-well" type="text" placeholder="John Doe" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
                </div>
                <div>
                  <label className="input-label">Email Address</label>
                  <input className="input-well" type="email" placeholder="you@example.com" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} required />
                </div>
                <div>
                  <label className="input-label">Subject</label>
                  <select className="input-well" value={formData.subject} onChange={e => setFormData(p => ({ ...p, subject: e.target.value }))} required>
                    <option value="">Select a topic</option>
                    <option value="bug">Bug Report</option>
                    <option value="feature">Feature Request</option>
                    <option value="account">Account Issue</option>
                    <option value="safety">Safety Concern</option>
                    <option value="other">General Inquiry</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">Message</label>
                  <textarea className="input-well" placeholder="Describe your issue or question..." value={formData.message} onChange={e => setFormData(p => ({ ...p, message: e.target.value }))} required style={{ minHeight: 120 }} />
                </div>
                <button type="submit" className="btn btn-primary btn-lg btn-block">
                  <span className="material-symbols-rounded">send</span>
                  Send Message
                </button>
              </form>
            )}
          </div>

          {/* Quick Contact Info */}
          <div className="flex flex-col gap-lg">
            <div className="card" style={{ padding: 'var(--space-xl)' }}>
              <h3 className="text-title-md" style={{ marginBottom: 'var(--space-md)' }}>Quick Contact</h3>
              <div className="flex flex-col gap-md">
                <div className="flex items-center gap-md">
                  <span className="material-symbols-rounded" style={{ color: 'var(--primary)' }}>mail</span>
                  <div>
                    <p className="text-label-md text-muted">Email</p>
                    <p className="text-body-lg">support@foundit-app.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-md">
                  <span className="material-symbols-rounded" style={{ color: 'var(--primary)' }}>schedule</span>
                  <div>
                    <p className="text-label-md text-muted">Response Time</p>
                    <p className="text-body-lg">Within 24 hours</p>
                  </div>
                </div>
                <div className="flex items-center gap-md">
                  <span className="material-symbols-rounded" style={{ color: 'var(--primary)' }}>language</span>
                  <div>
                    <p className="text-label-md text-muted">Languages</p>
                    <p className="text-body-lg">English, Hindi</p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQs */}
            <div className="card" style={{ padding: 'var(--space-xl)' }}>
              <h3 className="text-title-md" style={{ marginBottom: 'var(--space-lg)', color: 'var(--primary)' }}>
                <span className="material-symbols-rounded" style={{ verticalAlign: 'middle', marginRight: 8 }}>help</span>
                Frequently Asked Questions
              </h3>
              <div className="flex flex-col gap-md">
                {faqs.map((faq, i) => (
                  <details key={i} style={{ borderBottom: i < faqs.length - 1 ? '1px solid rgba(159,172,215,0.15)' : 'none', paddingBottom: 'var(--space-md)' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 'var(--text-body-md)', padding: 'var(--space-xs) 0', color: 'var(--on-surface)' }}>
                      {faq.q}
                    </summary>
                    <p className="text-body-md text-muted" style={{ marginTop: 'var(--space-sm)', lineHeight: 1.6 }}>{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center', padding: 'var(--space-xl)', borderTop: '1px solid rgba(159,172,215,0.15)' }}>
          <p className="text-label-sm text-muted">© 2026 FoundIt. We're here to help.</p>
        </div>
      </div>
    </div>
  );
}
