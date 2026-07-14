export function todayStr(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function timeStr(date = new Date()) {
  return date.toISOString().slice(11, 16);
}

export function daysAgoStr(n, date = new Date()) {
  const d = new Date(date);
  d.setDate(d.getDate() - n);
  return todayStr(d);
}

export function thaiDayLabels() {
  return ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
}
