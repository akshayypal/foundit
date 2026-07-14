import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [activeModal, setActiveModal] = useState(null);
  const [inputValue, setInputValue] = useState('');

  const openModal = (field, currentValue) => {
    setActiveModal(field);
    setInputValue(currentValue || '');
  };

  const saveModal = () => {
    if (inputValue.trim()) {
      if (activeModal === 'Display Name') updateProfile({ displayName: inputValue.trim() });
      if (activeModal === 'Email') updateProfile({ email: inputValue.trim() });
      if (activeModal === 'Phone') updateProfile({ phone: inputValue.trim() });
    }
    setActiveModal(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="page pb-20 relative">
      <div className="page-header">
        <h1 className="text-headline-lg">Settings</h1>
      </div>

      <div className="page-content animate-fade-in" style={{ padding: 'var(--space-md)' }}>
        {/* Account Settings */}
        <div className="section" style={{ marginBottom: 'var(--space-xl)' }}>
          <h3 className="text-title-md" style={{ marginBottom: 'var(--space-sm)', color: 'var(--primary)' }}>
            Account Settings
          </h3>
          <div className="card" style={{ padding: 'var(--space-md)' }}>
            <div className="flex items-center justify-between" style={{ padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <p className="text-body-lg">Email Address</p>
                <p className="text-label-md text-muted">{user?.email || 'Not connected'}</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => openModal('Email', user?.email)}>Edit</button>
            </div>
            <div className="flex items-center justify-between" style={{ padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <p className="text-body-lg">Phone Number</p>
                <p className="text-label-md text-muted">{user?.phone || 'Not connected'}</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => openModal('Phone', user?.phone)}>Edit</button>
            </div>
            <div className="flex items-center justify-between" style={{ padding: 'var(--space-sm) 0' }}>
              <div>
                <p className="text-body-lg">Password</p>
                <p className="text-label-md text-muted">********</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => openModal('Password', '')}>Change</button>
            </div>
          </div>
        </div>

        {/* Profile Settings */}
        <div className="section" style={{ marginBottom: 'var(--space-xl)' }}>
          <h3 className="text-title-md" style={{ marginBottom: 'var(--space-sm)', color: 'var(--primary)' }}>
            Profile Settings
          </h3>
          <div className="card" style={{ padding: 'var(--space-md)' }}>
            <div className="flex items-center justify-between" style={{ padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <p className="text-body-lg">Display Name</p>
                <p className="text-label-md text-muted">{user?.displayName}</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => openModal('Display Name', user?.displayName)}>Edit</button>
            </div>
            <div className="flex items-center justify-between" style={{ padding: 'var(--space-sm) 0' }}>
              <div>
                <p className="text-body-lg">Notification Preferences</p>
                <p className="text-label-md text-muted">Push & Email alerts</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => openModal('Notifications', '')}>Manage</button>
            </div>
          </div>
        </div>

        {/* App Settings */}
        <div className="section" style={{ marginBottom: 'var(--space-xl)' }}>
          <h3 className="text-title-md" style={{ marginBottom: 'var(--space-sm)', color: 'var(--primary)' }}>
            App Settings
          </h3>
          <div className="card" style={{ padding: 'var(--space-md)' }}>
            <div className="flex items-center justify-between" style={{ padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <p className="text-body-lg flex items-center gap-sm">
                  <span className="material-symbols-rounded icon-sm">
                    {isDark ? 'dark_mode' : 'light_mode'}
                  </span>
                  Dark Mode
                </p>
                <p className="text-label-md text-muted">Current: {isDark ? 'On' : 'Off'}</p>
              </div>
              <button
                className={`btn btn-sm ${isDark ? 'btn-primary' : 'btn-ghost'}`}
                onClick={toggleTheme}
                style={{ borderRadius: 'var(--radius-full)' }}
              >
                {isDark ? 'Turn Off' : 'Turn On'}
              </button>
            </div>
            <div className="flex items-center justify-between" style={{ padding: 'var(--space-sm) 0' }}>
              <div>
                <p className="text-body-lg flex items-center gap-sm">
                  <span className="material-symbols-rounded icon-sm">language</span>
                  Language
                </p>
                <p className="text-label-md text-muted">English (US)</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => openModal('Language', 'English (US)')}>Change</button>
            </div>
          </div>
        </div>

         {/* Support */}
         <div className="section" style={{ marginBottom: 'var(--space-xl)' }}>
          <h3 className="text-title-md" style={{ marginBottom: 'var(--space-sm)', color: 'var(--primary)' }}>
            Support & About
          </h3>
          <div className="card" style={{ padding: 'var(--space-md)' }}>
            <div className="flex items-center justify-between card-interactive" style={{ padding: 'var(--space-sm)', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => openModal('Help Center', '')}>
              <p className="text-body-lg">Help Center</p>
              <span className="material-symbols-rounded text-muted">chevron_right</span>
            </div>
            <div className="flex items-center justify-between card-interactive" style={{ padding: 'var(--space-sm)', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => openModal('Privacy Policy', '')}>
              <p className="text-body-lg">Privacy Policy</p>
              <span className="material-symbols-rounded text-muted">chevron_right</span>
            </div>
            <div className="flex items-center justify-between card-interactive" style={{ padding: 'var(--space-sm)', cursor: 'pointer' }} onClick={() => openModal('Terms of Service', '')}>
              <p className="text-body-lg">Terms of Service</p>
              <span className="material-symbols-rounded text-muted">chevron_right</span>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div style={{ marginTop: 'var(--space-2xl)', textAlign: 'center' }}>
          <button
            className="btn btn-ghost btn-lg btn-block"
            onClick={handleLogout}
            style={{ color: 'var(--error)', marginBottom: 'var(--space-md)' }}
          >
            <span className="material-symbols-rounded">logout</span>
            Sign Out
          </button>
          <p className="text-label-sm text-muted">FoundIt App Version 1.0.0</p>
        </div>

      </div>

      {/* Editor Modal Overlay */}
      {activeModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 'var(--space-md)'
        }}
        onClick={() => setActiveModal(null)}>
          <div className="card animate-fade-in" style={{ 
            width: '100%', maxWidth: 400, padding: 'var(--space-lg)',
            background: 'var(--surface)', border: '1px solid var(--outline-variant)'
          }}
          onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between" style={{ marginBottom: 'var(--space-md)' }}>
              <h3 className="text-title-lg">
                {['Help Center', 'Privacy Policy', 'Terms of Service'].includes(activeModal) 
                  ? activeModal 
                  : `Edit ${activeModal}`}
              </h3>
              <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setActiveModal(null)}>
                <span className="material-symbols-rounded flex-center">close</span>
              </button>
            </div>

            {/* Modal Body Based on Type */}
            {['Display Name', 'Email', 'Phone'].includes(activeModal) && (
              <>
                <div className="input-group" style={{ marginBottom: 'var(--space-lg)' }}>
                  <input
                    type={activeModal === 'Email' ? 'email' : activeModal === 'Phone' ? 'tel' : 'text'}
                    className="input"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={`Enter your ${activeModal.toLowerCase()}`}
                    autoFocus
                  />
                </div>
                <div className="flex gap-sm justify-end">
                  <button className="btn btn-ghost" onClick={() => setActiveModal(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={saveModal}>Save Changes</button>
                </div>
              </>
            )}

            {activeModal === 'Password' && (
              <>
                <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                  <input type="password" className="input" placeholder="Current Password" />
                </div>
                <div className="input-group" style={{ marginBottom: 'var(--space-lg)' }}>
                  <input type="password" className="input" placeholder="New Password" />
                </div>
                <div className="flex gap-sm justify-end">
                  <button className="btn btn-ghost" onClick={() => setActiveModal(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={() => { setActiveModal(null); }}>Update Password</button>
                </div>
              </>
            )}

            {activeModal === 'Notifications' && (
              <>
                <div className="flex items-center justify-between" style={{ padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--border)' }}>
                  <p className="text-body-md">Push Notifications</p>
                  <input type="checkbox" defaultChecked={true} style={{ accentColor: 'var(--primary)', width: 18, height: 18 }} />
                </div>
                <div className="flex items-center justify-between" style={{ padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--border)' }}>
                  <p className="text-body-md">Email Digests</p>
                  <input type="checkbox" defaultChecked={false} style={{ accentColor: 'var(--primary)', width: 18, height: 18 }} />
                </div>
                <div className="flex items-center justify-between" style={{ padding: 'var(--space-sm) 0', marginBottom: 'var(--space-md)' }}>
                  <p className="text-body-md">Marketing Updates</p>
                  <input type="checkbox" defaultChecked={false} style={{ accentColor: 'var(--primary)', width: 18, height: 18 }} />
                </div>
                <div className="flex justify-end">
                  <button className="btn btn-primary" onClick={() => setActiveModal(null)}>Save Preferences</button>
                </div>
              </>
            )}

            {activeModal === 'Language' && (
              <>
                <div className="input-group" style={{ marginBottom: 'var(--space-lg)' }}>
                  <select className="input" value={inputValue} onChange={(e) => setInputValue(e.target.value)}>
                    <option value="English (US)">English (US)</option>
                    <option value="English (UK)">English (UK)</option>
                    <option value="Hindi">Hindi (हिंदी)</option>
                    <option value="Spanish">Spanish (Español)</option>
                  </select>
                </div>
                <div className="flex gap-sm justify-end">
                  <button className="btn btn-ghost" onClick={() => setActiveModal(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={() => setActiveModal(null)}>Apply Language</button>
                </div>
              </>
            )}

            {['Help Center', 'Privacy Policy', 'Terms of Service'].includes(activeModal) && (
              <>
                <div style={{ height: 200, overflowY: 'auto', marginBottom: 'var(--space-md)' }}>
                  <p className="text-body-md text-muted line-clamp-none">
                    This is a placeholder for the {activeModal} document. In a production environment, this would contain the full legal text or link to answering forms...
                    <br/><br/>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                  </p>
                </div>
                <div className="flex justify-end">
                  <button className="btn btn-primary" onClick={() => setActiveModal(null)}>Acknowledge</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
