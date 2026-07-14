import { useRef } from 'react';

export default function CameraCapture({ icon, hint, buttonLabel, height, onCapture }) {
  const inputRef = useRef(null);

  return (
    <>
      <div style={{ borderRadius: 18, overflow: 'hidden', background: '#0F1A14', height, position: 'relative', display: 'grid', placeItems: 'center' }}>
        <div style={{ position: 'absolute', inset: 26, border: '2px dashed rgba(255,255,255,.4)', borderRadius: 14 }} />
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,.8)' }}>
          <div style={{ fontSize: 44 }}>{icon}</div>
          <div style={{ fontSize: 13, marginTop: 6 }}>{hint}</div>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onCapture(file);
        }}
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="fcp-tap"
        style={{ width: '100%', marginTop: 16, background: 'var(--kbao-green)', color: '#fff', border: 'none', borderRadius: 14, padding: 16, fontFamily: 'var(--font-th-desktop)', fontWeight: 700, fontSize: 16, cursor: 'pointer', boxShadow: 'var(--shadow-lift)' }}
      >
        {buttonLabel}
      </button>
    </>
  );
}
