import { useEffect, useState } from 'react';
import { api } from './api.js';
import PhoneFrame from './components/PhoneFrame.jsx';
import BottomNav from './components/BottomNav.jsx';
import Home from './screens/Home.jsx';
import Trip from './screens/Trip.jsx';
import VisitWizard from './screens/VisitWizard.jsx';
import Success from './screens/Success.jsx';
import History from './screens/History.jsx';
import Profile from './screens/Profile.jsx';

function toEntry(v) {
  return {
    id: v.id, contract: v.contract, custType: v.cust_type, met: v.met,
    result: v.pay_result === 'ชำระ' ? `ชำระ ฿${(v.amount || 0).toLocaleString('en-US')}` : 'ไม่ชำระ',
    time: v.visit_time, mileage: v.mileage, lat: v.lat, lng: v.lng,
  };
}

export default function FieldApp({ user, onLogout }) {
  const [screen, setScreen] = useState('home');
  const [tripMode, setTripMode] = useState('start');
  const [trip, setTrip] = useState(null);
  const [entries, setEntries] = useState([]);
  const [successInfo, setSuccessInfo] = useState({ title: '', sub: '' });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([api.tripToday(), api.visitsMine('today')])
      .then(([t, v]) => { setTrip(t.trip); setEntries(v.visits.map(toEntry)); })
      .finally(() => setReady(true));
  }, []);

  function handleTripDone(updatedTrip, type) {
    setTrip(updatedTrip);
    if (type === 'tripStart') {
      setSuccessInfo({ title: 'เริ่มปฏิบัติงานแล้ว', sub: `บันทึกเลขไมล์ ${updatedTrip.start_mileage.toLocaleString('en-US')} กม. และตำแหน่งเริ่มต้นเรียบร้อย` });
    } else {
      const dist = updatedTrip.end_mileage - updatedTrip.start_mileage;
      setSuccessInfo({ title: 'จบงานวันนี้', sub: `รวมระยะทาง ${dist} กม. · บันทึกเลขไมล์กลับ ${updatedTrip.end_mileage.toLocaleString('en-US')} กม.` });
    }
    setScreen('success');
  }

  function handleVisitDone(visit) {
    setEntries((es) => [toEntry(visit), ...es]);
    setSuccessInfo({ title: 'ส่งข้อมูลสำเร็จ', sub: 'บันทึกการลงพื้นที่และซิงก์ขึ้นระบบเรียบร้อยแล้ว' });
    setScreen('success');
  }

  return (
    <PhoneFrame statusColor="#0F1A14">
      <div className="fcp-scroll" style={{ flex: 1, overflowY: 'auto', background: 'var(--ink-50)', position: 'relative' }}>
        {!ready && <div style={{ padding: 40, textAlign: 'center', color: 'var(--ink-400)' }}>กำลังโหลด…</div>}

        {ready && screen === 'home' && (
          <Home user={user} trip={trip} entries={entries}
            onOpenNewVisit={() => setScreen('visit')}
            onStartTrip={(mode) => { setTripMode(mode); setScreen('trip'); }}
            onGoHistory={() => setScreen('history')} />
        )}

        {screen === 'trip' && (
          <Trip mode={tripMode} tripId={trip?.id} onBack={() => setScreen('home')} onDone={handleTripDone} />
        )}

        {screen === 'visit' && (
          <VisitWizard tripId={trip?.id} onBack={() => setScreen('home')} onDone={handleVisitDone} />
        )}

        {screen === 'success' && (
          <Success title={successInfo.title} sub={successInfo.sub} onGoHome={() => setScreen('home')} />
        )}

        {screen === 'history' && <History entries={entries} />}
        {screen === 'profile' && <Profile user={user} onLogout={onLogout} />}

        {(screen === 'home' || screen === 'history' || screen === 'profile') && (
          <BottomNav screen={screen} onNavigate={setScreen} />
        )}
      </div>
    </PhoneFrame>
  );
}
