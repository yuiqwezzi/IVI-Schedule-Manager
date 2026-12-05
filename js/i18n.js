// i18n for IVI Schedule Manager
// Follows the same pattern as Loc.S(ru, kk) in the Android app.

const translations = {
  // Login
  "login.title": { ru: "IVI Schedule Manager", kk: "IVI Schedule Manager" },
  "login.subtitle": { ru: "Вход для администратора", kk: "Әкімші кіруі" },
  "login.email": { ru: "Email", kk: "Email" },
  "login.password": { ru: "Пароль", kk: "Құпия сөз" },
  "login.submit": { ru: "Войти", kk: "Кіру" },
  "login.error": { ru: "Ошибка входа", kk: "Кіру қатесі" },

  // Header
  "header.title": { ru: "IVI Schedule Manager", kk: "IVI Schedule Manager" },
  "header.logout": { ru: "Выйти", kk: "Шығу" },

  // Tabs
  "tab.import": { ru: "Импорт DOCX", kk: "DOCX импорт" },
  "tab.review": { ru: "Проверка", kk: "Тексеру" },
  "tab.export": { ru: "Экспорт XLSX", kk: "XLSX экспорт" },

  // Import
  "import.title": { ru: "Загрузка документа", kk: "Құжат жүктеу" },
  "import.file": { ru: "Выберите DOCX файл расписания", kk: "Расписание DOCX файлын таңдаңыз" },
  "import.url": { ru: "Или укажите URL документа (Firebase Storage)", kk: "Немесе құжат URL-ін көрсетіңіз (Firebase Storage)" },
  "import.parse": { ru: "Разобрать документ", kk: "Құжатты талдау" },
  // Stats
  "stats.title": { ru: "Статистика импорта", kk: "Импорт статистикасы" },
  "stats.lessons": { ru: "Занятий", kk: "Сабақтар" },
  "stats.groups": { ru: "Групп", kk: "Топтар" },
  "stats.tables": { ru: "Таблиц", kk: "Кестелер" },
  "stats.shift1": { ru: "1 смена", kk: "1 ауысым" },
  "stats.shift2": { ru: "2 смена", kk: "2 ауысым" },
  "stats.review": { ru: "На проверку", kk: "Тексеруге" },
  "stats.errors": { ru: "Ошибки", kk: "Қателер" },
  "stats.duplicates": { ru: "Дубликаты", kk: "Қайталанулар" },
  "stats.online": { ru: "Онлайн", kk: "Онлайн" },

  // Filters
  "filter.title": { ru: "Фильтры", kk: "Сүзгілер" },
  "filter.allGroups": { ru: "Все группы", kk: "Барлық топтар" },
  "filter.allShifts": { ru: "Все смены", kk: "Барлық ауысымдар" },
  "filter.allPairs": { ru: "Все пары", kk: "Барлық паралар" },
  "filter.pair": { ru: "пара", kk: "пара" },

  // Table headers
  "table.title": { ru: "Таблица занятий", kk: "Сабақтар кестесі" },
  "table.day": { ru: "День", kk: "Күн" },
  "table.shift": { ru: "Смена", kk: "Ауысым" },
  "table.pair": { ru: "Пара", kk: "Пара" },
  "table.time": { ru: "Время", kk: "Уақыт" },
  "table.group": { ru: "Группа", kk: "Топ" },
  "table.subject": { ru: "Предмет", kk: "Пән" },  "table.room": { ru: "Аудитория", kk: "Аудитория" },
  "table.online": { ru: "Онлайн", kk: "Онлайн" },
  "table.actions": { ru: "Действия", kk: "Әрекеттер" },

  // Warnings
  "warnings.title": { ru: "Ошибки и предупреждения", kk: "Қателер мен ескертулер" },
  "warnings.none": { ru: "Ошибок не обнаружено", kk: "Қателер табылмады" },

  // Publish
  "publish.title": { ru: "Публикация расписания", kk: "Расписание жариялау" },
  "publish.desc": { ru: "После проверки и исправления всех записей нажмите кнопку для публикации.", kk: "Барлық жазбаларды тексеріп, түзеткеннен кейін жариялау түймесін басыңыз." },
  "publish.note": { ru: "Примечание к версии", kk: "Нұсқа ескертпесі" },
  "publish.notePlaceholder": { ru: "Например: Расписание на декабрь 2026", kk: "Мысалы: 2026 жылғы желтоқсан расписаниеі" },
  "publish.button": { ru: "Опубликовать", kk: "Жариялау" },
  "publish.noData": { ru: "Нет данных для публикации", kk: "Жариялау үшін деректер жоқ" },
  "publish.publishing": { ru: "Публикация...", kk: "Жариялануда..." },
  "publish.success": { ru: "Опубликовано", kk: "Жарияланды" },
  "publish.error": { ru: "Ошибка публикации", kk: "Жариялау қатесі" },

  // History
  "history.title": { ru: "История публикаций", kk: "Жариялау тарихы" },
  "history.version": { ru: "Версия", kk: "Нұсқа" },
  "history.date": { ru: "Дата публикации", kk: "Жариялау күні" },
  "history.by": { ru: "Опубликовал", kk: "Жариялаған" },
  "history.entries": { ru: "Записей", kk: "Жазбалар" },
  "history.empty": { ru: "Нет истории публикаций", kk: "Жариялау тарихы жоқ" },
  "empty.state": { ru: "Загрузите документ DOCX, чтобы начать обработку расписания", kk: "Расписание өңдеуді бастау үшін DOCX құжатын жүктеңіз" },

  // Edit modal
  "edit.title": { ru: "Редактирование занятия", kk: "Сабақты өңдеу" },
  "edit.day": { ru: "День", kk: "Күн" },
  "edit.shift": { ru: "Смена", kk: "Ауысым" },
  "edit.pair": { ru: "Пара", kk: "Пара" },
  "edit.start": { ru: "Начало (минуты)", kk: "Басталу (минут)" },
  "edit.end": { ru: "Конец (минуты)", kk: "Аяқталу (минут)" },
  "edit.group": { ru: "Группа", kk: "Топ" },
  "edit.subject": { ru: "Предмет", kk: "Пән" },  "edit.room": { ru: "Аудитория", kk: "Аудитория" },
  "edit.online": { ru: "Онлайн", kk: "Онлайн" },
  "edit.save": { ru: "Сохранить", kk: "Сақтау" },
  "edit.cancel": { ru: "Отмена", kk: "Болдырмау" },

  // Days
  "day.1": { ru: "Пн", kk: "Дс" },
  "day.2": { ru: "Вт", kk: "Сс" },
  "day.3": { ru: "Ср", kk: "Ср" },
  "day.4": { ru: "Чт", kk: "Бс" },
  "day.5": { ru: "Пт", kk: "Жм" },
  "day.6": { ru: "Сб", kk: "Сб" },
  "day.7": { ru: "Вс", kk: "Жс" },
  "day.full.1": { ru: "Понедельник", kk: "Дүйсенбі" },
  "day.full.2": { ru: "Вторник", kk: "Сейсенбі" },
  "day.full.3": { ru: "Среда", kk: "Сәрсенбі" },
  "day.full.4": { ru: "Четверг", kk: "Бейсенбі" },
  "day.full.5": { ru: "Пятница", kk: "Жұма" },
  "day.full.6": { ru: "Суббота", kk: "Сенбі" },
  "day.full.7": { ru: "Воскресенье", kk: "Жексенбі" },

  // Misc
  "misc.noFile": { ru: "Файл не выбран", kk: "Файл таңдалмады" },
  "misc.chooseFile": { ru: "Выберите файл", kk: "Файл таңдаңыз" },
  "misc.deleteConfirm": { ru: "Удалить это занятие?", kk: "Бұл сабақты жою керек пе?" },
  "misc.noErrors": { ru: "Ошибок не обнаружено", kk: "Қателер табылмады" },
  "misc.parsed": { ru: "Разобрано", kk: "Талданды" },
  "misc.lessons": { ru: "занятий", kk: "сабақ" },
  "misc.groups": { ru: "групп", kk: "топ" },
  "misc.tables": { ru: "таблиц", kk: "кесте" },
  "misc.parseError": { ru: "Ошибка разбора", kk: "Талдау қатесі" },
  "misc.loadError": { ru: "Ошибка загрузки", kk: "Жүктеу қатесі" },
  "misc.noData": { ru: "Нет данных для публикации", kk: "Жариялау үшін деректер жоқ" },
  "misc.published": { ru: "Опубликовано", kk: "Жарияланды" },
  "misc.version": { ru: "версия", kk: "нұсқа" },

  // Export
  "export.title": { ru: "Экспорт в Excel", kk: "Excel-ге экспорт" },
  "export.desc": { ru: "Скачайте расписание в формате XLSX для работы в Excel.", kk: "Расписаниены XLSX форматында Excel үшін жүктеп алыңыз." },
  "export.filename": { ru: "Имя файла", kk: "Файл атауы" },
  "export.button": { ru: "Скачать XLSX", kk: "XLSX жүктеп алу" },
  "export.success": { ru: "Файл скачан", kk: "Файл жүктеп алынды" },
  "export.error": { ru: "Ошибка экспорта", kk: "Экспорт қатесі" },
  "export.preview": { ru: "Предпросмотр Excel", kk: "Excel алдын ала көру" },

  // Excel columns
  "excel.date": { ru: "Дата", kk: "Күні" },
  "excel.week": { ru: "Неделя", kk: "Апта" },
  "excel.shift": { ru: "Смена", kk: "Ауысым" },
  "excel.day": { ru: "День недели", kk: "Апта күні" },
  "excel.pair": { ru: "Номер пары", kk: "Пара нөмірі" },
  "excel.time": { ru: "Время пары", kk: "Пара уақыты" },
  "excel.room": { ru: "Аудитория", kk: "Аудитория" },
  "excel.subject": { ru: "Предмет", kk: "Пән" },  "excel.group": { ru: "Группа", kk: "Топ" },
  "excel.online": { ru: "Онлайн", kk: "Онлайн" },
};

let currentLang = localStorage.getItem('ivi-lang') || 'ru';

export function t(key) {
  const entry = translations[key];
  if (!entry) return key;
  return entry[currentLang] || entry.ru || key;
}

export function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('ivi-lang', lang);
  applyTranslations();
}

export function getLang() {
  return currentLang;
}

export function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });
  // Update lang toggle button
  const btn = document.getElementById('lang-toggle');
  if (btn) btn.textContent = currentLang === 'ru' ? 'KZ' : 'RU';
}
