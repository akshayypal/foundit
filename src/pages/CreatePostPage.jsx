import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import PhotoUpload from '../components/PhotoUpload';
import MapView from '../components/MapView';
import StepProgress from '../components/StepProgress';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../utils/helpers';

const STEP_LABELS = ['Type', 'Details', 'Location'];
const TOTAL_STEPS = 3;

export default function CreatePostPage() {
  const navigate = useNavigate();
  const { createPost } = useData();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState('forward'); // 'forward' | 'back'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shakeNext, setShakeNext] = useState(false);
  const [formData, setFormData] = useState({
    type: '',
    category: '',
    title: '',
    description: '',
    photos: [],
    location: { lat: 12.9716, lng: 77.5946, address: '' },
    dateLostFound: new Date().toISOString().slice(0, 16),
    custody: ''
  });

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    switch (step) {
      case 1: return formData.type !== '' && formData.category !== '';
      case 2: return formData.title.trim().length >= 5;
      case 3: return formData.location.address.trim() !== '';
      default: return true;
    }
  };

  const goNext = () => {
    if (!canProceed()) {
      setShakeNext(true);
      setTimeout(() => setShakeNext(false), 500);
      return;
    }
    setDirection('forward');
    setStep(s => s + 1);
  };

  const goBack = () => {
    setDirection('back');
    setStep(s => s - 1);
  };

  const handleSubmit = async () => {
    if (!canProceed() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const post = await createPost(formData);
      navigate(`/item/${post.id}`);
    } catch (e) {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="page">
        <div className="empty-state">
          <span className="material-symbols-rounded empty-state-icon">lock</span>
          <h3 className="empty-state-title">Sign in required</h3>
          <p className="empty-state-desc">You need to sign in to report an item</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>Sign In</button>
        </div>
      </div>
    );
  }

  const slideClass = direction === 'forward' ? 'step-slide' : 'step-slide-back';

  return (
    <div className="page" style={{ maxWidth: 680 }}>
      {/* Header */}
      <div className="page-header">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => step > 1 ? goBack() : navigate(-1)}
        >
          <span className="material-symbols-rounded">arrow_back</span>
          {step > 1 ? 'Back' : 'Cancel'}
        </button>
        <span className="text-label-lg text-muted">Step {step} of {TOTAL_STEPS}</span>
      </div>

      {/* Step Progress */}
      <div style={{ padding: '0 var(--space-lg)', marginTop: 'var(--space-sm)' }}>
        <StepProgress currentStep={step} totalSteps={TOTAL_STEPS} labels={STEP_LABELS} />
      </div>

      <div className="page-content animate-slide-up" style={{ paddingTop: 'var(--space-xl)' }}>
        <h1 className="text-headline-lg" style={{ marginBottom: 'var(--space-xs)' }}>
          Report an Item
        </h1>
        <p className="text-body-md text-muted" style={{ marginBottom: 'var(--space-2xl)' }}>
          Your community is here to help you reunite with your belongings.
        </p>

        {/* Step 1: Type + Category */}
        {step === 1 && (
          <div key="step1" className={`flex flex-col gap-lg ${slideClass}`}>
            <p className="text-title-md">What happened?</p>
            <button
              className={`card card-interactive ${formData.type === 'lost' ? 'card-elevated' : ''}`}
              onClick={() => updateField('type', 'lost')}
              style={{
                display: 'flex',
                gap: 'var(--space-md)',
                alignItems: 'center',
                border: formData.type === 'lost' ? '2px solid var(--secondary)' : '2px solid transparent',
                textAlign: 'left'
              }}
              id="type-lost-btn"
            >
              <div style={{
                width: 56, height: 56,
                borderRadius: 'var(--radius-md)',
                background: 'var(--lost-bg)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0
              }}>
                <span className="material-symbols-rounded icon-filled" style={{ fontSize: 28, color: 'var(--lost-color)' }}>search</span>
              </div>
              <div>
                <h3 className="text-title-md">I Lost Something</h3>
                <p className="text-body-md text-muted">Report a lost item so nearby finders can help</p>
              </div>
            </button>

            <button
              className={`card card-interactive ${formData.type === 'found' ? 'card-elevated' : ''}`}
              onClick={() => updateField('type', 'found')}
              style={{
                display: 'flex',
                gap: 'var(--space-md)',
                alignItems: 'center',
                border: formData.type === 'found' ? '2px solid var(--primary)' : '2px solid transparent',
                textAlign: 'left'
              }}
              id="type-found-btn"
            >
              <div style={{
                width: 56, height: 56,
                borderRadius: 'var(--radius-md)',
                background: 'rgba(98, 161, 254, 0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0
              }}>
                <span className="material-symbols-rounded icon-filled" style={{ fontSize: 28, color: 'var(--found-color)' }}>visibility</span>
              </div>
              <div>
                <h3 className="text-title-md">I Found Something</h3>
                <p className="text-body-md text-muted">Help someone by reporting a found item</p>
              </div>
            </button>

            {/* Category picker appears once type is selected */}
            {formData.type && (
              <div style={{ marginTop: 'var(--space-sm)' }}>
                <p className="text-title-md" style={{ marginBottom: 'var(--space-lg)' }}>What kind of item?</p>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 'var(--space-md)'
                }}>
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <button
                      key={key}
                      className={`card ${formData.category === key ? 'card-elevated' : ''}`}
                      onClick={() => updateField('category', key)}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 'var(--space-sm)',
                        padding: 'var(--space-lg) var(--space-sm)',
                        border: formData.category === key ? '2px solid var(--primary)' : '2px solid transparent',
                        cursor: 'pointer',
                        transition: 'all var(--transition-fast)'
                      }}
                      id={`category-${key}-btn`}
                    >
                      <span className="material-symbols-rounded" style={{
                        fontSize: 32,
                        color: formData.category === key ? 'var(--primary)' : 'var(--outline)'
                      }}>
                        {CATEGORY_ICONS[key]}
                      </span>
                      <span className="text-label-lg" style={{
                        color: formData.category === key ? 'var(--primary)' : 'var(--on-surface-variant)'
                      }}>
                        {label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Hint when neither type nor category selected */}
            {!canProceed() && formData.type && !formData.category && (
              <p className="text-label-sm text-muted" style={{ textAlign: 'center', marginTop: 'var(--space-sm)' }}>
                👆 Select a category to continue
              </p>
            )}
          </div>
        )}

        {/* Step 2: Title + Description + Photos */}
        {step === 2 && (
          <div key="step2" className={`flex flex-col gap-lg ${slideClass}`}>
            <p className="text-title-md">Describe the item</p>

            <div>
              <label className="input-label">Title *</label>
              <input
                className="input-well"
                type="text"
                placeholder={formData.type === 'lost' ? 'e.g., Black leather wallet with HDFC card' : 'e.g., Found car keys near food court'}
                value={formData.title}
                onChange={(e) => updateField('title', e.target.value)}
                maxLength={80}
                id="post-title-input"
              />
              <span className="text-label-sm text-muted" style={{ marginTop: 4, display: 'block' }}>
                {formData.title.length}/80
                {formData.title.trim().length > 0 && formData.title.trim().length < 5 && (
                  <span style={{ color: 'var(--error)', marginLeft: 8 }}>— at least 5 characters needed</span>
                )}
              </span>
            </div>

            <div>
              <label className="input-label">Description</label>
              <textarea
                className="input-well"
                placeholder="Add any details that would help identify the item — color, brand, distinguishing marks, contents..."
                value={formData.description}
                onChange={(e) => updateField('description', e.target.value)}
                maxLength={500}
                id="post-desc-input"
              />
              <span className="text-label-sm text-muted" style={{ marginTop: 4, display: 'block' }}>
                {formData.description.length}/500
              </span>
            </div>

            <PhotoUpload
              photos={formData.photos}
              onPhotosChange={(photos) => updateField('photos', photos)}
            />
          </div>
        )}

        {/* Step 3: Date + Location + Custody + Review */}
        {step === 3 && (
          <div key="step3" className={`flex flex-col gap-lg ${slideClass}`}>
            <p className="text-title-md">When &amp; where?</p>

            <div>
              <label className="input-label">Date &amp; Time</label>
              <input
                className="input-well"
                type="datetime-local"
                value={formData.dateLostFound}
                onChange={(e) => updateField('dateLostFound', e.target.value)}
                id="post-datetime-input"
              />
            </div>

            <div>
              <label className="input-label">
                {formData.type === 'lost' ? 'Where did you last see it?' : 'Where did you find it?'}
              </label>
              <div style={{ position: 'relative' }}>
                <span className="material-symbols-rounded" style={{
                  position: 'absolute', left: 14, top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--outline)', fontSize: 20
                }}>location_on</span>
                <input
                  className="input-well"
                  type="text"
                  placeholder="e.g., MG Road, Bangalore"
                  value={formData.location.address}
                  onChange={(e) => updateField('location', { ...formData.location, address: e.target.value })}
                  style={{ paddingLeft: 42, paddingRight: 40 }}
                  id="post-location-input"
                />
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', padding: 4 }}
                  onClick={() => {
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition((pos) => {
                        updateField('location', {
                          ...formData.location,
                          lat: pos.coords.latitude,
                          lng: pos.coords.longitude,
                          address: 'Current Location'
                        });
                      });
                    }
                  }}
                  title="Use Current Location"
                >
                  <span className="material-symbols-rounded text-primary" style={{ fontSize: 20 }}>my_location</span>
                </button>
              </div>
            </div>

            {/* Map Preview */}
            <MapView
              posts={[]}
              center={[formData.location.lat, formData.location.lng]}
              zoom={15}
              showUserLocation={true}
              userLocation={{ lat: formData.location.lat, lng: formData.location.lng }}
              height="180px"
            />

            {/* Custody for found items */}
            {formData.type === 'found' && (
              <div>
                <label className="input-label">Where is the item now?</label>
                <div className="flex flex-col gap-sm">
                  {[
                    { value: 'with_me', label: 'With me', icon: 'person' },
                    { value: 'left_at_location', label: 'Left at the location', icon: 'location_on' },
                    { value: 'handed_to_authority', label: 'Handed to security/authority', icon: 'security' }
                  ].map(opt => (
                    <button
                      key={opt.value}
                      className={`chip ${formData.custody === opt.value ? 'chip-active' : ''}`}
                      onClick={() => updateField('custody', opt.value)}
                      style={{ justifyContent: 'flex-start', padding: '0.75rem 1rem' }}
                    >
                      <span className="material-symbols-rounded icon-sm">{opt.icon}</span>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Review Summary Card */}
            <div className="card" style={{
              padding: 'var(--space-lg)',
              background: 'var(--surface-container)',
              border: '1px solid var(--outline-variant)',
              borderRadius: 'var(--radius-lg)'
            }}>
              <p className="text-label-lg text-muted" style={{ marginBottom: 'var(--space-md)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Review Summary
              </p>
              <div className="flex flex-col gap-sm">
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                  <span
                    className="chip"
                    style={{
                      background: formData.type === 'lost' ? 'var(--lost-bg)' : 'rgba(98, 161, 254, 0.2)',
                      color: formData.type === 'lost' ? 'var(--lost-color)' : 'var(--found-color)',
                      border: 'none',
                      fontWeight: 600
                    }}
                  >
                    {formData.type === 'lost' ? '🔍 Lost' : '👁️ Found'}
                  </span>
                  {formData.category && (
                    <span className="chip">
                      <span className="material-symbols-rounded icon-sm">{CATEGORY_ICONS[formData.category]}</span>
                      {CATEGORY_LABELS[formData.category]}
                    </span>
                  )}
                </div>
                {formData.title && (
                  <p className="text-body-md" style={{ fontWeight: 600 }}>{formData.title}</p>
                )}
                {formData.photos.length > 0 && (
                  <p className="text-label-sm text-muted">
                    <span className="material-symbols-rounded icon-sm">photo_library</span>
                    {' '}{formData.photos.length} photo{formData.photos.length !== 1 ? 's' : ''} attached
                  </p>
                )}
                {formData.location.address && (
                  <p className="text-label-sm text-muted">
                    <span className="material-symbols-rounded icon-sm">location_on</span>
                    {' '}{formData.location.address}
                  </p>
                )}
              </div>
            </div>

            {!canProceed() && (
              <p className="text-label-sm" style={{ color: 'var(--error)', textAlign: 'center' }}>
                📍 Please enter a location to continue
              </p>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-md" style={{ marginTop: 'var(--space-2xl)', paddingBottom: 'var(--space-xl)' }}>
          {step < TOTAL_STEPS ? (
            <button
              className={`btn btn-primary btn-lg btn-block${shakeNext ? ' shake' : ''}`}
              onClick={goNext}
              id="post-next-btn"
            >
              Continue
              <span className="material-symbols-rounded">arrow_forward</span>
            </button>
          ) : (
            <button
              className={`btn btn-primary btn-lg btn-block${shakeNext ? ' shake' : ''}`}
              onClick={handleSubmit}
              disabled={!canProceed() || isSubmitting}
              id="post-submit-btn"
            >
              {isSubmitting ? (
                <>
                  <span
                    className="material-symbols-rounded"
                    style={{ animation: 'spin 0.8s linear infinite', display: 'inline-block' }}
                  >progress_activity</span>
                  Posting…
                </>
              ) : (
                <>
                  <span className="material-symbols-rounded">campaign</span>
                  {formData.type === 'lost' ? 'Post Lost Report' : 'Post Found Report'}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
