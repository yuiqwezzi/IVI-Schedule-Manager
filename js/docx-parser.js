// Browser-side DOCX schedule parser.
// Table grid columns: room, then four subject/group pairs.
export class DocxParser {
  constructor() {
    this.ns = { w: "http://schemas.openxmlformats.org/wordprocessingml/2006/main" };
    this.styles = new Map();
  }

  async parse(file) {
    const JSZip = window.JSZip;
    if (!JSZip) throw new Error("JSZip not loaded");
    const zip = await JSZip.loadAsync(file);
    const parser = new DOMParser();
    const doc = parser.parseFromString(await zip.file("word/document.xml").async("string"), "application/xml");
    const body = doc.getElementsByTagNameNS(this.ns.w, "body")[0];
    if (!body) throw new Error("No document body found");
    const styleFile = zip.file("word/styles.xml");
    this.styles = styleFile ? this.readStyles(parser.parseFromString(await styleFile.async("string"), "application/xml")) : new Map();
    const plan = this.parseSchedule(this.readSections(body));
    console.info("Schedule diagnostics", plan.diagnostics);
    console.table(plan.shift2Lessons.map(({ pair, start, end, room, subject, group, online }) => ({
      pair, start: this.formatTime(start), end: this.formatTime(end), room, subject, group, online
    })));
    return plan;
  }

  readSections(body) {
    // Keep document order: Word may place headings, blank paragraphs, or section
    // properties between the two schedule tables.
    const tables = [];
    const paragraphs = [];
    for (const child of body.children) {
      if (child.localName === "p") paragraphs.push(this.getParagraphText(child).trim());
      else if (child.localName === "tbl") tables.push(this.readTable(child));
    }
    return [{ paragraphs, tables }];
  }

  readStyles(doc) {
    const styles = new Map();
    for (const style of doc.getElementsByTagNameNS(this.ns.w, "style")) {
      const id = this.attr(style, "styleId");
      if (!id) continue;
      const basedOn = style.getElementsByTagNameNS(this.ns.w, "basedOn")[0];
      styles.set(id, { basedOn: basedOn ? this.attr(basedOn, "val") : "", node: style });
    }
    return styles;
  }

  attr(el, name) {
    return el ? (el.getAttributeNS(this.ns.w, name) || el.getAttribute("w:" + name) || el.getAttribute(name) || "") : "";
  }

  styleChain(id) {
    const result = [];
    const seen = new Set();
    while (id && this.styles.has(id) && !seen.has(id)) {
      seen.add(id);
      const item = this.styles.get(id);
      result.push(item.node);
      id = item.basedOn;
    }
    return result;
  }

  readTable(tbl) {
    const rows = [];
    const trs = Array.from(tbl.children).filter(n => n.localName === "tr");
    const vertical = new Map();
    for (const tr of trs) {
      const cells = [];
      const trPr = Array.from(tr.children).find(n => n.localName === "trPr");
      const before = trPr && trPr.getElementsByTagNameNS(this.ns.w, "gridBefore")[0];
      let col = before ? Number(this.attr(before, "val")) || 0 : 0;
      for (const tc of Array.from(tr.children).filter(n => n.localName === "tc")) {
        const props = Array.from(tc.children).find(n => n.localName === "tcPr");
        const gridSpan = props && props.getElementsByTagNameNS(this.ns.w, "gridSpan")[0];
        const span = Math.max(1, Math.min(10, Number(this.attr(gridSpan, "val")) || 1));
        const vMerge = props && props.getElementsByTagNameNS(this.ns.w, "vMerge")[0];
        const continuation = !!vMerge && (!this.attr(vMerge, "val") || this.attr(vMerge, "val") === "continue");
        let text = this.getCellText(tc);
        if (continuation && vertical.has(col)) text = vertical.get(col).text;
        else vertical.set(col, { text });
        cells.push({ text, col, span, online: this.cellIsOnline(tc, props) });
        col += span;
      }
      rows.push({ cells });
    }
    return { rows };
  }

  cellIsOnline(tc, props) {
    if (this.isYellowShading(props && props.getElementsByTagNameNS(this.ns.w, "shd")[0])) return true;
    const cellStyle = props && props.getElementsByTagNameNS(this.ns.w, "tcStyle")[0];
    for (const style of this.styleChain(this.attr(cellStyle, "val"))) {
      if (this.isYellowShading(style.getElementsByTagNameNS(this.ns.w, "shd")[0])) return true;
    }
    for (const run of tc.getElementsByTagNameNS(this.ns.w, "r")) {
      const rPr = run.getElementsByTagNameNS(this.ns.w, "rPr")[0];
      if (!rPr) continue;
      // A run-level w:shd paints text, not the cell background. Only a cell
      // w:shd (above), inherited cell shading, or yellow text highlight applies.
      if (this.isYellowHighlight(rPr.getElementsByTagNameNS(this.ns.w, "highlight")[0])) return true;
      const runStyle = rPr.getElementsByTagNameNS(this.ns.w, "rStyle")[0];
      for (const style of this.styleChain(this.attr(runStyle, "val"))) {
        if (this.isYellowHighlight(style.getElementsByTagNameNS(this.ns.w, "highlight")[0])) return true;
      }
    }
    return false;
  }

