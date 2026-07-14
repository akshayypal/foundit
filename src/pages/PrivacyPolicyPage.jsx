import { useNavigate } from 'react-router-dom';

export default function PrivacyPolicyPage() {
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
          <h1 className="text-headline-lg" style={{ marginTop: 'var(--space-md)' }}>Privacy Policy</h1>
          <p className="text-label-md text-muted">Last updated: April 2026</p>
        </div>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>1. Information We Collect</h2>
          <p className="text-body-lg text-muted">
            When you use FoundIt, we collect information you provide directly, including your name, email address, phone number, and profile information. When you create a lost or found report, we collect the item description, photos, and location data you provide.
          </p>
          <ul style={{ marginTop: 'var(--space-md)', paddingLeft: 'var(--space-xl)', color: 'var(--on-surface-variant)' }}>
            <li>Account information (name, email, phone number)</li>
            <li>Item reports (descriptions, photos, categories)</li>
            <li>Location data (only when you explicitly grant permission)</li>
            <li>Chat messages between users</li>
            <li>Device information and usage analytics</li>
          </ul>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>2. How We Use Your Information</h2>
          <p className="text-body-lg text-muted">
            We use the information we collect to operate, maintain, and improve FoundIt's services. Specifically:
          </p>
          <ul style={{ marginTop: 'var(--space-md)', paddingLeft: 'var(--space-xl)', color: 'var(--on-surface-variant)' }}>
            <li>To match lost items with found items using our AI engine</li>
            <li>To display nearby reports on the map</li>
            <li>To facilitate communication between users via in-app chat</li>
            <li>To send notifications about potential matches</li>
            <li>To prevent fraud and ensure platform safety</li>
          </ul>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>3. Data Sharing & Third Parties</h2>
          <p className="text-body-lg text-muted">
            We do not sell your personal information to third parties. We may share data with Google Firebase (our infrastructure provider) for authentication, database, and hosting services. All data is processed in accordance with Google's data processing terms.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>4. Location Data</h2>
          <p className="text-body-lg text-muted">
            FoundIt uses location data to show nearby lost and found items. Location access is entirely optional and requires your explicit browser permission. You can revoke location access at any time through your browser settings. We never track your location in the background.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>5. Data Security</h2>
          <p className="text-body-lg text-muted">
            We implement industry-standard security measures including encrypted data transmission (HTTPS/TLS), secure Firebase Authentication, and Firestore security rules that restrict data access to authorized users only.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>6. Your Rights</h2>
          <p className="text-body-lg text-muted">
            You have the right to access, correct, or delete your personal data at any time. You can update your profile through the Settings page. To request complete account deletion, please contact us at support@foundit-app.com.
          </p>
        </section>

        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="text-title-lg" style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>7. Contact Us</h2>
          <p className="text-body-lg text-muted">
            If you have questions about this Privacy Policy, please reach out to us at <strong>support@foundit-app.com</strong> or visit our Contact Support page.
          </p>
        </section>

        <div style={{ textAlign: 'center', padding: 'var(--space-xl)', borderTop: '1px solid rgba(159,172,215,0.15)' }}>
          <p className="text-label-sm text-muted">© 2026 FoundIt. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
