import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(isAuthenticated ? 'redirect' : 'onboarding');
  const [slide, setSlide] = useState(0);
  const [authMethod, setAuthMethod] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect
  if (isAuthenticated && step === 'redirect') {
    navigate('/feed', { replace: true });
    return null;
  }

  const onboardingSlides = [
    {
      icon: 'campaign',
      title: 'Post It',
      subtitle: 'Lost something? Report it in seconds with a photo, description, and location.',
      color: 'var(--secondary)'
    },
    {
      icon: 'explore',
      title: 'Find It',
      subtitle: 'Browse nearby lost & found items on the map. Our AI matches items automatically.',
      color: 'var(--primary)'
    },
    {
      icon: 'handshake',
      title: 'Return It',
      subtitle: 'Connect anonymously with finders and reunite with your belongings safely.',
      color: 'var(--tertiary)'
    }
  ];

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      login(authMethod, formData);
      setLoading(false);
      navigate('/feed');
    }, 800);
  };

  return (
    <div className="page" style={{ background: 'var(--surface)', justifyContent: 'center' }}>
      {step === 'onboarding' && (
        <div className="animate-fade-in" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}>
          {/* Logo */}
          <div style={{
            width: 72,
            height: 72,
            borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, var(--primary), var(--primary-container))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto var(--space-xl)',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <span className="material-symbols-rounded icon-filled" style={{ fontSize: 36, color: 'white' }}>
              location_on
            </span>
          </div>

          <h1 className="text-display-md" style={{ color: 'var(--on-surface)', marginBottom: 'var(--space-xs)' }}>
            FoundIt
          </h1>
          <p className="text-body-lg text-muted" style={{ marginBottom: 'var(--space-3xl)' }}>
            Lose less. Find more. Together.
          </p>

          {/* Slide */}
          <div style={{
            background: 'var(--surface-container-lowest)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-2xl) var(--space-xl)',
            marginBottom: 'var(--space-xl)',
            minHeight: 200,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all var(--transition-normal)'
          }}>
            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: `${onboardingSlides[slide].color}15`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 'var(--space-lg)'
            }}>
              <span className="material-symbols-rounded icon-filled" style={{
                fontSize: 32,
                color: onboardingSlides[slide].color
              }}>
                {onboardingSlides[slide].icon}
              </span>
            </div>

            <h2 className="text-headline-lg" style={{ marginBottom: 'var(--space-sm)' }}>
              {onboardingSlides[slide].title}
            </h2>
            <p className="text-body-lg text-muted" style={{ maxWidth: 280 }}>
              {onboardingSlides[slide].subtitle}
            </p>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-sm" style={{ marginBottom: 'var(--space-xl)' }}>
            {onboardingSlides.map((_, i) => (
              <button
                key={i}
                onClick={() => setSlide(i)}
                style={{
                  width: slide === i ? 24 : 8,
                  height: 8,
                  borderRadius: 'var(--radius-full)',
                  background: slide === i ? 'var(--primary)' : 'var(--outline-variant)',
                  transition: 'all var(--transition-normal)',
                  border: 'none',
                  cursor: 'pointer'
                }}
              />
            ))}
          </div>

          {/* Actions */}
          <button
            className="btn btn-primary btn-lg btn-block"
            onClick={() => {
              if (slide < 2) setSlide(slide + 1);
              else setStep('auth');
            }}
            id="landing-continue-btn"
          >
            {slide < 2 ? 'Next' : 'Get Started'}
            <span className="material-symbols-rounded">arrow_forward</span>
          </button>

          {slide < 2 && (
            <button
              className="btn btn-ghost"
              onClick={() => setStep('auth')}
              style={{ marginTop: 'var(--space-md)' }}
            >
              Skip
            </button>
          )}
        </div>
      )}

      {step === 'auth' && !authMethod && (
        <div className="animate-slide-up" style={{ padding: 'var(--space-xl)' }}>
          <button
            className="btn btn-ghost"
            onClick={() => setStep('onboarding')}
            style={{ marginBottom: 'var(--space-lg)' }}
          >
            <span className="material-symbols-rounded">arrow_back</span>
            Back
          </button>

          <h1 className="text-headline-lg" style={{ marginBottom: 'var(--space-xs)' }}>
            Welcome to FoundIt
          </h1>
          <p className="text-body-lg text-muted" style={{ marginBottom: 'var(--space-2xl)' }}>
            Sign in to post items & connect with your community.
          </p>

          <div className="flex flex-col gap-md">
            <button
              className="btn btn-block"
              onClick={() => { setAuthMethod('google'); handleLogin(); }}
              style={{
                background: 'var(--surface-container-lowest)',
                color: 'var(--on-surface)',
                padding: '1rem',
                justifyContent: 'flex-start',
                gap: 'var(--space-md)'
              }}
              id="auth-google-btn"
            >
              <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.99 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Continue with Google
            </button>

            <button
              className="btn btn-block"
              onClick={() => setAuthMethod('email')}
              style={{
                background: 'var(--surface-container-lowest)',
                color: 'var(--on-surface)',
                padding: '1rem',
                justifyContent: 'flex-start',
                gap: 'var(--space-md)'
              }}
              id="auth-email-btn"
            >
              <span className="material-symbols-rounded">mail</span>
              Continue with Email
            </button>

            <button
              className="btn btn-block"
              onClick={() => setAuthMethod('phone')}
              style={{
                background: 'var(--surface-container-lowest)',
                color: 'var(--on-surface)',
                padding: '1rem',
                justifyContent: 'flex-start',
                gap: 'var(--space-md)'
              }}
              id="auth-phone-btn"
            >
              <span className="material-symbols-rounded">phone</span>
              Continue with Phone
            </button>
          </div>

          <div style={{ marginTop: 'var(--space-2xl)', textAlign: 'center' }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                login('guest', { name: 'Guest' });
                navigate('/feed');
              }}
              id="auth-guest-btn"
            >
              Browse as Guest
            </button>
          </div>
        </div>
      )}

      {step === 'auth' && authMethod && authMethod !== 'google' && (
        <div className="animate-slide-up" style={{ padding: 'var(--space-xl)' }}>
          <button
            className="btn btn-ghost"
            onClick={() => setAuthMethod(null)}
            style={{ marginBottom: 'var(--space-lg)' }}
          >
            <span className="material-symbols-rounded">arrow_back</span>
            Back
          </button>

          <h2 className="text-headline-lg" style={{ marginBottom: 'var(--space-xl)' }}>
            {authMethod === 'email' ? 'Sign in with Email' : 'Sign in with Phone'}
          </h2>

          <div className="flex flex-col gap-lg">
            <div>
              <label className="input-label">Display Name</label>
              <input
                className="input-well"
                type="text"
                placeholder="Your name"
                value={formData.name}
                onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                id="input-name"
              />
            </div>

            {authMethod === 'email' && (
              <>
                <div>
                  <label className="input-label">Email</label>
                  <input
                    className="input-well"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                    id="input-email"
                  />
                </div>
                <div>
                  <label className="input-label">Password</label>
                  <input
                    className="input-well"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))}
                    id="input-password"
                  />
                </div>
              </>
            )}

            {authMethod === 'phone' && (
              <div>
                <label className="input-label">Phone Number</label>
                <input
                  className="input-well"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))}
                  id="input-phone"
                />
              </div>
            )}

            <button
              className="btn btn-primary btn-lg btn-block"
              onClick={handleLogin}
              disabled={loading || !formData.name}
              id="auth-submit-btn"
            >
              {loading ? (
                <>
                  <span className="material-symbols-rounded" style={{ animation: 'shake 0.5s ease infinite' }}>hourglass_empty</span>
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <span className="material-symbols-rounded">login</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
