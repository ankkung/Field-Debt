import { navBtnStyle } from '../design/tokens.js';

export default function BottomNav({ screen, onNavigate }) {
  return (
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(255,255,255,.95)', backdropFilter: 'blur(12px)', borderTop: '1px solid var(--ink-100)', display: 'flex', padding: '8px 0 26px' }}>
      <button onClick={() => onNavigate('home')} className="fcp-tap" style={navBtnStyle(screen === 'home')}><span style={{ fontSize: 20 }}>🏠</span><span style={{ fontSize: 10 }}>หน้าหลัก</span></button>
      <button onClick={() => onNavigate('history')} className="fcp-tap" style={navBtnStyle(screen === 'history')}><span style={{ fontSize: 20 }}>📋</span><span style={{ fontSize: 10 }}>ประวัติ</span></button>
      <button onClick={() => onNavigate('profile')} className="fcp-tap" style={navBtnStyle(screen === 'profile')}><span style={{ fontSize: 20 }}>👤</span><span style={{ fontSize: 10 }}>โปรไฟล์</span></button>
    </div>
  );
}
