import { useNavigate } from 'react-router-dom';

export default function TermsOfServicePage() {
  const navigate = useNavigate();

  return (
    <div className="page" style={{ maxWidth: 800 }}>
      <div className="page-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          <span className="material-symbols-rounded">arrow_back</span>
          Back
        </button>
      </div>

      <div className="page-content animate-fade-in" style={{ padding: 'var(--space-lg)', lineHeight: 1.8 }}>
        <div style={{ marginBottom: 'var(--space-2xl)' }}>
          <span className="dl-section-tag">Legal</span>
          <h1 className="text-headline-lg" style={{ marginTop: 'var(--space-md)' }}>Terms of Service</h1>
          <p className="text-label-md text-muted">Effective date: April 2026</p>
        </div>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>1. Acceptance of Terms</h2>
          <p className="text-body-lg text-muted">
            By accessing or using FoundIt ("the Service"), you agree to be bound by these Terms of Service. If you do not agree, you may not use the Service. These terms apply to all visitors, users, and others who access or use the platform.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>2. Description of Service</h2>
          <p className="text-body-lg text-muted">
            FoundIt is a community-powered lost and found platform that allows users to report lost or found items, browse nearby reports, communicate with other users, and use AI-powered matching to reunite items with their owners. The Service is provided as a Progressive Web App (PWA) accessible via web browsers.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>3. User Accounts</h2>
          <p className="text-body-lg text-muted">
            To use certain features, you must create an account using Google Sign-In, email/password, or phone number. You are responsible for maintaining the confidentiality of your account. You agree to provide accurate, current, and complete information and to update it as necessary.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>4. User Conduct</h2>
          <p className="text-body-lg text-muted">You agree not to:</p>
          <ul style={{ marginTop: 'var(--space-md)', paddingLeft: 'var(--space-xl)', color: 'var(--on-surface-variant)' }}>
            <li>Post false or misleading lost/found reports</li>
            <li>Claim items that do not belong to you</li>
            <li>Harass, threaten, or abuse other users</li>
            <li>Use the platform for illegal activities</li>
            <li>Upload inappropriate, offensive, or copyrighted content</li>
            <li>Attempt to access another user's account without permission</li>
            <li>Use automated systems to scrape or collect data from the platform</li>
          </ul>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>5. Content Ownership</h2>
          <p className="text-body-lg text-muted">
            You retain ownership of all content you post, including photos and descriptions. By posting content on FoundIt, you grant us a non-exclusive, royalty-free license to use, display, and distribute your content solely for the purpose of operating the Service.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>6. Safe Exchange Guidelines</h2>
          <p className="text-body-lg text-muted">
            FoundIt recommends using verified Safe Exchange Zones for item handovers. We are not responsible for the outcome of any meeting between users. Always meet in public, well-lit locations and exercise caution when exchanging items with strangers.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>7. Limitation of Liability</h2>
          <p className="text-body-lg text-muted">
            FoundIt is provided "as is" without warranties of any kind. We do not guarantee that lost items will be found or returned. We are not liable for any damages arising from the use of the platform, including but not limited to loss of property, personal injury, or data loss.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>8. Termination</h2>
          <p className="text-body-lg text-muted">
            We reserve the right to suspend or terminate your account if you violate these Terms of Service. You may delete your account at any time through the Settings page.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>9. Changes to Terms</h2>
          <p className="text-body-lg text-muted">
            We may update these terms from time to time. Continued use of the Service after changes constitutes acceptance of the new terms. Significant changes will be communicated via in-app notification.
          </p>
        </section>

        <div style={{ textAlign: 'center', padding: 'var(--space-xl)', borderTop: '1px solid rgba(159,172,215,0.15)' }}>
          <p className="text-label-sm text-muted">© 2026 FoundIt. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
