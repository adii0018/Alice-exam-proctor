import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Shield } from 'lucide-react';

const HIDDEN_PREFIXES = ['/student', '/teacher', '/admin'];

export default function PrivacyAlert() {
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);

  const isDashboardOrExam = HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  useEffect(() => {
    if (isDashboardOrExam) {
      setShow(false);
      return;
    }
    const consent = localStorage.getItem('alice_cookie_consent');
    if (!consent) {
      const t = setTimeout(() => setShow(true), 1200);
      return () => clearTimeout(t);
    }
  }, [isDashboardOrExam]);

  const handleAccept = () => {
    localStorage.setItem('alice_cookie_consent', 'accepted');
    setShow(false);
  };

  const handleDecline = () => {
    localStorage.setItem('alice_cookie_consent', 'declined');
    setShow(false);
  };

  if (!show || isDashboardOrExam) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: 20,
      left: 20,
      zIndex: 99999,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      background: 'rgba(13, 16, 23, 0.88)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      padding: '14px 18px',
      borderRadius: 14,
      boxShadow: '0 12px 36px rgba(0,0,0,0.55)',
      maxWidth: 'min(420px, calc(100% - 40px))',
      width: 'max-content',
      animation: 'slide-up-cookie 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
    }}>
      <style>{`
        @keyframes slide-up-cookie {
          from { transform: translateY(80px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @media (max-width: 768px) {
          .privacy-alert-inner {
            flex-direction: column;
            align-items: flex-start !important;
            text-align: left;
            gap: 12px !important;
          }
          .privacy-btn-group {
            width: 100%;
            justify-content: flex-end;
          }
        }
      `}</style>

      <div className="privacy-alert-inner" style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ 
            width: 34, height: 34, borderRadius: '50%', 
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e4e4e7', flexShrink: 0 
          }}>
            <Shield size={16} />
          </div>
          
          <div>
            <div style={{ color: '#fafafa', fontWeight: 600, fontSize: '0.82rem', marginBottom: 2 }}>We value your privacy</div>
            <div style={{ color: '#a1a1aa', fontSize: '0.75rem', lineHeight: 1.45 }}>
              We use cookies to enhance your experience and analyze traffic.
            </div>
          </div>
        </div>

        <div className="privacy-btn-group" style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button 
            onClick={handleDecline}
            style={{ 
              background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', color: '#d4d4d8',
              padding: '6px 12px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
              transition: 'background 0.2s', whiteSpace: 'nowrap'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
          >
            Decline
          </button>
          <button 
            onClick={handleAccept}
            style={{ 
              background: '#ffffff', border: '1px solid rgba(255,255,255,0.9)', color: '#09090b',
              padding: '6px 12px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
              transition: 'background 0.2s', whiteSpace: 'nowrap'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#e4e4e7'}
            onMouseOut={(e) => e.currentTarget.style.background = '#ffffff'}
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}
