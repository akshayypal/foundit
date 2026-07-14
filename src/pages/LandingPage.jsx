import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

/* Scroll-reveal hook: elements fade in when they enter the viewport */
function useScrollReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { el.classList.add('revealed'); obs.unobserve(el); }
    }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

/* Animated counter hook */
function useCounter(end, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
          setCount(Math.floor(eased * end));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        obs.unobserve(el);
      }
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [end, duration]);
  return { count, ref };
}

/* ================================================================
   Desktop Landing — Full marketing page from Stitch
   Mobile Landing — Onboarding slides + auth forms
   ================================================================ */

export default function LandingPage() {
  const { loginWithGoogle, loginWithEmail, loginWithPhone, verifyOTP, loginAsGuest, isAuthenticated, loading, error } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [step, setStep] = useState('onboarding');
  const [slide, setSlide] = useState(0);
  const [authMethod, setAuthMethod] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const [submitting, setSubmitting] = useState(false);
  const [phoneConfirmation, setPhoneConfirmation] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 900);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 900);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Redirect if already logged in
  if (isAuthenticated) {
    return <Navigate to="/feed" replace />;
  }

  const onboardingSlides = [
    { icon: 'campaign', title: 'Post It', subtitle: 'Lost something? Report it in seconds with a photo, description, and location.', color: 'var(--secondary)' },
    { icon: 'explore', title: 'Find It', subtitle: 'Browse nearby lost & found items on the map. Our AI matches items automatically.', color: 'var(--primary)' },
    { icon: 'handshake', title: 'Return It', subtitle: 'Connect anonymously with finders and reunite with your belongings safely.', color: 'var(--tertiary)' }
  ];

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    try { await loginWithGoogle(); navigate('/feed'); } catch {} finally { setSubmitting(false); }
  };
  const handleEmailLogin = async () => {
    if (!formData.name || !formData.email || !formData.password) return;
    setSubmitting(true);
    try { await loginWithEmail(formData.email, formData.password, formData.name); navigate('/feed'); } catch {} finally { setSubmitting(false); }
  };
  const handlePhoneSend = async () => {
    if (!formData.phone) return;
    setSubmitting(true);
    try {
      const confirmation = await loginWithPhone(formData.phone, formData.name);
      if (confirmation?.confirm) { setPhoneConfirmation(confirmation); setStep('otp'); } else { navigate('/feed'); }
    } catch {} finally { setSubmitting(false); }
  };
  const handleOTPVerify = async () => {
    if (!otpCode || otpCode.length < 6) return;
    setSubmitting(true);
    try { await verifyOTP(phoneConfirmation, otpCode); navigate('/feed'); } catch {} finally { setSubmitting(false); }
  };
  const handleGuestLogin = () => { loginAsGuest('Guest'); navigate('/feed'); };

  /* Animated counters */
  const stat1 = useCounter(50, 2000);
  const stat2 = useCounter(12, 2000);
  const stat3 = useCounter(89, 2500);

  /* Scroll reveal refs */
  const howRef = useScrollReveal();
  const visionRef = useScrollReveal();
  const trustRef = useScrollReveal();
  const safeRef = useScrollReveal();
  const ctaRef = useScrollReveal();

  /* ================================================================
     DESKTOP LANDING PAGE — Premium Business Grade
     ================================================================ */
  if (isDesktop) {
    return (
      <div className="desktop-landing" id="desktop-landing">
        {/* Error Toast */}
        {error && (
          <div className="toast-container">
            <div className="toast" style={{ background: 'var(--error)', color: 'var(--on-error)' }}>
              <span className="material-symbols-rounded">error</span>
              {error}
            </div>
          </div>
        )}

        {/* ---- NAVBAR ---- */}
        <nav className="dl-navbar">
          <div className="dl-navbar-inner">
            <div className="dl-logo">
              <div className="dl-logo-icon">
                <span className="material-symbols-rounded icon-filled" style={{ fontSize: 24, color: 'white' }}>location_on</span>
              </div>
              <span className="dl-logo-text">FoundIt</span>
            </div>
            <div className="dl-nav-links">
              <a href="#how-it-works" className="dl-nav-link">How it Works</a>
              <a href="#ai-vision" className="dl-nav-link">AI Vision</a>
              <a href="#trust" className="dl-nav-link">Trust</a>
              <a href="#community" className="dl-nav-link">Community</a>
            </div>
            <div className="dl-nav-actions">
              <button 
                className="btn btn-ghost" 
                onClick={toggleTheme} 
                style={{ padding: '0.5rem', borderRadius: '50%' }}
                title="Toggle Dark Mode"
              >
                <span className="material-symbols-rounded">
                  {theme === 'dark' ? 'light_mode' : 'dark_mode'}
                </span>
              </button>
              <button className="btn btn-ghost" onClick={handleGuestLogin}>Browse as Guest</button>
              <button className="btn btn-primary dl-btn-glow" onClick={() => { setStep('auth'); setAuthMethod(null); setIsDesktop(false); }}>
                Get Started
                <span className="material-symbols-rounded">arrow_forward</span>
              </button>
            </div>
          </div>
        </nav>

        {/* ---- HERO with Mesh Gradient Background ---- */}
        <section className="dl-hero">
          {/* Animated background orbs */}
          <div className="dl-hero-bg">
            <img src="/images/hero_background.png" alt="" style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 'var(--hero-bg-opacity, 0.5)', zIndex: 0, transition: 'opacity var(--transition-normal)'}} />
            <div style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to bottom, var(--surface) 0%, transparent 20%, transparent 80%, var(--surface) 100%)', zIndex: 0}} />
            <div className="dl-orb dl-orb-1" />
            <div className="dl-orb dl-orb-2" />
            <div className="dl-orb dl-orb-3" />
            <div className="dl-grid-pattern" style={{zIndex: 1, position: 'relative'}} />
          </div>

          <div className="dl-hero-content">
            <div className="dl-hero-text">
              <div className="dl-hero-badge">
                <span className="dl-pulse-dot" />
                <span className="material-symbols-rounded" style={{ fontSize: 14 }}>auto_awesome</span>
                Intelligence-Led Recovery Network
              </div>
              <h1 className="dl-hero-title">
                Reconnecting<br/>Communities,<br/>
                <span className="dl-gradient-text">One Find at a Time.</span>
              </h1>
              <p className="dl-hero-subtitle">
                The world's most advanced lost & found network. Powered by AI-driven visual matching, real-time geolocation, and a trusted community of 50,000+ guardians.
              </p>
              <div className="flex gap-md" style={{ marginTop: 'var(--space-xl)' }}>
                <button className="btn btn-primary btn-lg dl-btn-glow" onClick={() => { setStep('auth'); setAuthMethod(null); setIsDesktop(false); }}>
                  Report an Item
                  <span className="material-symbols-rounded">campaign</span>
                </button>
                <button className="btn btn-ghost btn-lg" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })} style={{ border: '1px solid rgba(159,172,215,0.2)' }}>
                  See How It Works
                  <span className="material-symbols-rounded">expand_more</span>
                </button>
              </div>

              {/* Animated Stats */}
              <div className="dl-hero-stats">
                <div className="dl-stat" ref={stat1.ref}>
                  <span className="dl-stat-number">{stat1.count}k+</span>
                  <span className="dl-stat-label">Active Users</span>
                </div>
                <div className="dl-stat" ref={stat2.ref}>
                  <span className="dl-stat-number">{stat2.count}k+</span>
                  <span className="dl-stat-label">Items Returned</span>
                </div>
                <div className="dl-stat" ref={stat3.ref}>
                  <span className="dl-stat-number">{stat3.count}%</span>
                  <span className="dl-stat-label">Match Rate</span>
                </div>
              </div>
            </div>

            {/* Floating Hero Cards */}
            <div className="dl-hero-visual">
              <div className="dl-hero-card dl-float-1" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ position: 'relative', height: '160px' }}>
                  <img src="/images/lost_dog.png" alt="Lost dog" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div className="dl-mini-badge" style={{ position: 'absolute', top: '12px', right: '12px', background: 'var(--lost-bg)', color: 'var(--lost-color)', backdropFilter: 'blur(4px)' }}>
                    <span className="material-symbols-rounded" style={{ fontSize: 12 }}>priority_high</span> LOST
                  </div>
                </div>
                <div style={{ padding: 'var(--space-md)' }}>
                  <h4>Golden Retriever — "Buddy"</h4>
                  <p className="text-label-md text-muted">Near Cubbon Park · 2h ago</p>
                  <div className="dl-card-meta" style={{ marginTop: 'var(--space-xs)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span className="material-symbols-rounded" style={{ fontSize: 14, color: 'var(--primary)' }}>location_on</span>
                    <span className="text-label-sm text-muted">1.2 km away</span>
                  </div>
                </div>
              </div>
              <div className="dl-hero-card dl-float-2" style={{ transform: 'translateX(40px)', padding: 0, overflow: 'hidden' }}>
                <div style={{ position: 'relative', height: '140px' }}>
                  <img src="/images/found_keys.png" alt="Found keys" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div className="dl-mini-badge" style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(98,161,254,0.9)', color: 'white', backdropFilter: 'blur(4px)' }}>
                    <span className="material-symbols-rounded" style={{ fontSize: 12 }}>check</span> FOUND
                  </div>
                </div>
                <div style={{ padding: 'var(--space-md)' }}>
                  <h4>Car Keys with BMW Fob</h4>
                  <p className="text-label-md text-muted">Forum Mall · 5h ago</p>
                  <div className="dl-card-meta" style={{ marginTop: 'var(--space-xs)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span className="material-symbols-rounded" style={{ fontSize: 14, color: 'var(--tertiary)' }}>auto_awesome</span>
                    <span className="text-label-sm" style={{ color: 'var(--tertiary)' }}>3 potential matches</span>
                  </div>
                </div>
              </div>
              <div className="dl-hero-card dl-float-3" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ position: 'relative', height: '130px' }}>
                  <img src="/images/matched_wallet.png" alt="Matched wallet" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div className="dl-mini-badge" style={{ position: 'absolute', top: '12px', right: '12px', background: 'var(--match-bg)', color: 'var(--match-color)', backdropFilter: 'blur(4px)' }}>
                    <span className="material-symbols-rounded" style={{ fontSize: 12 }}>handshake</span> MATCHED
                  </div>
                </div>
                <div style={{ padding: 'var(--space-md)' }}>
                  <h4>Brown Leather Wallet</h4>
                  <p className="text-label-md text-muted">AI Confidence: 92% ✓</p>
                  <div className="dl-match-bar" style={{ marginTop: 'var(--space-xs)' }}>
                    <div className="dl-match-bar-fill" />
                  </div>
                </div>
              </div>
              <div className="dl-hero-glow" />
            </div>
          </div>
        </section>

        {/* ---- TRUSTED BY BAR ---- */}
        <section className="dl-trust-bar">
          <div className="dl-trust-bar-inner">
            <span className="text-label-sm text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.12em', whiteSpace: 'nowrap' }}>Trusted by organizations</span>
            <div className="dl-trust-logos">
              {['Bangalore City Police', 'IIT Bombay', 'Infosys Campus', 'Delhi Metro', 'Wipro', 'Chennai Airport'].map(name => (
                <div key={name} className="dl-trust-logo">
                  <span className="material-symbols-rounded" style={{ fontSize: 18, opacity: 0.4 }}>verified</span>
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---- HOW IT WORKS ---- */}
        <section className="dl-section reveal-section" id="how-it-works" ref={howRef}>
          <div className="dl-section-inner">
            <div className="dl-section-header">
              <span className="dl-section-tag">The Guardian Workflow</span>
              <h2 className="dl-section-title">Three Steps to Reunion</h2>
              <p className="dl-section-subtitle">Our empathetic process turns the stress of losing an item into a seamless recovery journey.</p>
            </div>
            <div className="dl-steps-grid">
              {[
                { icon: 'photo_camera', step: '01', title: 'Post', desc: 'Upload a photo and our neural network instantly analyzes textures, colors, brand marks, and unique identifiers.', color: 'var(--secondary)' },
                { icon: 'auto_awesome', step: '02', title: 'AI Match', desc: 'Our engine scans thousands of local reports in real-time, ranking matches by visual similarity, location, and timing.', color: 'var(--primary)' },
                { icon: 'handshake', step: '03', title: 'Safe Return', desc: 'Coordinate a secure handover at one of our verified Safe Exchange Zones. Both parties are rated for trust.', color: 'var(--tertiary)' }
              ].map(s => (
                <div className="dl-step-card" key={s.step}>
                  <div className="dl-step-number">{s.step}</div>
                  <div className="dl-step-icon" style={{ background: `${s.color}15`, color: s.color }}>
                    <span className="material-symbols-rounded icon-filled" style={{ fontSize: 32 }}>{s.icon}</span>
                  </div>
                  <h3 className="dl-step-title">{s.title}</h3>
                  <p className="dl-step-desc">{s.desc}</p>
                  <div className="dl-step-cta">
                    <span className="text-label-md" style={{ color: s.color }}>Learn more</span>
                    <span className="material-symbols-rounded" style={{ fontSize: 16, color: s.color }}>arrow_forward</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---- AI VISION ---- */}
        <section className="dl-section dl-section-alt reveal-section" id="ai-vision" ref={visionRef}>
          <div className="dl-section-inner">
            <div className="dl-split">
              <div className="dl-split-text">
                <span className="dl-section-tag">Computer Vision Engine</span>
                <h2 className="dl-section-title" style={{ textAlign: 'left' }}>
                  We Don't Just Search.<br/>
                  <span className="dl-gradient-text">We Understand.</span>
                </h2>
                <p className="dl-section-subtitle" style={{ textAlign: 'left', maxWidth: 'none' }}>
                  Our proprietary CV engine identifies objects even in poor lighting or unusual angles. We don't just look for "keys" — we identify <strong>"Silver Mercedes keys with a scratched leather fob, attached to 2 brass house keys."</strong>
                </p>
                <div className="dl-feature-list">
                  {[
                    { icon: 'visibility', text: 'Sub-pixel texture & color analysis' },
                    { icon: 'model_training', text: 'Neural network with 2M+ training samples' },
                    { icon: 'speed', text: 'Results in under 60 seconds' },
                    { icon: 'verified', text: '89% average first-match accuracy' }
                  ].map(f => (
                    <div className="dl-feature-item" key={f.text}>
                      <div className="dl-feature-icon-wrap">
                        <span className="material-symbols-rounded" style={{ color: 'var(--primary)', fontSize: 20 }}>{f.icon}</span>
                      </div>
                      <span>{f.text}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="dl-split-visual">
                <div className="dl-vision-demo">
                  <div className="dl-vision-header">
                    <span className="material-symbols-rounded" style={{ color: 'var(--primary)' }}>auto_awesome</span>
                    AI Analysis Report
                    <span className="dl-vision-live">
                      <span className="dl-pulse-dot" style={{ background: 'var(--tertiary)' }} />
                      Live
                    </span>
                  </div>
                  <div className="dl-vision-item"><span className="text-label-md text-muted">Object</span><span className="text-body-lg" style={{ fontWeight: 600 }}>Key Ring (Silver)</span></div>
                  <div className="dl-vision-item"><span className="text-label-md text-muted">Brand</span><span className="text-body-lg" style={{ fontWeight: 600 }}>Mercedes-Benz</span></div>
                  <div className="dl-vision-item"><span className="text-label-md text-muted">Details</span><span className="text-body-lg" style={{ fontWeight: 600 }}>Leather fob, 2 house keys</span></div>
                  <div className="dl-vision-item"><span className="text-label-md text-muted">Location</span><span className="text-body-lg" style={{ fontWeight: 600 }}>Forum Mall, Gate 3</span></div>
                  <div className="dl-vision-confidence">
                    <div className="dl-vision-bar"><div className="dl-vision-bar-fill" style={{ width: '92%' }} /></div>
                    <span className="text-label-lg" style={{ color: 'var(--tertiary)', fontWeight: 700 }}>92%</span>
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-md)' }}>
                    <div className="dl-vision-tag">electronics</div>
                    <div className="dl-vision-tag">metal</div>
                    <div className="dl-vision-tag">keychain</div>
                    <div className="dl-vision-tag">leather</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---- TRUST / REPUTATION ---- */}
        <section className="dl-section reveal-section" id="trust" ref={trustRef}>
          <div className="dl-section-inner">
            <div className="dl-section-header">
              <span className="dl-section-tag">Reputation System</span>
              <h2 className="dl-section-title">Trust is Our Strongest Currency</h2>
              <p className="dl-section-subtitle">Every member carries a dynamic Reputation Score that rewards honesty, speed, and helpfulness.</p>
            </div>
            <div className="dl-testimonial-grid">
              {[
                { quote: "Knowing the community was watching out for my dog gave me peace of mind when he escaped. I got him back within 3 hours thanks to the AI alert.", name: "Priya M.", role: "Pet Owner · Bangalore", color: 'var(--primary)' },
                { quote: "I found a diamond engagement ring at the airport. Within 20 minutes of posting, I was connected to the owner. The Safe Zone meetup was seamless.", name: "Rahul K.", role: "Good Samaritan · Mumbai", color: 'var(--tertiary)' }
              ].map((t, i) => (
                <div className="dl-testimonial-card" key={i}>
                  <div className="dl-quote-stars">{'★★★★★'}</div>
                  <p className="dl-quote-text">"{t.quote}"</p>
                  <div className="dl-quote-author">
                    <div className="dl-avatar-ring" style={{ borderColor: t.color }}>
                      <span className="material-symbols-rounded" style={{ fontSize: 20, color: t.color }}>person</span>
                    </div>
                    <div>
                      <p className="text-label-lg" style={{ fontWeight: 700 }}>{t.name}</p>
                      <p className="text-label-sm text-muted">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---- SAFE ZONES ---- */}
        <section className="dl-section dl-section-alt reveal-section" id="community" ref={safeRef}>
          <div className="dl-section-inner">
            <div className="dl-split" style={{ flexDirection: 'row-reverse' }}>
              <div className="dl-split-text">
                <span className="dl-section-tag">Safe Exchange Zones</span>
                <h2 className="dl-section-title" style={{ textAlign: 'left' }}>
                  Verified Meeting Spots.<br/>
                  <span style={{ color: 'var(--tertiary)' }}>Real-World Safety.</span>
                </h2>
                <p className="dl-section-subtitle" style={{ textAlign: 'left', maxWidth: 'none' }}>
                  Never meet strangers in risky locations. Our verified network of Safe Zones ensures every handover happens in a secure, monitored environment.
                </p>
                <div className="dl-feature-list">
                  {[
                    { icon: 'location_city', text: 'Police precincts & community centers' },
                    { icon: 'light_mode', text: 'Well-lit, high-traffic public areas' },
                    { icon: 'videocam', text: 'CCTV-monitored locations' },
                    { icon: 'shield', text: 'Verified by FoundIt safety team' }
                  ].map(f => (
                    <div className="dl-feature-item" key={f.text}>
                      <div className="dl-feature-icon-wrap" style={{ background: 'rgba(0,103,92,0.08)' }}>
                        <span className="material-symbols-rounded" style={{ color: 'var(--tertiary)', fontSize: 20 }}>{f.icon}</span>
                      </div>
                      <span>{f.text}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="dl-split-visual">
                <div className="dl-map-preview" style={{ position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-xl)' }}>
                  <img src="/images/safe_zone.png" alt="Safe Zone Community" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'linear-gradient(to top, var(--surface-container-highest), transparent)' }} />
                  <div className="dl-map-mockup" style={{ background: 'transparent', position: 'relative', zIndex: 2, height: '100%' }}>
                    <div className="dl-map-pin dl-map-pin-1"><span className="material-symbols-rounded" style={{ fontSize: 20, color: 'white' }}>shield</span></div>
                    <div className="dl-map-pin dl-map-pin-2"><span className="material-symbols-rounded" style={{ fontSize: 20, color: 'white' }}>shield</span></div>
                    <div className="dl-map-pin dl-map-pin-3"><span className="material-symbols-rounded" style={{ fontSize: 20, color: 'white' }}>shield</span></div>
                    <div style={{ position: 'absolute', bottom: 'var(--space-lg)', left: 'var(--space-lg)', right: 'var(--space-lg)' }}>
                      <div className="dl-map-tooltip" style={{ backdropFilter: 'blur(12px)', background: 'rgba(255,255,255,0.7)', color: '#00224A' }}>
                        <span className="material-symbols-rounded" style={{ color: 'var(--tertiary)', fontSize: 18 }}>verified_user</span>
                        <div>
                          <p className="text-label-lg" style={{ fontWeight: 700 }}>MG Road Police Station</p>
                          <p className="text-label-sm" style={{ opacity: 0.8 }}>24/7 · CCTV · Public WiFi</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---- CTA BANNER ---- */}
        <section className="dl-cta-section reveal-section" ref={ctaRef}>
          <div className="dl-cta-bg">
            <div className="dl-orb dl-orb-cta-1" />
            <div className="dl-orb dl-orb-cta-2" />
          </div>
          <div className="dl-cta-inner">
            <span className="dl-section-tag" style={{ background: 'rgba(255,255,255,0.15)', color: 'white' }}>Join the Movement</span>
            <h2 className="dl-cta-title">Ready to Reconnect?</h2>
            <p className="dl-cta-subtitle">Join 50,000+ neighbors building a safer, more connected community — one find at a time.</p>
            <div className="flex gap-md justify-center" style={{ marginTop: 'var(--space-xl)' }}>
              <button className="btn btn-lg dl-cta-btn-primary" onClick={() => { setStep('auth'); setAuthMethod(null); setIsDesktop(false); }}>
                Get Started Free
                <span className="material-symbols-rounded">arrow_forward</span>
              </button>
              <button className="btn btn-lg" onClick={handleGuestLogin} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                Browse as Guest
              </button>
            </div>
            <p className="text-label-sm" style={{ marginTop: 'var(--space-lg)', opacity: 0.5 }}>No credit card required · Free forever · Available on all devices</p>
          </div>
        </section>

        {/* ---- FOOTER ---- */}
        <footer className="dl-footer">
          <div className="dl-footer-inner">
            <div className="dl-footer-grid">
              <div className="dl-footer-brand">
                <div className="dl-logo" style={{ marginBottom: 'var(--space-md)' }}>
                  <div className="dl-logo-icon">
                    <span className="material-symbols-rounded icon-filled" style={{ fontSize: 20, color: 'white' }}>location_on</span>
                  </div>
                  <span className="dl-logo-text">FoundIt</span>
                </div>
                <p className="text-body-md text-muted" style={{ lineHeight: 1.7 }}>
                  Securing community trust through transparent technology and empathetic guardian networks. Built in India for the world.
                </p>
              </div>
              <div className="dl-footer-col">
                <h4 className="dl-footer-heading">Navigation</h4>
                <a onClick={() => { setStep('auth'); setAuthMethod(null); setIsDesktop(false); }} className="dl-footer-link" style={{ cursor: 'pointer' }}>Live Item Feed</a>
                <a onClick={() => { setStep('auth'); setAuthMethod(null); setIsDesktop(false); }} className="dl-footer-link" style={{ cursor: 'pointer' }}>Local Map View</a>
                <a href="#how-it-works" className="dl-footer-link">How It Works</a>
                <a href="#trust" className="dl-footer-link">Trust Score Guide</a>
              </div>
              <div className="dl-footer-col">
                <h4 className="dl-footer-heading">Legal & Support</h4>
                <a onClick={() => navigate('/privacy')} className="dl-footer-link" style={{ cursor: 'pointer' }}>Privacy Policy</a>
                <a onClick={() => navigate('/terms')} className="dl-footer-link" style={{ cursor: 'pointer' }}>Terms of Service</a>
                <a onClick={() => navigate('/safety')} className="dl-footer-link" style={{ cursor: 'pointer' }}>Safety Tips</a>
                <a onClick={() => navigate('/contact')} className="dl-footer-link" style={{ cursor: 'pointer' }}>Contact Support</a>
              </div>
              <div className="dl-footer-col">
                <h4 className="dl-footer-heading">Stay Updated</h4>
                <p className="text-body-md text-muted" style={{ marginBottom: 'var(--space-md)' }}>
                  Join 50k+ neighbors receiving local safety alerts.
                </p>
                <div className="flex gap-sm">
                  <input className="input-well" placeholder="Your email" style={{ flex: 1, padding: '0.6rem 1rem', fontSize: '0.875rem' }} />
                  <button className="btn btn-primary btn-sm">Subscribe</button>
                </div>
              </div>
            </div>
            <div className="dl-footer-bottom">
              <p className="text-label-sm text-muted">© 2026 FoundIt. All rights reserved. Built with ❤️ in India.</p>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  /* ================================================================
     MOBILE LANDING PAGE — Onboarding slides + auth forms (unchanged)
     ================================================================ */
  return (
    <div className="page" style={{ background: 'var(--surface)', justifyContent: 'center', maxWidth: 520, position: 'relative' }}>
      {/* Dark mode toggle for mobile view */}
      <div style={{ position: 'absolute', top: 'var(--space-md)', right: 'var(--space-md)', zIndex: 10 }}>
        <button 
          className="btn btn-ghost" 
          onClick={toggleTheme} 
          style={{ padding: '0.5rem', borderRadius: '50%', background: 'var(--surface-container-highest)' }}
          title="Toggle Dark Mode"
        >
          <span className="material-symbols-rounded">
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </div>

      {/* Error Toast */}
      {error && (
        <div className="toast-container">
          <div className="toast" style={{ background: 'var(--error)', color: 'var(--on-error)' }}>
            <span className="material-symbols-rounded">error</span>
            {error}
          </div>
        </div>
      )}

      {/* ---- ONBOARDING ---- */}
      {step === 'onboarding' && (
        <div className="animate-fade-in" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}>
          <div style={{
            width: 72, height: 72, borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, var(--primary), var(--primary-container))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto var(--space-xl)', boxShadow: 'var(--shadow-lg)'
          }}>
            <span className="material-symbols-rounded icon-filled" style={{ fontSize: 36, color: 'white' }}>location_on</span>
          </div>

          <h1 className="text-display-md" style={{ color: 'var(--on-surface)', marginBottom: 'var(--space-xs)' }}>FoundIt</h1>
          <p className="text-body-lg text-muted" style={{ marginBottom: 'var(--space-3xl)' }}>Lose less. Find more. Together.</p>

          <div style={{
            background: 'var(--surface-container-lowest)', borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-2xl) var(--space-xl)', marginBottom: 'var(--space-xl)',
            minHeight: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            transition: 'all var(--transition-normal)'
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: `${onboardingSlides[slide].color}15`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 'var(--space-lg)'
            }}>
              <span className="material-symbols-rounded icon-filled" style={{ fontSize: 32, color: onboardingSlides[slide].color }}>
                {onboardingSlides[slide].icon}
              </span>
            </div>
            <h2 className="text-headline-lg" style={{ marginBottom: 'var(--space-sm)' }}>{onboardingSlides[slide].title}</h2>
            <p className="text-body-lg text-muted" style={{ maxWidth: 280 }}>{onboardingSlides[slide].subtitle}</p>
          </div>

          <div className="flex justify-center gap-sm" style={{ marginBottom: 'var(--space-xl)' }}>
            {onboardingSlides.map((_, i) => (
              <button key={i} onClick={() => setSlide(i)} style={{
                width: slide === i ? 24 : 8, height: 8, borderRadius: 'var(--radius-full)',
                background: slide === i ? 'var(--primary)' : 'var(--outline-variant)',
                transition: 'all var(--transition-normal)', border: 'none', cursor: 'pointer'
              }} />
            ))}
          </div>

          <button className="btn btn-primary btn-lg btn-block" onClick={() => { if (slide < 2) setSlide(slide + 1); else setStep('auth'); }} id="landing-continue-btn">
            {slide < 2 ? 'Next' : 'Get Started'}
            <span className="material-symbols-rounded">arrow_forward</span>
          </button>
          {slide < 2 && <button className="btn btn-ghost" onClick={() => setStep('auth')} style={{ marginTop: 'var(--space-md)' }}>Skip</button>}
        </div>
      )}

      {/* ---- AUTH METHOD PICKER ---- */}
      {step === 'auth' && !authMethod && (
        <div className="animate-slide-up" style={{ padding: 'var(--space-xl)' }}>
          <button className="btn btn-ghost" onClick={() => { setStep('onboarding'); setIsDesktop(window.innerWidth >= 900); }} style={{ marginBottom: 'var(--space-lg)' }}>
            <span className="material-symbols-rounded">arrow_back</span> Back
          </button>
          <h1 className="text-headline-lg" style={{ marginBottom: 'var(--space-xs)' }}>Welcome to FoundIt</h1>
          <p className="text-body-lg text-muted" style={{ marginBottom: 'var(--space-2xl)' }}>Sign in to post items & connect with your community.</p>
          <div className="flex flex-col gap-md">
            <button className="btn btn-block" onClick={handleGoogleLogin} disabled={submitting} style={{ background: 'var(--surface-container-lowest)', color: 'var(--on-surface)', padding: '1rem', justifyContent: 'flex-start', gap: 'var(--space-md)' }} id="auth-google-btn">
              <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.99 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Continue with Google
            </button>
            <button className="btn btn-block" onClick={() => setAuthMethod('email')} style={{ background: 'var(--surface-container-lowest)', color: 'var(--on-surface)', padding: '1rem', justifyContent: 'flex-start', gap: 'var(--space-md)' }} id="auth-email-btn">
              <span className="material-symbols-rounded">mail</span> Continue with Email
            </button>
            <button className="btn btn-block" onClick={() => setAuthMethod('phone')} style={{ background: 'var(--surface-container-lowest)', color: 'var(--on-surface)', padding: '1rem', justifyContent: 'flex-start', gap: 'var(--space-md)' }} id="auth-phone-btn">
              <span className="material-symbols-rounded">phone</span> Continue with Phone
            </button>
          </div>
          <div style={{ marginTop: 'var(--space-2xl)', textAlign: 'center' }}>
            <button className="btn btn-ghost btn-sm" onClick={handleGuestLogin} id="auth-guest-btn">Browse as Guest</button>
          </div>
        </div>
      )}

      {/* ---- EMAIL FORM ---- */}
      {step === 'auth' && authMethod === 'email' && (
        <div className="animate-slide-up" style={{ padding: 'var(--space-xl)' }}>
          <button className="btn btn-ghost" onClick={() => setAuthMethod(null)} style={{ marginBottom: 'var(--space-lg)' }}>
            <span className="material-symbols-rounded">arrow_back</span> Back
          </button>
          <h2 className="text-headline-lg" style={{ marginBottom: 'var(--space-xl)' }}>Sign in with Email</h2>
          <div className="flex flex-col gap-lg">
            <div><label className="input-label">Display Name</label><input className="input-well" type="text" placeholder="Your name" value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} id="input-name" /></div>
            <div><label className="input-label">Email</label><input className="input-well" type="email" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))} id="input-email" /></div>
            <div>
              <label className="input-label">Password</label>
              <input className="input-well" type="password" placeholder="••••••••" value={formData.password} onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))} id="input-password" />
              <p className="text-label-md text-muted" style={{ marginTop: 4 }}>Min 6 characters. New account auto-created if needed.</p>
            </div>
            <button className="btn btn-primary btn-lg btn-block" onClick={handleEmailLogin} disabled={submitting || !formData.name || !formData.email || !formData.password} id="auth-submit-btn">
              {submitting ? (<><span className="material-symbols-rounded" style={{ animation: 'shake 0.5s ease infinite' }}>hourglass_empty</span>Signing in...</>) : (<>Sign In<span className="material-symbols-rounded">login</span></>)}
            </button>
          </div>
        </div>
      )}

      {/* ---- PHONE FORM ---- */}
      {step === 'auth' && authMethod === 'phone' && (
        <div className="animate-slide-up" style={{ padding: 'var(--space-xl)' }}>
          <button className="btn btn-ghost" onClick={() => setAuthMethod(null)} style={{ marginBottom: 'var(--space-lg)' }}>
            <span className="material-symbols-rounded">arrow_back</span> Back
          </button>
          <h2 className="text-headline-lg" style={{ marginBottom: 'var(--space-xl)' }}>Sign in with Phone</h2>
          <div className="flex flex-col gap-lg">
            <div><label className="input-label">Display Name</label><input className="input-well" type="text" placeholder="Your name" value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} id="input-name-phone" /></div>
            <div>
              <label className="input-label">Phone Number</label>
              <input className="input-well" type="tel" placeholder="+91 98765 43210" value={formData.phone} onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))} id="input-phone" />
              <p className="text-label-md text-muted" style={{ marginTop: 4 }}>Include country code (e.g., +91)</p>
            </div>
            <button className="btn btn-primary btn-lg btn-block" onClick={handlePhoneSend} disabled={submitting || !formData.phone} id="auth-phone-submit">
              {submitting ? (<><span className="material-symbols-rounded" style={{ animation: 'shake 0.5s ease infinite' }}>hourglass_empty</span>Sending OTP...</>) : (<>Send OTP<span className="material-symbols-rounded">send</span></>)}
            </button>
          </div>
        </div>
      )}

      {/* ---- OTP VERIFICATION ---- */}
      {step === 'otp' && (
        <div className="animate-slide-up" style={{ padding: 'var(--space-xl)' }}>
          <button className="btn btn-ghost" onClick={() => { setStep('auth'); setPhoneConfirmation(null); setOtpCode(''); }} style={{ marginBottom: 'var(--space-lg)' }}>
            <span className="material-symbols-rounded">arrow_back</span> Back
          </button>
          <h2 className="text-headline-lg" style={{ marginBottom: 'var(--space-xs)' }}>Verify Your Phone</h2>
          <p className="text-body-lg text-muted" style={{ marginBottom: 'var(--space-xl)' }}>Enter the 6-digit code sent to {formData.phone}</p>
          <div className="flex flex-col gap-lg">
            <input className="input-well" type="text" placeholder="000000" value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} style={{ textAlign: 'center', fontSize: 'var(--text-headline-lg)', letterSpacing: '0.5em' }} id="input-otp" autoFocus />
            <button className="btn btn-primary btn-lg btn-block" onClick={handleOTPVerify} disabled={submitting || otpCode.length < 6} id="auth-otp-verify">
              {submitting ? (<><span className="material-symbols-rounded" style={{ animation: 'shake 0.5s ease infinite' }}>hourglass_empty</span>Verifying...</>) : (<>Verify & Sign In<span className="material-symbols-rounded">verified</span></>)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
