export const SCHEDULE_XLSX_HEADERS = Object.freeze([
  'date', 'week', 'shift', 'day', 'pair', 'time', 'room', 'subject', 'group', 'online'
]);

const DAY_NAMES = ['', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

function onlineBoolean(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  const normalized = String(value ?? '').trim().toLocaleLowerCase();
  return ['true', '1', 'yes', 'онлайн'].includes(normalized);
}

export function buildScheduleXlsxData(lessons, week, formatTime) {
  const weekValue = week == null ? '' : String(week);
  const rows = lessons.map(lesson => [
    lesson.date || '',
    weekValue,
    lesson.shift || '',
    DAY_NAMES[lesson.day] || '',
    lesson.pair || '',
    `${formatTime(lesson.start)}-${formatTime(lesson.end)}`,
    lesson.room || '',
    lesson.subject || '',
    lesson.group || '',
    onlineBoolean(lesson.online)
  ]);
  return [SCHEDULE_XLSX_HEADERS.slice(), ...rows];
}