  getParagraphText(p) {
    const parts = [];
    const walk = node => {
      for (const child of node.childNodes) {
        if (child.nodeType === 3) parts.push(child.nodeValue);
        else if (child.localName === "t" || child.localName === "delText") parts.push(child.textContent);
        else if (child.localName === "tab") parts.push("\t");
        else if (child.localName === "br" || child.localName === "cr") parts.push("\n");
        else walk(child);
      }
    };
    walk(p);
    return parts.join("");
  }

  getCellText(tc) {
    const paragraphs = Array.from(tc.children).filter(n => n.localName === "p");
    return paragraphs.map(p => this.getParagraphText(p).trim()).filter(Boolean).join("\n");
  }

  isYellowShading(shd) {
    if (!shd) return false;
    const fill = (this.attr(shd, "fill") || this.attr(shd, "color")).replace(/^#/, "").toLowerCase();
    return fill === "yellow" || fill === "ffff00";
  }

  isYellowHighlight(el) { return this.attr(el, "val").toLowerCase() === "yellow"; }

  clean(s) { return (s || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim(); }

  parseSchedule(sections) {
    const plan = { date: null, week: null, tables: 0, lessons: [], groupNames: [], warnings: [], errors: [], rawRows: [], shift1: 0, shift2: 0, reviewCount: 0 };
    const allTables = sections.flatMap(section => section.tables);
    const allText = sections.map(section => section.paragraphs.join("\n")).join("\n");
    const tableText = allTables.flatMap(t => t.rows).map(r => r.cells.map(c => c.text).join(" | ")).join("\n");
    plan.date = this.detectDate(allText + "\n" + tableText);
    plan.week = this.detectWeek(allText + "\n" + tableText);
    const sourcePairCounts = { shift1: 0, shift2: 0, onlineShift1: 0, onlineShift2: 0 };
    for (let i = 0; i < allTables.length; i++) {
      const table = allTables[i];
      const shift = i === 0 ? 1 : 2;
      const sourceCounts = this.countSourcePairs(table);
      sourcePairCounts[`shift${shift}`] += sourceCounts.total;
      sourcePairCounts[`onlineShift${shift}`] += sourceCounts.online;
      plan.tables++;
      for (const row of table.rows.slice(0, 40)) {
        const line = row.cells.map(c => c.text).filter(Boolean).join(" | ");
        if (line) plan.rawRows.push(line);
      }
      if (!this.tryNineColumns(table, plan, shift, plan.date) && !this.tryPairHeader(table, plan, shift, plan.date)) {
        plan.warnings.push(`Table ${i + 1} was not recognized: no lesson time header was found.`);
      }
    }
    const duplicateCounts = new Map();
    for (const l of plan.lessons) {
      const key = `${l.date}|${l.shift}|${l.pair}|${l.start}|${l.group}|${l.subject}|${l.room}`.toLowerCase();
      duplicateCounts.set(key, (duplicateCounts.get(key) || 0) + 1);
    }
    plan.potentialDuplicates = [...duplicateCounts.values()].reduce((n, count) => n + Math.max(0, count - 1), 0);
    plan.shift1 = plan.lessons.filter(l => l.shift === 1).length;
    plan.shift2 = plan.lessons.filter(l => l.shift === 2).length;
    plan.onlineShift1 = plan.lessons.filter(l => l.shift === 1 && l.online).length;
    plan.onlineShift2 = plan.lessons.filter(l => l.shift === 2 && l.online).length;
    plan.withoutGroup = plan.lessons.filter(l => !l.group.trim()).length;
    plan.withoutSubject = plan.lessons.filter(l => !l.subject.trim()).length;
    plan.reviewCount = plan.lessons.filter(l => l.review).length;
    const groups = new Set();
    for (const lesson of plan.lessons) if (lesson.group.trim()) groups.add(lesson.group.trim());
    plan.groupNames = [...groups];
    plan.shift2Lessons = plan.lessons.filter(lesson => lesson.shift === 2);
    plan.diagnostics = {
      shift1: plan.shift1, shift2: plan.shift2, total: plan.lessons.length,
      onlineShift1: plan.onlineShift1, onlineShift2: plan.onlineShift2,
      onlineTotal: plan.onlineShift1 + plan.onlineShift2,
      withoutGroup: plan.withoutGroup, withoutSubject: plan.withoutSubject,
      potentialDuplicates: plan.potentialDuplicates,
      sourcePairsShift1: sourcePairCounts.shift1, sourcePairsShift2: sourcePairCounts.shift2,
      yellowPairsShift1: sourcePairCounts.onlineShift1, yellowPairsShift2: sourcePairCounts.onlineShift2
    };
    return plan;
  }

  detectDate(text) {
    const m = text.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
    return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
  }

  detectWeek(text) {
    const t = text.toLowerCase();
    if (t.includes("\u043e\u04a3 \u0430\u043f\u0442\u0430") || t.includes("\u043e\u043d \u0430\u043f\u0442\u0430")) return "\u041e\u04a3 \u0430\u043f\u0442\u0430";
    if (t.includes("\u0441\u043e\u043b \u0430\u043f\u0442\u0430")) return "\u0421\u043e\u043b \u0430\u043f\u0442\u0430";
    return null;
  }

  parseSlots(cells) {
    const slots = [];
    for (const cell of cells) {
      const text = cell.text;
      const re = /(\d+)\s*\u043f\u0430\u0440\u0430\s*(\d{1,2}):?(\d{2})\s*[-\u2013\u2014]\s*(\d{1,2}):?(\d{2})/ig;
      let m;
      while ((m = re.exec(text))) slots.push({ col: cell.col, pair: +m[1], start: +m[2] * 60 + +m[3], end: +m[4] * 60 + +m[5] });
    }
    return slots;
  }

  countSourcePairs(table) {
    let header = -1, slots = [];
    for (let i = 0; i < Math.min(10, table.rows.length); i++) {
      const found = this.parseSlots(table.rows[i].cells);
      if (found.length >= 2) { header = i; slots = found; break; }
    }
    if (header < 0) return { total: 0, online: 0 };
    let total = 0, online = 0;
    for (const row of table.rows.slice(header + 1)) {
      for (const slot of slots) {
        const subject = this.cellAt(row.cells, slot.col);
        const group = this.cellAt(row.cells, slot.col + 1);
        const hasSubject = !!(subject?.text || "").trim();
        const hasGroup = !!(group?.text || "").trim();
        if (hasSubject || hasGroup) {
          total++;
          if (hasSubject && hasGroup && (subject?.online || group?.online)) online++;
        }
      }
    }
    return { total, online };
  }

  cellAt(cells, column) { return cells.find(cell => column >= cell.col && column < cell.col + cell.span); }

  tryNineColumns(table, plan, shift, date) {
    let header = -1, slots = [];
    for (let i = 0; i < Math.min(10, table.rows.length); i++) {
      const found = this.parseSlots(table.rows[i].cells);
      if (found.length >= 2) { header = i; slots = found; break; }
    }
    if (header < 0) return false;
    let count = 0;
    for (const row of table.rows.slice(header + 1)) {
      const room = this.clean(this.cellAt(row.cells, 0)?.text || "");
      for (const slot of slots) {
        const subjCell = this.cellAt(row.cells, slot.col);
        const groupCell = this.cellAt(row.cells, slot.col + 1);
        const subjectText = subjCell?.text || "";
        const groupText = groupCell?.text || "";
        if (!subjectText.trim() && !groupText.trim()) continue;
        const subjectLines = subjectText.split(/\n+/).map(s => this.clean(s)).filter(Boolean);
        const groups = groupText.split(/\n+/).map(s => this.splitGroups(s)).flat().filter(Boolean);
        const teachers = [];
        const lessonSubjects = [];
        for (const line of subjectLines) (this.looksLikePerson(line) ? teachers : lessonSubjects).push(line);
        if (!teachers.length && lessonSubjects.length) {
          const extracted = this.extractTeacher(lessonSubjects[0]);
          if (extracted) teachers.push(extracted);
        }
        if (!teachers.length && lessonSubjects.length >= 2 && this.surnameLike(lessonSubjects.at(-1))) {
          teachers.push(lessonSubjects.pop());
        }
        const sport = /\u0441\u043f\u043e\u0440\u0442/i.test(room);
        const total = Math.max(lessonSubjects.length, groups.length, 1);
        for (let n = 0; n < total; n++) {
          const subject = lessonSubjects.length ? (lessonSubjects[n] || lessonSubjects[0]) : "";
          const group = groups.length ? (groups[n] || groups[0]) : "";
          if (!subject && !group) continue;
          this.pushLesson(plan, { shift, date, slot, room, subject, group,
            online: !!this.clean(subject) && !!this.clean(group) && !!(subjCell?.online || groupCell?.online) });
          count++;
        }
      }
    }
    return count > 0;
  }

  tryPairHeader(table, plan, shift, date) {
    let header = -1;
    let slots = [];
    for (let i = 0; i < Math.min(8, table.rows.length); i++) {
      const row = table.rows[i];
      const matches = [];
      for (const cell of row.cells) {
        const re = /(\d{1,2}):?(\d{2})\s*[-\u2013\u2014]\s*(\d{1,2}):?(\d{2})/g;
        const m = re.exec(cell.text);
        if (m) matches.push({ col: cell.col, pair: matches.length + 1, start: +m[1] * 60 + +m[2], end: +m[3] * 60 + +m[4] });
      }
      if (matches.length >= 2) { header = i; slots = matches; break; }
    }
    if (header < 0) return false;
    let count = 0;
    for (const row of table.rows.slice(header + 1)) {
      const room = this.clean(this.cellAt(row.cells, 0)?.text || "");
      for (const slot of slots) {
        const subjectCell = this.cellAt(row.cells, slot.col);
        const groupCell = this.cellAt(row.cells, slot.col + 1);
        const subject = this.clean(subjectCell?.text || "");
        const group = this.clean(groupCell?.text || "");
        if (!subject && !group) continue;
        this.pushLesson(plan, { shift, date, slot, room, subject, group,
          online: !!subject && !!group && !!(subjectCell?.online || groupCell?.online) });
        count++;
      }
    }
    return count > 0;
  }

  pushLesson(plan, data) {
    const l = { group: data.group, start: data.slot.start, end: data.slot.end, subject: data.subject,
      room: data.room, kind: this.kindOf(data.subject), status: this.statusOf(data.subject),
      note: "", online: data.online, review: !data.group || !data.subject, date: data.date, shift: data.shift,
      pair: data.slot.pair, day: this.dayFor(data.date) };
    l.source = `${this.formatTime(l.start)}-${this.formatTime(l.end)} | ${l.subject} | ${l.group}`;
    plan.lessons.push(l);
  }

  splitGroups(text) {
    const line = this.clean(text);
    const codes = line.match(/[A-Za-z\u0400-\u04ff]+\d{2}-\d+[A-Za-z\u0400-\u04ff]*/g);
    return codes && codes.length > 1 ? codes : [line];
  }

  extractTeacher(text) {
    const m = (text || "").match(/[\u0410-\u042f\u0401][\u0430-\u044f\u0451]+\s+[\u0410-\u042f\u0401]\.\s*[\u0410-\u042f\u0401]?\./);
    return m ? m[0] : "";
  }
  looksLikePerson(text) {
    const t = (text || "").trim();
    if (t.length < 5 || t.length > 60 || /\d/.test(t)) return false;
    const words = t.split(/\s+/).filter(Boolean);
    if (words.length < 2 || words.length > 4) return false;
    const initials = words.slice(1).every(w => /^[\u0410-\u042f\u0401A-Z]\.?$/.test(w));
    return /^[\u0410-\u042f\u0401][\u0430-\u044f\u0451]+$/.test(words[0]) && initials;
  }
  surnameLike(text) {
    const t = (text || "").trim();
    if (t.length < 4 || t.length > 30 || /\d/.test(t)) return false;
    const suffix = /(\u043e\u0432|\u0435\u0432|\u0451\u0432|\u0438\u043d|\u044b\u043d|\u043e\u0432\u0430|\u0435\u0432\u0430|\u0451\u0432\u0430|\u0438\u043d\u0430|\u044b\u043d\u0430|\u0441\u043a\u0438\u0439|\u0441\u043a\u0430\u044f|\u0446\u043a\u0438\u0439|\u0446\u043a\u0430\u044f|\u043a\u043e|\u0443\u043a|\u044e\u043a|\u044f\u043d|\u044f\u043d\u0446)$/i;
    const words = t.split(/\s+/).filter(Boolean);
    if (suffix.test(t)) return true;
    return words.length === 2 && suffix.test(words[0]) && /^[\u0410-\u042f\u0401A-Z]\.?$/.test(words[1]);
  }
  kindOf(text) { const t = (text || "").toLowerCase(); if (t.includes("\u043b\u0430\u0431")) return "Lab"; if (t.includes("\u043f\u0440\u0430\u043a\u0442")) return "Practice"; if (t.includes("\u043a\u043e\u043d\u0441\u0443\u043b")) return "Consultation"; return "Lecture"; }
  statusOf(text) { const t = (text || "").toLowerCase(); if (t.includes("\u043e\u0442\u043c\u0435\u043d")) return "Cancelled"; if (t.includes("\u0437\u0430\u043c\u0435\u043d")) return "Replaced"; if (t.includes("\u043f\u0435\u0440\u0435\u043d\u043e\u0441")) return "Moved"; return "Normal"; }
  dayFor(date) { if (!date) return 0; const d = new Date(`${date}T00:00:00`); return d.getDay() || 7; }
  formatTime(mins) { return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`; }
}

