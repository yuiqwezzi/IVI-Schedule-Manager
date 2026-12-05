import { DocxParser } from './docx-parser.js';
import { t, setLang, getLang, applyTranslations } from './i18n.js';
import { buildScheduleXlsxData } from './schedule-xlsx.js';

let currentPlan = null;
let lessons = [];
let groups = new Set();

function hasData() {
  return lessons.length > 0;
}

function showEmptyState() {
  const reviewEmpty = document.getElementById('review-empty');
  const reviewContent = document.getElementById('review-content');
  const exportEmpty = document.getElementById('export-empty');
  const exportContent = document.getElementById('export-content');
  if (reviewEmpty) reviewEmpty.style.display = 'block';
  if (reviewContent) reviewContent.style.display = 'none';
  if (exportEmpty) exportEmpty.style.display = 'block';
  if (exportContent) exportContent.style.display = 'none';
}

function showDataState() {
  const reviewEmpty = document.getElementById('review-empty');
  const reviewContent = document.getElementById('review-content');
  const exportEmpty = document.getElementById('export-empty');
  const exportContent = document.getElementById('export-content');
  if (reviewEmpty) reviewEmpty.style.display = 'none';
  if (reviewContent) reviewContent.style.display = 'block';
  if (exportEmpty) exportEmpty.style.display = 'none';
  if (exportContent) exportContent.style.display = 'block';
}

function resetToEmptyState() {
  currentPlan = null;
  lessons = [];
  groups = new Set();
  const tbody = document.getElementById('lessons-tbody');
  if (tbody) tbody.innerHTML = '';
  const excelTbody = document.getElementById('excel-preview-tbody');
  if (excelTbody) excelTbody.innerHTML = '';
  const warningsList = document.getElementById('warnings-list');
  if (warningsList) warningsList.innerHTML = '';
  const statsEl = document.getElementById('import-stats');
  if (statsEl) statsEl.innerHTML = '';
  const statusEl = document.getElementById('parse-status');
  if (statusEl) { statusEl.textContent = ''; statusEl.className = 'status-msg'; }
  const exportStatus = document.getElementById('export-status');
  if (exportStatus) { exportStatus.textContent = ''; exportStatus.className = 'status-msg'; }
  showEmptyState();
}

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// Parse DOCX
document.getElementById('parse-btn').addEventListener('click', async () => {
  const fileInput = document.getElementById('docx-file');
  const statusEl = document.getElementById('parse-status');

  let file = null;
  if (fileInput.files.length > 0) {
    file = fileInput.files[0];
  } else {
    statusEl.textContent = t('misc.chooseFile');
    statusEl.className = 'status-msg error';
    return;
  }

  statusEl.textContent = t('misc.parsed') + '...';
  statusEl.className = 'status-msg info';

  try {
    const parser = new DocxParser();
    currentPlan = await parser.parse(file);
    lessons = currentPlan.lessons.map((l, i) => ({ ...l, id: 'lesson-' + i }));

    groups = new Set(currentPlan.groupNames);

    renderStats();
    renderLessons();
    renderWarnings();
    populateFilters();
    renderExcelPreview();
    showDataState();

    statusEl.textContent = `${t('misc.parsed')}: ${lessons.length} ${t('misc.lessons')}, ${groups.size} ${t('misc.groups')}, ${currentPlan.tables} ${t('misc.tables')}, ${lessons.filter(l => l.online).length} ${t('stats.online').toLowerCase()}`;
    statusEl.className = 'status-msg success';

    // Switch to review tab
    document.querySelector('[data-tab="review"]').click();
  } catch (err) {
    statusEl.textContent = t('misc.parseError') + ': ' + err.message;
    statusEl.className = 'status-msg error';
    console.error(err);
    resetToEmptyState();
  }
});

