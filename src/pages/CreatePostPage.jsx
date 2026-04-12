import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import PhotoUpload from '../components/PhotoUpload';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../utils/helpers';

export default function CreatePostPage() {
  const navigate = useNavigate();
  const { createPost } = useData();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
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

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    switch (step) {
      case 1: return formData.type !== '';
      case 2: return formData.category !== '';
      case 3: return formData.title.trim().length >= 5;
      case 4: return formData.location.address.trim() !== '';
      default: return true;
    }
  };

  const handleSubmit = () => {
    const post = createPost(formData);
    navigate(`/item/${post.id}`);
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

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <button className="btn btn-ghost btn-sm" onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)}>
          <span className="material-symbols-rounded">arrow_back</span>
          {step > 1 ? 'Back' : 'Cancel'}
        </button>
        <span className="text-label-lg text-muted">Step {step} of {totalSteps}</span>
      </div>

      {/* Progress Bar */}
      <div style={{
        height: 3,
        background: 'var(--surface-container)',
        margin: '0 var(--space-lg)'
      }}>
        <div style={{
          height: '100%',
          width: `${progress}%`,
          background: 'linear-gradient(90deg, var(--primary), var(--primary-container))',
          borderRadius: 'var(--radius-full)',
          transition: 'width var(--transition-normal)'
        }} />
      </div>

      <div className="page-content animate-slide-up" style={{ paddingTop: 'var(--space-xl)' }}>
        <h1 className="text-headline-lg" style={{ marginBottom: 'var(--space-xs)' }}>
          Report an Item
        </h1>
        <p className="text-body-md text-muted" style={{ marginBottom: 'var(--space-2xl)' }}>
          Your community is here to help you reunite with your belongings.
        </p>

        {/* Step 1: Type Selection */}
        {step === 1 && (
          <div className="flex flex-col gap-lg">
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
                width: 56,
                height: 56,
                borderRadius: 'var(--radius-md)',
                background: 'var(--lost-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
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
                width: 56,
                height: 56,
                borderRadius: 'var(--radius-md)',
                background: 'rgba(98, 161, 254, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <span className="material-symbols-rounded icon-filled" style={{ fontSize: 28, color: 'var(--found-color)' }}>visibility</span>
              </div>
              <div>
                <h3 className="text-title-md">I Found Something</h3>
                <p className="text-body-md text-muted">Help someone by reporting a found item</p>
              </div>
            </button>
          </div>
        )}

        {/* Step 2: Category */}
        {step === 2 && (
          <div>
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

        {/* Step 3: Details */}
        {step === 3 && (
          <div className="flex flex-col gap-lg">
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
          </div>
        )}

        {/* Step 4: Location & Time */}
        {step === 4 && (
          <div className="flex flex-col gap-lg">
            <p className="text-title-md">When & where?</p>

            <div>
              <label className="input-label">
                {formData.type === 'lost' ? 'Where did you last see it?' : 'Where did you find it?'}
              </label>
              <div style={{ position: 'relative' }}>
                <span className="material-symbols-rounded" style={{
                  position: 'absolute',
                  left: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--outline)',
                  fontSize: 20
                }}>location_on</span>
                <input
                  className="input-well"
                  type="text"
                  placeholder="e.g., MG Road, Bangalore"
                  value={formData.location.address}
                  onChange={(e) => updateField('location', { ...formData.location, address: e.target.value })}
                  style={{ paddingLeft: 42 }}
                  id="post-location-input"
                />
              </div>
            </div>

            <div>
              <label className="input-label">Date & Time</label>
              <input
                className="input-well"
                type="datetime-local"
                value={formData.dateLostFound}
                onChange={(e) => updateField('dateLostFound', e.target.value)}
                id="post-datetime-input"
              />
            </div>

            {/* Location Map Preview */}
            <div style={{
              height: 160,
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, var(--surface-container), var(--surface-container-high))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 'var(--space-sm)'
            }}>
              <span className="material-symbols-rounded" style={{ fontSize: 36, color: 'var(--outline)' }}>map</span>
              <p className="text-label-md text-muted">Map preview — add Google Maps API key</p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-md" style={{ marginTop: 'var(--space-2xl)', paddingBottom: 'var(--space-xl)' }}>
          {step < totalSteps ? (
            <button
              className="btn btn-primary btn-lg btn-block"
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
              id="post-next-btn"
            >
              Continue
              <span className="material-symbols-rounded">arrow_forward</span>
            </button>
          ) : (
            <button
              className="btn btn-primary btn-lg btn-block"
              onClick={handleSubmit}
              disabled={!canProceed()}
              id="post-submit-btn"
            >
              <span className="material-symbols-rounded">campaign</span>
              {formData.type === 'lost' ? 'Post Lost Report' : 'Post Found Report'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
