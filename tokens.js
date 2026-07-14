export default function PhoneFrame({ statusColor, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '36px 16px 56px' }}>
      <div style={{ width: 390, height: 844, background: '#0F1A14', borderRadius: 52, padding: 12, boxShadow: '0 40px 80px -24px rgba(11,128,65,.28),0 12px 24px rgba(15,26,20,.12)', position: 'relative', flex: 'none' }}>
        <div style={{ position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)', width: 120, height: 30, background: '#0F1A14', borderRadius: '0 0 18px 18px', zIndex: 20 }} />
        <div style={{ width: '100%', height: '100%', background: 'var(--ink-50)', borderRadius: 42, overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column' }}>
          <div style={{ height: 52, flex: 'none', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 26px 6px', fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600, color: statusColor, position: 'relative', zIndex: 10 }}>
            <span>9:41</span>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 }}>▪▪▪ 🛰 100%</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