// Render stats
function renderStats() {
  const statsEl = document.getElementById('import-stats');
  statsEl.innerHTML = `
    <div class="stat-card"><div class="stat-value">${lessons.length}</div><div class="stat-label">${t('stats.lessons')}</div></div>
    <div class="stat-card"><div class="stat-value">${groups.size}</div><div class="stat-label">${t('stats.groups')}</div></div>
    <div class="stat-card"><div class="stat-value">${currentPlan.tables}</div><div class="stat-label">${t('stats.tables')}</div></div>
    <div class="stat-card"><div class="stat-value">${currentPlan.shift1 || 0}</div><div class="stat-label">${t('stats.shift1')}</div></div>
    <div class="stat-card"><div class="stat-value">${currentPlan.shift2 || 0}</div><div class="stat-label">${t('stats.shift2')}</div></div>
    <div class="stat-card"><div class="stat-value">${currentPlan.errors?.length || 0}</div><div class="stat-label">${t('stats.errors')}</div></div>
    <div class="stat-card"><div class="stat-value">${currentPlan.potentialDuplicates || 0}</div><div class="stat-label">${t('stats.duplicates')}</div></div>
    <div class="stat-card"><div class="stat-value">${lessons.filter(l => l.online).length}</div><div class="stat-label">${t('stats.online')}</div></div>
  `;
}

// Render lessons table
function renderLessons() {
  const tbody = document.getElementById('lessons-tbody');
  const filterGroup = document.getElementById('filter-group').value;
  const filterShift = document.getElementById('filter-shift').value;
  const filterPair = document.getElementById('filter-pair').value;

  const filtered = lessons.filter(l => {
    if (filterGroup && l.group !== filterGroup) return false;
    if (filterShift && String(l.shift) !== filterShift) return false;
    if (filterPair && String(l.pair) !== filterPair) return false;
    return true;
  });

  tbody.innerHTML = filtered.map(l => `
    <tr data-id="${l.id}">
      <td>${dayName(l.day)}</td>
      <td>${l.shift || '—'}</td>
      <td>${l.pair || '—'}</td>
      <td>${formatTime(l.start)}–${formatTime(l.end)}</td>
      <td>${esc(l.group)}</td>
      <td>${esc(l.subject)}</td>
      <td>${esc(l.room)}</td>
      <td>${l.online ? '<span class="online-badge">●</span>' : '<span class="offline-badge">○</span>'}</td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="editLesson('${l.id}')">✏️</button>
        <button class="btn btn-danger btn-sm" onclick="deleteLesson('${l.id}')">🗑</button>
      </td>
    </tr>
  `).join('');
}

function dayName(d) {
  if (d < 1 || d > 7) return '—';
  return t('day.' + d);
}

function formatTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

function esc(s) { return (s || '').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// Filters
function populateFilters() {
  const groupSelect = document.getElementById('filter-group');
  groupSelect.innerHTML = `<option value="">${t('filter.allGroups')}</option>`;
  for (const g of [...groups].sort()) {
    groupSelect.innerHTML += `<option value="${esc(g)}">${esc(g)}</option>`;
  }

  const pairSelect = document.getElementById('filter-pair');
  pairSelect.innerHTML = `<option value="">${t('filter.allPairs')}</option>`;
  for (let i = 1; i <= 4; i++) {
    pairSelect.innerHTML += `<option value="${i}">${i} ${t('filter.pair')}</option>`;
  }
}

document.getElementById('filter-group').addEventListener('change', renderLessons);
document.getElementById('filter-shift').addEventListener('change', renderLessons);
document.getElementById('filter-pair').addEventListener('change', renderLessons);

// Render warnings
function renderWarnings() {
  const list = document.getElementById('warnings-list');
  const warnings = currentPlan.warnings || [];
  if (warnings.length === 0) {
    list.innerHTML = `<li style="background:#1B2A1F;color:#35D6A0;border:1px solid #35D6A0">${t('misc.noErrors')}</li>`;
  } else {
    list.innerHTML = warnings.map(w => `<li>${esc(w)}</li>`).join('');
  }
}

// Edit lesson
window.editLesson = function(id) {
  const lesson = lessons.find(l => l.id === id);
  if (!lesson) return;

  document.getElementById('edit-id').value = id;
  document.getElementById('edit-day').value = lesson.day || 1;
  document.getElementById('edit-shift').value = lesson.shift || 1;
  document.getElementById('edit-pair').value = lesson.pair || 1;
  document.getElementById('edit-start').value = lesson.start || 0;
  document.getElementById('edit-end').value = lesson.end || 0;
  document.getElementById('edit-group').value = lesson.group || '';
  document.getElementById('edit-subject').value = lesson.subject || '';
  document.getElementById('edit-room').value = lesson.room || '';
  document.getElementById('edit-online').checked = lesson.online || false;

  document.getElementById('edit-modal').classList.add('active');
};

document.getElementById('edit-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('edit-id').value;
  const lesson = lessons.find(l => l.id === id);
  if (!lesson) return;

  lesson.day = parseInt(document.getElementById('edit-day').value);
  lesson.shift = parseInt(document.getElementById('edit-shift').value);
  lesson.pair = parseInt(document.getElementById('edit-pair').value);
  lesson.start = parseInt(document.getElementById('edit-start').value);
  lesson.end = parseInt(document.getElementById('edit-end').value);
  lesson.group = document.getElementById('edit-group').value;
  lesson.subject = document.getElementById('edit-subject').value;
  lesson.room = document.getElementById('edit-room').value;
  lesson.online = document.getElementById('edit-online').checked;

  document.getElementById('edit-modal').classList.remove('active');
  renderLessons();
  renderStats();
  renderExcelPreview();
});

