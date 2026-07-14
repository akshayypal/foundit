import { useNavigate } from 'react-router-dom';

export default function SafetyTipsPage() {
  const navigate = useNavigate();

  const tips = [
    {
      icon: 'location_city',
      title: 'Meet in Public Places',
      desc: 'Always arrange exchanges in busy, well-lit public locations. Police station lobbies, community centers, and 24/7 cafes with security cameras are ideal Safe Exchange Zones.',
      color: 'var(--primary)'
    },
    {
      icon: 'group',
      title: 'Bring a Friend',
      desc: 'Never meet alone. Bring a friend or family member with you when exchanging items. Inform someone you trust about the meeting time, place, and the person you\'re meeting.',
      color: 'var(--secondary)'
    },
    {
      icon: 'schedule',
      title: 'Meet During Daylight',
      desc: 'Arrange meetups during daytime hours whenever possible. If you must meet in the evening, choose a well-lit location with active foot traffic.',
      color: 'var(--tertiary)'
    },
    {
      icon: 'verified_user',
      title: 'Verify Ownership',
      desc: 'Before handing over an item, ask the claimant to describe it in detail — specific scratches, contents, serial numbers, or unique features. This protects both parties.',
      color: 'var(--primary)'
    },
    {
      icon: 'chat',
      title: 'Use In-App Chat Only',
      desc: 'Keep all communication within the FoundIt app. Avoid sharing personal phone numbers, social media, or home addresses until you have established trust.',
      color: 'var(--secondary)'
    },
    {
      icon: 'report',
      title: 'Trust Your Instincts',
      desc: 'If something feels off about a conversation or meeting, trust your gut and cancel. You can report suspicious users through the app and our team will investigate.',
      color: 'var(--error)'
    },
    {
      icon: 'photo_camera',
      title: 'Document Everything',
      desc: 'Take photos of the item before and during the exchange. This creates a record of the handover and can help resolve any disputes that may arise.',
      color: 'var(--tertiary)'
    },
    {
      icon: 'local_police',
      title: 'Report Valuable Items',
      desc: 'For high-value items (electronics, jewelry, documents), consider filing a report with local police. Having an official record helps prove legitimate ownership.',
      color: 'var(--primary)'
    }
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
          <span className="dl-section-tag">Your Safety Matters</span>
          <h1 className="text-headline-lg" style={{ marginTop: 'var(--space-md)' }}>Safety Tips</h1>
          <p className="text-body-lg text-muted" style={{ maxWidth: 520, margin: '0 auto', marginTop: 'var(--space-sm)' }}>
            Your safety is our top priority. Follow these guidelines when exchanging lost and found items with other community members.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 'var(--space-lg)' }}>
          {tips.map((tip, i) => (
            <div key={i} className="card" style={{ padding: 'var(--space-xl)', display: 'flex', gap: 'var(--space-lg)', alignItems: 'flex-start' }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%', flexShrink: 0,
                background: `${tip.color}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <span className="material-symbols-rounded icon-filled" style={{ fontSize: 24, color: tip.color }}>{tip.icon}</span>
              </div>
              <div>
                <h3 className="text-title-md" style={{ marginBottom: 'var(--space-xs)' }}>{tip.title}</h3>
                <p className="text-body-md text-muted" style={{ lineHeight: 1.6 }}>{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{
          marginTop: 'var(--space-2xl)', padding: 'var(--space-xl)',
          background: 'rgba(98, 161, 254, 0.08)', textAlign: 'center'
        }}>
          <span className="material-symbols-rounded" style={{ fontSize: 36, color: 'var(--primary)', marginBottom: 'var(--space-sm)', display: 'block' }}>emergency</span>
          <h3 className="text-title-md" style={{ marginBottom: 'var(--space-sm)' }}>Emergency?</h3>
          <p className="text-body-md text-muted">
            If you feel threatened or are in immediate danger, call <strong>112</strong> (India Emergency) or your local emergency number immediately. Do not attempt to handle dangerous situations on your own.
          </p>
        </div>

        <div style={{ textAlign: 'center', padding: 'var(--space-xl)', marginTop: 'var(--space-xl)', borderTop: '1px solid rgba(159,172,215,0.15)' }}>
          <p className="text-label-sm text-muted">© 2026 FoundIt. Your safety is our priority.</p>
        </div>
      </div>
    </div>
  );
}
