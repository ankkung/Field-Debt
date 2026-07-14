import { useEffect, useState } from 'react';
import { api } from './api.js';
import logo from './assets/kbao-round.png';
import { resultBadge, rankStyle } from './design/tokens.js';

function todayStr() { return new Date().toISOString().slice(0, 10); }
function thaiDate(d) {
  const date = new Date(d);
  const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear() + 543}`;
}

export default function ExecDashboard({ user, onLogout }) {
  const [date] = useState(todayStr());
  const [kpis, setKpis] = useState([]);
  const [pins, setPins] = useState([]);
  const [pinCount, setPinCount] = useState(0);
  const [bars, setBars] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [tableRows, setTableRows] = useState([]);
  const [tripLogs, setTripLogs] = useState([]);
  const [tripTotalDist, setTripTotalDist] = useState('0');
  const [toast, setToast] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    api.dashboardKpis(date).then((r) => setKpis(r.kpis));
    api.dashboardMap(date).then((r) => { setPins(r.pins); setPinCount(r.count); });
    api.dashboardBars().then((r) => setBars(r.bars));
    api.dashboardLeaderboard(date).then((r) => setLeaderboard(r.leaderboard));
    api.dashboardTable(date).then((r) => setTableRows(r.tableRows));
    api.dashboardTripLogs(date).then((r) => { setTripLogs(r.tripLogs); setTripTotalDist(r.tripTotalDist); });
  }, [date]);

  async function handleExport() {
    setExporting(true);
    setToast(true);
    try {
      await api.downloadExport(date);
    } finally {
      setExporting(false);
      setTimeout(() => setToast(false), 4000);
    }
  }

  const maxBarVal = Math.max(1, ...bars.map((b) => b.val));

  return (
    <div style={{ maxWidth: 1180, margin: '0 auto', padding: '26px 28px 60px', animation: 'fcp-rise .25s ease' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 22 }}>
        <div>
          <img src={logo} alt="kbao" style={{ height: 48, width: 48, borderRadius: '50%', marginBottom: 8 }} />
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--ink-400)' }}>Executive Dashboard</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 30, letterSpacing: '-.02em' }}>สรุปการติดตามทวงถามหนี้ภาคสนาม</div>
          <div style={{ fontSize: 13, color: 'var(--ink-500)', marginTop: 2 }}>ข้อมูลวันที่ {thaiDate(date)} · {user.name}</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ border: '1px solid var(--ink-200)', borderRadius: 10, padding: '9px 14px', fontSize: 13, background: '#fff', display: 'flex', gap: 8, alignItems: 'center' }}>📅 วันนี้ <span style={{ color: 'var(--ink-400)' }}>▾</span></div>
          <button onClick={handleExport} disabled={exporting} className="fcp-tap" style={{ background: 'var(--kbao-green)', color: '#fff', border: 'none', borderRadius: 10, padding: '9px 18px', fontFamily: 'var(--font-th-desktop)', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', gap: 8, alignItems: 'center', boxShadow: 'var(--shadow-lift)', opacity: exporting ? .7 : 1 }}>⬇ Export Excel</button>
          <button onClick={onLogout} className="fcp-tap" style={{ background: '#fff', color: 'var(--ink-500)', border: '1px solid var(--ink-200)', borderRadius: 10, padding: '9px 18px', fontFamily: 'var(--font-th-desktop)', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>ออกจากระบบ</button>
        </div>
      </div>

      {toast && (
        <div style={{ background: 'var(--kbao-green-100)', border: '1px solid var(--kbao-green-200)', color: 'var(--kbao-green-700)', borderRadius: 12, padding: '12px 16px', marginBottom: 18, fontSize: 14, display: 'flex', alignItems: 'center', gap: 10, animation: 'fcp-rise .2s ease' }}>
          📗 {exporting ? 'กำลังสร้างรายงาน' : 'ดาวน์โหลดรายงานแล้ว'} <b>KBao_Field_Report.xlsx</b>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 18 }}>
        {kpis.map((k) => (
          <div key={k.key} style={{ background: '#fff', border: '1px solid var(--ink-100)', borderRadius: 16, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ fontSize: 13, color: 'var(--ink-500)' }}>{k.label}</span><span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--kbao-green-50)', display: 'grid', placeItems: 'center', fontSize: 16 }}>{k.icon}</span></div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 32, letterSpacing: '-.02em', marginTop: 8 }}>{k.value}<span style={{ fontSize: 15, color: 'var(--ink-400)', fontWeight: 600 }}> {k.unit}</span></div>
            <div style={{ fontSize: 12, marginTop: 4, color: 'var(--ink-500)' }}>{k.delta}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16, marginBottom: 18 }}>
        <div style={{ background: '#fff', border: '1px solid var(--ink-100)', borderRadius: 16, padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}><div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>แผนที่จุดลงพื้นที่</div><span style={{ fontSize: 12, color: 'var(--ink-500)' }}>🟢 ชำระ · 🔴 ไม่ชำระ · 🟡 ไม่พบ</span></div>
          <div style={{ borderRadius: 14, overflow: 'hidden', position: 'relative', height: 340, background: 'linear-gradient(135deg,#dce8e0,#eef3ef)', border: '1px solid var(--ink-100)' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(11,128,65,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(11,128,65,.07) 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
            {pins.map((p, i) => (
              <div key={i} title={p.contract} style={{ position: 'absolute', top: p.top, left: p.left, width: 18, height: 18, background: p.color, border: '3px solid #fff', borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', boxShadow: '0 4px 8px rgba(0,0,0,.22)' }} />
            ))}
            <div style={{ position: 'absolute', bottom: 12, right: 12, background: 'rgba(255,255,255,.92)', borderRadius: 10, padding: '8px 12px', fontSize: 12, boxShadow: 'var(--shadow-soft)' }}><b style={{ fontFamily: 'var(--font-display)' }}>พื้นที่ปฏิบัติงาน</b> · {pinCount} จุด</div>
          </div>
        </div>
        <div style={{ background: '#fff', border: '1px solid var(--ink-100)', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, marginBottom: 2 }}>เคสที่ลงพื้นที่</div>
          <div style={{ fontSize: 12, color: 'var(--ink-500)', marginBottom: 'auto' }}>7 วันล่าสุด</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, height: 200, marginTop: 16 }}>
            {bars.map((b, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-500)' }}>{b.val}</div>
                <div style={{ width: '100%', height: b.h, background: b.color, borderRadius: '6px 6px 0 0' }} />
                <div style={{ fontSize: 11, color: 'var(--ink-400)' }}>{b.day}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 16 }}>
        <div style={{ background: '#fff', border: '1px solid var(--ink-100)', borderRadius: 16, padding: 20 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, marginBottom: 14 }}>อันดับพนักงาน (วันนี้)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {leaderboard.map((l) => (
              <div key={l.rank} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12 }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13, ...rankStyle(l.rank) }}>{l.rank}</div>
                <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{l.name}</div><div style={{ fontSize: 11, color: 'var(--ink-500)' }}>{l.team}</div></div>
                <div style={{ textAlign: 'right' }}><div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--kbao-green)' }}>฿{l.amount}</div><div style={{ fontSize: 10, color: 'var(--ink-400)' }}>{l.cases} เคส</div></div>
              </div>
            ))}
            {leaderboard.length === 0 && <div style={{ textAlign: 'center', color: 'var(--ink-400)', fontSize: 13, padding: 16 }}>ยังไม่มีข้อมูล</div>}
          </div>
        </div>
        <div style={{ background: '#fff', border: '1px solid var(--ink-100)', borderRadius: 16, padding: 20, overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}><div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>รายการลงพื้นที่ล่าสุด</div></div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 520 }}>
              <thead><tr style={{ textAlign: 'left', color: 'var(--ink-500)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                <th style={{ padding: '8px 10px', fontWeight: 600 }}>เลขที่สัญญา</th><th style={{ padding: '8px 10px', fontWeight: 600 }}>พนักงาน</th><th style={{ padding: '8px 10px', fontWeight: 600 }}>พบใคร</th><th style={{ padding: '8px 10px', fontWeight: 600 }}>เลขไมล์</th><th style={{ padding: '8px 10px', fontWeight: 600 }}>ผล</th>
              </tr></thead>
              <tbody>
                {tableRows.map((t, i) => (
                  <tr key={i} style={{ borderTop: '1px solid var(--ink-100)' }}>
                    <td style={{ padding: 10, fontFamily: 'var(--font-mono)', fontSize: 12 }}>{t.contract}</td>
                    <td style={{ padding: 10 }}>{t.agent}</td>
                    <td style={{ padding: 10, color: 'var(--ink-500)' }}>{t.met}</td>
                    <td style={{ padding: 10, fontFamily: 'var(--font-mono)' }}>{t.mileage}</td>
                    <td style={{ padding: 10 }}><span style={resultBadge(t.result)}>{t.result}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--ink-100)', borderRadius: 16, padding: 20, marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>รายละเอียดการวิ่งงานรายคน (วันนี้)</div>
          <span style={{ fontSize: 12, color: 'var(--ink-500)' }}>เริ่มงาน (ก่อนออกจากบ้าน) → เลิกงาน (กลับถึงบ้าน)</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--ink-500)', marginBottom: 14 }}>รวมระยะทางที่พนักงานวิ่งต่อวัน · รวมทั้งทีม <b style={{ color: 'var(--kbao-green-700)' }}>{tripTotalDist} กม.</b></div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, minWidth: 720 }}>
            <thead><tr style={{ textAlign: 'left', color: 'var(--ink-500)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.04em' }}>
              <th style={{ padding: '9px 10px', fontWeight: 600 }}>พนักงาน</th>
              <th style={{ padding: '9px 10px', fontWeight: 600, textAlign: 'center' }}>ออกจากบ้าน</th>
              <th style={{ padding: '9px 10px', fontWeight: 600, textAlign: 'right' }}>ไมล์เริ่ม</th>
              <th style={{ padding: '9px 10px', fontWeight: 600, textAlign: 'center' }}>กลับถึงบ้าน</th>
              <th style={{ padding: '9px 10px', fontWeight: 600, textAlign: 'right' }}>ไมล์จบ</th>
              <th style={{ padding: '9px 10px', fontWeight: 600, textAlign: 'right' }}>ระยะทาง</th>
              <th style={{ padding: '9px 10px', fontWeight: 600, textAlign: 'center' }}>เคส</th>
              <th style={{ padding: '9px 10px', fontWeight: 600, textAlign: 'center' }}>สถานะ</th>
            </tr></thead>
            <tbody>
              {tripLogs.map((r, i) => (
                <tr key={i} style={{ borderTop: '1px solid var(--ink-100)' }}>
                  <td style={{ padding: '11px 10px' }}><div style={{ fontWeight: 700 }}>{r.name}</div><div style={{ fontSize: 11, color: 'var(--ink-500)' }}>{r.team}</div></td>
                  <td style={{ padding: '11px 10px', textAlign: 'center', color: 'var(--ink-700)' }}>🏠 {r.startTime}</td>
                  <td style={{ padding: '11px 10px', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{r.startMileage}</td>
                  <td style={{ padding: '11px 10px', textAlign: 'center', color: 'var(--ink-700)' }}>🏁 {r.endTime}</td>
                  <td style={{ padding: '11px 10px', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{r.endMileage}</td>
                  <td style={{ padding: '11px 10px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--kbao-green-700)' }}>{r.distance} {typeof r.distance === 'number' ? 'กม.' : ''}</td>
                  <td style={{ padding: '11px 10px', textAlign: 'center', fontWeight: 700 }}>{r.cases}</td>
                  <td style={{ padding: '11px 10px', textAlign: 'center' }}><span style={{ background: r.status === 'จบงานแล้ว' ? 'var(--kbao-green-100)' : '#FCEFD5', color: r.status === 'จบงานแล้ว' ? 'var(--kbao-green-700)' : 'var(--warning)', fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 999 }}>{r.status}</span></td>
                </tr>
              ))}
              {tripLogs.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--ink-400)', padding: 16 }}>ยังไม่มีข้อมูล</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