document.getElementById('edit-cancel').addEventListener('click', () => {
  document.getElementById('edit-modal').classList.remove('active');
});

// Delete lesson
window.deleteLesson = function(id) {
  if (!confirm(t('misc.deleteConfirm'))) return;
  lessons = lessons.filter(l => l.id !== id);
  if (lessons.length === 0) {
    resetToEmptyState();
  } else {
    renderLessons();
    renderStats();
    renderExcelPreview();
  }
};

// Excel preview
function renderExcelPreview() {
  const tbody = document.getElementById('excel-preview-tbody');
  if (!tbody) return;

  tbody.innerHTML = lessons.map(l => {
    const timeStr = `${formatTime(l.start)}-${formatTime(l.end)}`;
    const dayNameFull = l.day >= 1 && l.day <= 7 ? t('day.full.' + l.day) : '—';
    const weekStr = currentPlan.week ? (typeof currentPlan.week === 'string' ? currentPlan.week : (currentPlan.week + ' неделя')) : '';
    return `
      <tr>
        <td>${esc(l.date || '')}</td>
        <td>${esc(weekStr)}</td>
        <td>${l.shift || '—'}</td>
        <td>${esc(dayNameFull)}</td>
        <td>${l.pair || '—'}</td>
        <td>${esc(timeStr)}</td>
        <td>${esc(l.room)}</td>
        <td>${esc(l.subject)}</td>
        <td>${esc(l.group)}</td>
        <td>${l.online ? 'true' : 'false'}</td>
      </tr>
    `;
  }).join('');
}

// Export to XLSX
document.getElementById('export-btn').addEventListener('click', () => {
  const statusEl = document.getElementById('export-status');

  if (lessons.length === 0) {
    statusEl.textContent = t('publish.noData');
    statusEl.className = 'status-msg error';
    return;
  }

  try {
    const XLSX = window.XLSX;
    if (!XLSX) {
      statusEl.textContent = 'SheetJS not loaded';
      statusEl.className = 'status-msg error';
      return;
    }

    const wsData = buildScheduleXlsxData(lessons, currentPlan.week, formatTime);
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Set column widths
    ws['!cols'] = [
      { wch: 12 }, { wch: 8 }, { wch: 8 }, { wch: 14 },
      { wch: 10 }, { wch: 20 }, { wch: 14 }, { wch: 30 },
      { wch: 20 }, { wch: 12 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Расписание');

    const filename = document.getElementById('export-filename').value.trim() || 'schedule.xlsx';
    XLSX.writeFile(wb, filename);

    statusEl.textContent = `${t('export.success')}: ${lessons.length} ${t('misc.lessons')}`;
    statusEl.className = 'status-msg success';
  } catch (err) {
    statusEl.textContent = t('export.error') + ': ' + err.message;
    statusEl.className = 'status-msg error';
    console.error(err);
  }
});

// File input change handler — clear the preview when the selected file is removed.
const fileInput = document.getElementById('docx-file');
if (fileInput) fileInput.addEventListener('change', () => { if (!fileInput.files.length) resetToEmptyState(); });

// Language toggle
document.addEventListener('DOMContentLoaded', () => {
  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.textContent = getLang() === 'ru' ? 'KZ' : 'RU';
    langBtn.addEventListener('click', () => {
      setLang(getLang() === 'ru' ? 'kk' : 'ru');
    });
  }
  applyTranslations();
  // Initial empty state
  resetToEmptyState();
});

