/* BoardTopper OS — offline-first vanilla JS application.
   No tracking, accounts, external libraries, paid APIs or backend. */
(() => {
  "use strict";

  const DATA = window.BOARD_TOPPER_DATA;
  if (!DATA) { document.getElementById("app").innerHTML = `<section class="card danger"><h1>Syllabus data could not load</h1><p>Keep the syllabus.js file beside index.html and reload. Your existing local data has not been changed.</p></section>`; return; }
  const STORAGE_KEY = "boardtopper-os-v1";
  const app = document.getElementById("app");
  const focusScreen = document.getElementById("focusScreen");
  const winddownScreen = document.getElementById("winddownScreen");
  const globalTimer = document.getElementById("globalTimer");
  const toastElement = document.getElementById("toast");
  const importFile = document.getElementById("importFile");
  const ALL_SUBJECTS = Object.keys(DATA.subjects);
  let SUBJECTS = [];
  const INTERVALS = [1, 3, 7, 14, 30];
  const MOCK_SECTIONS = {
    "Physics": [["Section A · MCQ",18,30],["Section B · Very short",12,35],["Section C · Short",15,45],["Section D · Case",8,25],["Section E · Long",17,45]],
    "Chemistry": [["Section A · MCQ",18,30],["Section B · Very short",12,35],["Section C · Short",15,45],["Section D · Case",8,25],["Section E · Long",17,45]],
    "Mathematics": [["Section A · MCQ",20,35],["Section B · Very short",12,30],["Section C · Short",18,40],["Section D · Long",20,50],["Section E · Case",10,25]],
    "Biology": [["Section A · MCQ",18,25],["Section B · Very short",12,30],["Section C · Short",15,40],["Section D · Case",8,35],["Section E · Long",17,50]],
    "English Core": [["Reading",22,45],["Writing",18,45],["Flamingo",20,45],["Vistas + Poetry",20,45]],
    "Physical Education": [["Section A · MCQ",18,30],["Section B · Very short",10,25],["Section C · Short",15,35],["Section D · Case",12,30],["Section E · Long",15,60]]
  };

  let state;
  function subjectsForTrack(track) { return ["Physics","Chemistry",track === "Biology" ? "Biology" : "Mathematics","English Core","Physical Education"]; }
  function syncSubjectTrack() { SUBJECTS = subjectsForTrack(state?.profile?.scienceTrack); }
  function activeChapters() { return DATA.chapters.filter((chapter) => SUBJECTS.includes(chapter.subject)); }
  function scienceSubjects() { return ["Physics","Chemistry",state?.profile?.scienceTrack === "Biology" ? "Biology" : "Mathematics"]; }
  function scienceTargetKey() { return state?.profile?.scienceTrack === "Biology" ? "biologyPYQs" : "mathsPYQs"; }
  function trackMistakes() { return state.mistakes.filter((mistake) => SUBJECTS.includes(mistake.subject)); }
  function trackRecordSubject(record) { return record?.subject || getChapter(record?.chapterId)?.subject || ""; }
  function trackMocks() { return state.mocks.filter((mock) => SUBJECTS.includes(trackRecordSubject(mock))); }
  function trackPracticeLogs() { return state.practiceLogs.filter((log) => SUBJECTS.includes(trackRecordSubject(log))); }
  function trackSessions(sessions) { return sessions.filter((session) => SUBJECTS.includes(trackRecordSubject(session)) || ["Revision","Mock"].includes(session.subject)); }
  function replaceTrackText(text, track) { return String(text ?? "").replace(/Mathematics|Maths|Biology/g, track); }
  function scheduleForTrack(schedule, fromTrack, toTrack) {
    return deepCopy(schedule).map((slot) => slot.subject === fromTrack ? {...slot,subject:toTrack,title:replaceTrackText(slot.title,toTrack),slot:replaceTrackText(slot.slot,toTrack)} : slot);
  }
  SUBJECTS = subjectsForTrack("Mathematics");
  let route = "today";
  let progressTab = "overview";
  let activeDate = localDateKey();
  let deferredInstall = null;
  let wakeLock = null;
  let audioContext = null;
  let toastTimeout = null;
  let snapshotMode = false;
  let swReady = false;
  let lastNotificationCheck = 0;
  let lastCurrentSlot = "";
  const ui = {
    analyticsRange: "week",
    chapterSubject: "Physics",
    practiceSubject: "Physics",
    derivationChapter: DATA.chapters[0].id,
    mistakeFilter: "all",
    scheduleDayType: "weekday",
    mockSubject: "Physics",
    mockFinishing: false,
    fixture: null,
    flashIndex: 0,
    flashShow: false,
    shareUrl: "",
    confirmReset: false,
    showAuditAnswers: false,
    catchup: false,
    prioritySubject: "Physics",
    openPriorityChapter: null
  };

  function esc(value) {
    return String(value ?? "").replace(/[&<>'"]/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
  }
  function deepCopy(value) { return JSON.parse(JSON.stringify(value)); }
  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function sum(values) { return values.reduce((total, value) => total + Number(value || 0), 0); }
  function uid(prefix = "id") { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }
  function pad(number) { return String(number).padStart(2, "0"); }
  function localDateKey(date = new Date()) { return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; }
  function dateFromKey(key) { const [y,m,d] = key.split("-").map(Number); return new Date(y, m - 1, d, 12, 0, 0, 0); }
  function addDays(key, amount) { const date = dateFromKey(key); date.setDate(date.getDate() + amount); return localDateKey(date); }
  function dayDiff(later, earlier) { return Math.round((dateFromKey(later) - dateFromKey(earlier)) / 86400000); }
  function timeToMinutes(time) { const [h,m] = String(time).split(":").map(Number); return h * 60 + m; }
  function nowMinutes() { const now = new Date(); return now.getHours() * 60 + now.getMinutes(); }
  function epochForTime(key, time) { const date = dateFromKey(key); const [h,m] = time.split(":").map(Number); date.setHours(h,m,0,0); return date.getTime(); }
  function slotSeconds(slot) { return Math.max(0, (timeToMinutes(slot.end) - timeToMinutes(slot.start)) * 60); }
  function formatDuration(totalSeconds) {
    const seconds = Math.max(0, Math.ceil(Number(totalSeconds) || 0));
    const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60), s = seconds % 60;
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }
  function formatMinutes(minutes) {
    const rounded = Math.round(Number(minutes) || 0);
    if (rounded < 60) return `${rounded} min`;
    const h = Math.floor(rounded / 60), m = rounded % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  function wordCount(text) { const trimmed = String(text || "").trim(); return trimmed ? trimmed.split(/\s+/).length : 0; }
  function hashString(text) { let hash = 2166136261; for (let i = 0; i < text.length; i++) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); } return hash >>> 0; }
  function seededUnit(text) { return (hashString(text) % 1000000) / 1000000; }
  function safeUrl(url) { try { const parsed = new URL(url); return parsed.protocol === "https:" ? parsed.href : ""; } catch { return ""; } }
  function shortDate(key) { return new Intl.DateTimeFormat("en-IN", {day:"numeric",month:"short"}).format(dateFromKey(key)); }
  function fullDate(key) { return new Intl.DateTimeFormat("en-IN", {day:"numeric",month:"short",year:"numeric"}).format(dateFromKey(key)); }
  function weekday(key) { return new Intl.DateTimeFormat("en-IN", {weekday:"short"}).format(dateFromKey(key)); }
  function defaultExamDate() {
    const now = new Date(); let year = now.getFullYear();
    const thisYear = new Date(year, 1, 17, 12);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    if (thisYear < today) year += 1;
    return `${year}-02-17`;
  }
  function defaultReExamDate() {
    // Editable default only: the student did not supply an exact January day.
    return `${defaultExamDate().slice(0, 4)}-01-15`;
  }
  function downloadBlob(filename, content, type = "application/octet-stream") {
    const blob = content instanceof Blob ? content : new Blob([content], {type});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename;
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const area = document.createElement("textarea"); area.value = text; area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select();
      const okay = document.execCommand("copy"); area.remove(); return okay;
    }
  }
  function toast(message, type = "") {
    clearTimeout(toastTimeout); toastElement.textContent = message;
    toastElement.className = `toast ${type}`; toastElement.hidden = false;
    toastTimeout = setTimeout(() => { toastElement.hidden = true; }, type === "error" ? 6000 : 4200);
  }
  function newChapter() {
    return {theory:false,ncert:false,pyqs:false,revision1:false,revision2:false,mock:false,weak:false,ncertChecks:{},derivations:{},practice:{attempted:0,correct:0,seconds:0}};
  }
  let defaultMetaCache = null;
  function defaultPriorityForChapter(chapter) {
    const listed = [...new Set(DATA.priorityOrders?.[chapter.subject] || [])].filter((id) => {
      const mapped = getChapter(id); return mapped && mapped.subject === chapter.subject;
    });
    const remaining = subjectChapters(chapter.subject).filter((item) => !listed.includes(item.id)).map((item) => item.id);
    const index = [...listed,...remaining].indexOf(chapter.id);
    return index >= 0 ? index + 1 : 999;
  }
  function defaultChapterMeta() {
    if (defaultMetaCache) return defaultMetaCache;
    defaultMetaCache = Object.fromEntries(DATA.chapters.map((chapter) => [chapter.id,{
      priority:defaultPriorityForChapter(chapter),
      prerequisites:[...(chapter.prerequisites || DATA.requiredPrerequisites?.[chapter.id] || [])],
      recommended:[...(chapter.recommended || DATA.recommendedPrerequisites?.[chapter.id] || [])]
    }]));
    return defaultMetaCache;
  }
  function priorityNumber(value) {
    return value === null || value === undefined || value === "" || typeof value === "boolean" ? NaN : Number(value);
  }
  function normalizeChapterMeta(candidate) {
    const base = defaultChapterMeta(), normalized = deepCopy(base);
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return normalized;
    DATA.chapters.forEach((chapter) => {
      const saved = candidate[chapter.id];
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) return;
      const numericPriority = priorityNumber(saved.priority);
      const cleanDependencies = (value, fallback) => {
        if (!Array.isArray(value)) return [...fallback];
        return [...new Set(value.filter((id) => typeof id === "string" && getChapter(id) && id !== chapter.id))];
      };
      const prerequisites = cleanDependencies(saved.prerequisites,base[chapter.id].prerequisites);
      const recommended = cleanDependencies(saved.recommended,base[chapter.id].recommended).filter((id) => !prerequisites.includes(id));
      normalized[chapter.id] = {
        priority:Number.isFinite(numericPriority) ? clamp(Math.round(numericPriority),1,999) : base[chapter.id].priority,
        prerequisites,recommended
      };
    });
    return normalized;
  }
  function chapterMetaProblems(candidate) {
    const problems = [];
    if (candidate === undefined || candidate === null) return problems;
    if (typeof candidate !== "object" || Array.isArray(candidate)) return ["Chapter metadata must be an object."];
    Object.entries(candidate).forEach(([id,meta]) => {
      if (!getChapter(id)) { problems.push(`Unknown chapter ID: ${id}`); return; }
      if (!meta || typeof meta !== "object" || Array.isArray(meta)) { problems.push(`Invalid metadata for ${id}.`); return; }
      ["prerequisites","recommended"].forEach((field) => {
        if (meta[field] === undefined) return;
        if (!Array.isArray(meta[field])) { problems.push(`${id} ${field} must be an array.`); return; }
        meta[field].forEach((dependency) => {
          if (!getChapter(dependency)) problems.push(`${id} maps unknown ${field} ID: ${dependency}`);
          else if (dependency === id) problems.push(`${id} cannot depend on itself.`);
        });
      });
    });
    const normalized = normalizeChapterMeta(candidate), visiting = new Set(), visited = new Set(), path = [];
    function visit(id) {
      if (visited.has(id)) return;
      if (visiting.has(id)) { problems.push(`Required prerequisite cycle: ${[...path.slice(path.indexOf(id)),id].join(" → ")}`); return; }
      visiting.add(id); path.push(id);
      (normalized[id]?.prerequisites || []).forEach(visit);
      path.pop(); visiting.delete(id); visited.add(id);
    }
    DATA.chapters.forEach((chapter) => visit(chapter.id));
    return [...new Set(problems)];
  }
  function validDateKey(key) {
    return typeof key === "string" && /^\d{4}-\d{2}-\d{2}$/.test(key) && localDateKey(dateFromKey(key)) === key;
  }
  function defaultState(track = "Mathematics") {
    const normalizedTrack = track === "Biology" ? "Biology" : "Mathematics";
    SUBJECTS = subjectsForTrack(normalizedTrack);
    const chapters = {};
    DATA.chapters.forEach((chapter) => { chapters[chapter.id] = newChapter(); });
    return {
      version: 1,
      onboarded: false,
      profile: {name:"",scienceTrack:normalizedTrack,examDate:defaultExamDate(),startDate:localDateKey(),xp:0,pyqs:0,createdAt:new Date().toISOString(),reExam:{enabled:true,date:defaultReExamDate(),label:`January re-exams · Physics, Chemistry & ${normalizedTrack}`,subjects:["Physics","Chemistry",normalizedTrack]}}, 
      settings: {
        theme:"dark",fontSize:100,wake:"05:00",sleep:"22:00",
        schedules:{weekday:scheduleForTrack(DATA.schedule,"Mathematics",normalizedTrack),sunday:scheduleForTrack(DATA.sundaySchedule,"Mathematics",normalizedTrack)},
        sundayLight:true,pomodoro:false,focusCheckRequired:true,allowEarlyAudit:false,
        notificationsEnabled:false,
        notificationTimes:{wake:"04:50",slot2:"10:55",maths:"13:25",pe:"15:55",sprint:"18:55"},
        notificationTemplates:{
          wake:"Wake up. Water. Desk. 05:00 Physics Theory starts in 10 min. Phone in another room.",
          slot2:"Slot 2 in 5 min: Physics PYQs 11:00. Block apps NOW.",
          maths:normalizedTrack === "Biology" ? "Biology Concept Slot at 13:30. Follow your current chapter priority. Show every step." : "Maths Concept Slot at 13:30. Follow your current chapter priority. Show every step.",
          pe:"PE Slot 16:00. Flowcharts, not passive reading.",
          sprint:normalizedTrack === "Biology" ? "Problem Sprint at 19:00. Biology PYQs, timer ON. Then Brain Dump." : "Problem Sprint at 19:00. Maths PYQs, timer ON. Then Brain Dump."
        },
        targets:deepCopy(DATA.targets),
        activeSubjects:Object.fromEntries(ALL_SUBJECTS.map((subject) => [subject,true])),
        subjectWeights:Object.fromEntries(ALL_SUBJECTS.map((subject) => [subject,1])),
        subjectPriority:Object.fromEntries(ALL_SUBJECTS.map((subject) => [subject,subject === "Physics" ? 1 : subject === "Chemistry" ? 2 : ["Mathematics","Biology"].includes(subject) ? 3 : subject === "English Core" ? 4 : 5])),
        plannerMode:"priority",prerequisiteStage:"pyqs",pauseNonReExam:true,
        weeklyMockDay:0
      },
      chapters,
      chapterMeta:deepCopy(defaultChapterMeta()),
      daily:{},sessions:[],practiceLogs:[],mistakes:[],mocks:[],formulas:[],englishWritings:[],
      literature:{},peFlowcharts:{},links:deepCopy(DATA.officialLinks),
      lockdown:{android:false,ios:false,desktop:false,phoneAway:false},
      restrictions:{},timer:null,mockTimer:null,weeklyReviews:{}
    };
  }
  function normalizeState(candidate) {
    const requestedTrack = candidate?.profile?.scienceTrack === "Biology" ? "Biology" : "Mathematics";
    const base = defaultState(requestedTrack);
    if (!candidate || typeof candidate !== "object") return base;
    const merged = {...base,...candidate};
    merged.profile = {...base.profile,...(candidate.profile || {})};
    merged.profile.scienceTrack = requestedTrack;
    const savedReExam = candidate.profile?.reExam && typeof candidate.profile.reExam === "object" ? candidate.profile.reExam : {};
    merged.profile.reExam = {...base.profile.reExam,...savedReExam};
    merged.profile.reExam.enabled = typeof savedReExam.enabled === "boolean" ? savedReExam.enabled : base.profile.reExam.enabled;
    merged.profile.reExam.date = validDateKey(savedReExam.date) ? savedReExam.date : base.profile.reExam.date;
    merged.profile.reExam.label = typeof savedReExam.label === "string" && savedReExam.label.trim() ? savedReExam.label.trim().slice(0,100) : base.profile.reExam.label;
    merged.profile.reExam.subjects = Array.isArray(savedReExam.subjects) ? [...new Set(savedReExam.subjects.filter((subject) => ALL_SUBJECTS.includes(subject)))] : [...base.profile.reExam.subjects];
    if (!validDateKey(merged.profile.examDate)) merged.profile.examDate = base.profile.examDate;
    if (!validDateKey(savedReExam.date) && validDateKey(merged.profile.examDate)) merged.profile.reExam.date = `${merged.profile.examDate.slice(0,4)}-01-15`;
    if (!validDateKey(merged.profile.startDate)) merged.profile.startDate = base.profile.startDate;
    merged.settings = {...base.settings,...(candidate.settings || {})};
    merged.settings.targets = {...base.settings.targets,...(candidate.settings?.targets || {})};
    merged.settings.notificationTimes = {...base.settings.notificationTimes,...(candidate.settings?.notificationTimes || {})};
    merged.settings.notificationTemplates = {...base.settings.notificationTemplates,...(candidate.settings?.notificationTemplates || {})};
    merged.settings.activeSubjects = {...base.settings.activeSubjects,...(candidate.settings?.activeSubjects || {})};
    merged.settings.subjectWeights = {...base.settings.subjectWeights,...(candidate.settings?.subjectWeights || {})};
    merged.settings.subjectPriority = {...base.settings.subjectPriority,...(candidate.settings?.subjectPriority || {})};
    ALL_SUBJECTS.forEach((subject) => {
      const priority = priorityNumber(merged.settings.subjectPriority[subject]);
      merged.settings.subjectPriority[subject] = Number.isFinite(priority) ? clamp(Math.round(priority),1,999) : base.settings.subjectPriority[subject];
      if (typeof merged.settings.activeSubjects[subject] !== "boolean") merged.settings.activeSubjects[subject] = true;
      const weight = Number(merged.settings.subjectWeights[subject]);
      merged.settings.subjectWeights[subject] = Number.isFinite(weight) ? clamp(weight,0.2,3) : 1;
    });
    merged.settings.plannerMode = ["priority","weighted"].includes(merged.settings.plannerMode) ? merged.settings.plannerMode : base.settings.plannerMode;
    merged.settings.prerequisiteStage = ["theory","ncert","pyqs"].includes(merged.settings.prerequisiteStage) ? merged.settings.prerequisiteStage : base.settings.prerequisiteStage;
    merged.settings.pauseNonReExam = typeof merged.settings.pauseNonReExam === "boolean" ? merged.settings.pauseNonReExam : base.settings.pauseNonReExam;
    const validSchedule = (schedule) => Array.isArray(schedule) && schedule.length > 0 && schedule.every((slot) => slot && typeof slot.id === "string" && typeof slot.title === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(slot.start) && /^([01]\d|2[0-3]):[0-5]\d$/.test(slot.end) && ["study","break","rest","mock"].includes(slot.kind));
    merged.settings.schedules = validSchedule(candidate.settings?.schedules?.weekday) && validSchedule(candidate.settings?.schedules?.sunday) ? deepCopy(candidate.settings.schedules) : base.settings.schedules;
    const oppositeTrack = requestedTrack === "Biology" ? "Mathematics" : "Biology";
    merged.settings.schedules.weekday = scheduleForTrack(merged.settings.schedules.weekday,oppositeTrack,requestedTrack);
    merged.settings.schedules.sunday = scheduleForTrack(merged.settings.schedules.sunday,oppositeTrack,requestedTrack);
    Object.keys(merged.settings.notificationTemplates).forEach((key) => { merged.settings.notificationTemplates[key] = replaceTrackText(merged.settings.notificationTemplates[key],requestedTrack); });
    merged.profile.reExam.subjects = merged.profile.reExam.subjects.map((subject) => subject === oppositeTrack ? requestedTrack : subject);
    merged.profile.reExam.label = replaceTrackText(merged.profile.reExam.label,requestedTrack);
    merged.chapters = {};
    DATA.chapters.forEach((chapter) => {
      const saved = candidate.chapters?.[chapter.id] || {};
      const practice = {attempted:Math.max(0,Number(saved.practice?.attempted) || 0),correct:Math.max(0,Number(saved.practice?.correct) || 0),seconds:Math.max(0,Number(saved.practice?.seconds) || 0)};
      merged.chapters[chapter.id] = {...newChapter(),...saved,practice,ncertChecks:{...(saved.ncertChecks || {})},derivations:{...(saved.derivations || {})}};
    });
    const rawMetaProblems = chapterMetaProblems(candidate.chapterMeta);
    if (rawMetaProblems.length) console.warn("Chapter metadata migration warnings:",rawMetaProblems);
    merged.chapterMeta = normalizeChapterMeta(candidate.chapterMeta);
    if (chapterMetaProblems(merged.chapterMeta).length) {
      console.warn("Invalid saved prerequisite cycle; restored editable seed rules without touching progress.");
      merged.chapterMeta = deepCopy(base.chapterMeta);
    }
    ["daily","sessions","practiceLogs","mistakes","mocks","formulas","englishWritings","literature","peFlowcharts","links","lockdown","restrictions","weeklyReviews"].forEach((key) => {
      if (candidate[key] !== undefined) merged[key] = candidate[key];
    });
    if (!merged.daily || typeof merged.daily !== "object" || Array.isArray(merged.daily)) merged.daily = {};
    ["sessions","practiceLogs","mistakes","mocks","formulas","englishWritings"].forEach((key) => { if (!Array.isArray(merged[key])) merged[key] = base[key]; });
    ["literature","peFlowcharts","restrictions","weeklyReviews"].forEach((key) => { if (!merged[key] || typeof merged[key] !== "object" || Array.isArray(merged[key])) merged[key] = {}; });
    merged.links = Array.isArray(merged.links) && merged.links.length ? merged.links : deepCopy(DATA.officialLinks);
    merged.lockdown = {...base.lockdown,...(candidate.lockdown && typeof candidate.lockdown === "object" ? candidate.lockdown : {})};
    merged.timer = candidate.timer && typeof candidate.timer === "object" ? candidate.timer : null; merged.mockTimer = candidate.mockTimer && typeof candidate.mockTimer === "object" ? candidate.mockTimer : null;
    return merged;
  }
  function loadState() {
    try { const saved = localStorage.getItem(STORAGE_KEY); state = saved ? normalizeState(JSON.parse(saved)) : defaultState(); }
    catch (error) { console.warn("Could not load local data", error); state = defaultState(); }
    syncSubjectTrack();
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { console.warn(error); toast("Local storage is full. Export a JSON backup and remove old writing drafts.", "error"); }
  }
  function applyPreferences() {
    document.documentElement.dataset.theme = state.settings.theme === "light" ? "light" : "dark";
    document.documentElement.style.fontSize = `${clamp(Number(state.settings.fontSize) || 100, 85, 125) * 0.16}px`;
    document.querySelector('meta[name="theme-color"]').content = state.settings.theme === "light" ? "#f3f5f9" : "#0b1020";
  }
  function getChapter(id) { return DATA.chapters.find((chapter) => chapter.id === id); }
  function subjectChapters(subject) { return DATA.chapters.filter((chapter) => chapter.subject === subject); }
  function coreDone(id) { const chapter = state.chapters[id]; return Boolean(chapter?.theory && chapter?.ncert && chapter?.pyqs); }
  function fullyMastered(id) { const chapter = state.chapters[id]; return DATA.stages.every((stage) => Boolean(chapter?.[stage.id])); }
  function metaForChapter(id) {
    const chapter = getChapter(id), fallback = defaultChapterMeta()[id];
    if (!chapter || !fallback) return {priority:999,prerequisites:[],recommended:[]};
    const saved = state.chapterMeta?.[id] || {}, numericPriority = priorityNumber(saved.priority);
    const prerequisites = Array.isArray(saved.prerequisites) ? saved.prerequisites : fallback.prerequisites;
    const recommended = Array.isArray(saved.recommended) ? saved.recommended : fallback.recommended;
    return {
      priority:Number.isFinite(numericPriority) ? clamp(Math.round(numericPriority),1,999) : fallback.priority,
      prerequisites:[...prerequisites],recommended:[...recommended].filter((dependency) => !prerequisites.includes(dependency))
    };
  }
  function reExamActive(key = localDateKey()) {
    const reExam = state.profile.reExam;
    return Boolean(reExam?.enabled && reExam.date && dayDiff(reExam.date,key) >= 0);
  }
  function subjectDeferred(subject, key = localDateKey()) {
    return Boolean(reExamActive(key) && state.settings.pauseNonReExam && !(state.profile.reExam.subjects || []).includes(subject));
  }
  function planningSubjects(key = localDateKey()) {
    return SUBJECTS.filter((subject) => state.settings.activeSubjects[subject] !== false && !subjectDeferred(subject,key));
  }
  function reExamDaysLabel() {
    const reExam = state.profile.reExam;
    if (!reExam?.enabled) return "";
    const days = dayDiff(reExam.date,localDateKey());
    return days > 0 ? `Re-exam · ${days}d` : days === 0 ? "Re-exam today" : "Re-exams done";
  }
  function prerequisiteStageMet(id) {
    const chapter = state.chapters[id];
    if (!chapter) return false;
    if (state.settings.prerequisiteStage === "pyqs") return coreDone(id);
    if (state.settings.prerequisiteStage === "ncert") return Boolean(chapter.theory && chapter.ncert);
    return Boolean(chapter.theory);
  }
  function prerequisiteBlockers(chapter) {
    return (metaForChapter(chapter.id).prerequisites || []).map(getChapter).filter(Boolean).filter((prerequisite) => !prerequisiteStageMet(prerequisite.id));
  }
  function priorityQueue(subject) {
    if (!SUBJECTS.includes(subject)) return [];
    const ordered = subjectChapters(subject).slice().sort((a,b) => metaForChapter(a.id).priority - metaForChapter(b.id).priority || defaultPriorityForChapter(a) - defaultPriorityForChapter(b) || a.name.localeCompare(b.name));
    const incomplete = ordered.filter((chapter) => !coreDone(chapter.id));
    const pool = incomplete.length ? incomplete : ordered.filter((chapter) => !state.chapters[chapter.id].revision1 || !state.chapters[chapter.id].revision2 || !state.chapters[chapter.id].mock);
    const usable = pool.length ? pool : ordered;
    const poolIds = new Set(usable.map((chapter) => chapter.id));
    const result = [], added = new Set(), visiting = new Set();
    function visit(chapter) {
      if (added.has(chapter.id)) return true;
      if (visiting.has(chapter.id)) return false;
      visiting.add(chapter.id);
      const blockers = prerequisiteBlockers(chapter);
      // A cross-subject blocker must be completed in its own subject's queue.
      if (blockers.some((blocker) => !poolIds.has(blocker.id))) { visiting.delete(chapter.id); return false; }
      const blockersReady = blockers.slice().sort((a,b) => metaForChapter(a.id).priority - metaForChapter(b.id).priority).every((blocker) => visit(blocker));
      visiting.delete(chapter.id);
      if (!blockersReady) return false;
      added.add(chapter.id); result.push(chapter); return true;
    }
    usable.forEach(visit);
    return result;
  }
  function dependencyReaches(startId, targetId, visited = new Set()) {
    if (startId === targetId) return true;
    if (visited.has(startId)) return false;
    visited.add(startId);
    return (metaForChapter(startId).prerequisites || []).some((id) => dependencyReaches(id,targetId,visited));
  }
  function statusFromChapter(id) {
    const chapter = state.chapters[id];
    if (chapter.mock) return "Mock-tested";
    if (chapter.revision2) return "Revised ×2";
    if (chapter.revision1) return "Revised";
    if (chapter.pyqs) return "PYQs done";
    if (chapter.ncert) return "NCERT done";
    if (chapter.theory) return "Theory done";
    return "Not started";
  }
  function setChapterStatus(id, status) {
    const chapter = state.chapters[id]; if (!chapter) return;
    const level = DATA.onboardingStatuses.indexOf(status);
    chapter.theory = level >= 1; chapter.ncert = level >= 2; chapter.pyqs = level >= 3;
    chapter.revision1 = level >= 4; chapter.revision2 = false; chapter.mock = false;
  }
  function subjectStats(subject) {
    const chapters = subjectChapters(subject);
    const stageTotal = chapters.length * DATA.stages.length;
    const stageDone = sum(chapters.map((chapter) => sum(DATA.stages.map((stage) => state.chapters[chapter.id]?.[stage.id] ? 1 : 0))));
    const mastered = chapters.filter((chapter) => fullyMastered(chapter.id));
    const totalMarks = sum(chapters.map((chapter) => chapter.marks));
    const securedMarks = sum(mastered.map((chapter) => chapter.marks));
    const core = chapters.filter((chapter) => coreDone(chapter.id)).length;
    const tier1 = chapters.filter((chapter) => chapter.tier === 1);
    const tier2 = chapters.filter((chapter) => chapter.tier === 2);
    const tier1Left = tier1.filter((chapter) => !coreDone(chapter.id)).length;
    const tier2Left = tier2.filter((chapter) => !coreDone(chapter.id)).length;
    const phase = tier1Left ? "A" : tier2Left ? "B" : "C";
    const totalDays = Math.max(1, dayDiff(state.profile.examDate, state.profile.startDate));
    const reserve = Math.min(21, Math.floor(totalDays * 0.2));
    const completionWindow = Math.max(1, totalDays - reserve);
    const elapsed = clamp(dayDiff(localDateKey(), state.profile.startDate), 0, completionWindow);
    const expected = Math.floor(chapters.length * elapsed / completionWindow);
    const active = state.settings.activeSubjects[subject] !== false && !subjectDeferred(subject);
    const behind = active ? Math.max(0, expected - core) : 0;
    return {subject,chapters,active,deferred:subjectDeferred(subject),percent:stageTotal ? Math.round(stageDone / stageTotal * 100) : 0,mastered:mastered.length,total:chapters.length,totalMarks,securedMarks,marksPercent:totalMarks ? Math.round(securedMarks / totalMarks * 100) : 0,core,tier1Left,tier2Left,phase,behind,onTrack:behind === 0};
  }
  function getSchedule(key = localDateKey()) {
    const sunday = dateFromKey(key).getDay() === 0;
    const schedules = state.settings.schedules || {weekday:DATA.schedule,sunday:DATA.sundaySchedule};
    return deepCopy(sunday && state.settings.sundayLight ? schedules.sunday : schedules.weekday);
  }
  function currentSlotInfo(key = localDateKey()) {
    if (key !== localDateKey()) return {current:null,next:null};
    const minute = nowMinutes(), schedule = getSchedule(key);
    const current = schedule.find((slot) => minute >= timeToMinutes(slot.start) && minute < timeToMinutes(slot.end)) || null;
    const next = schedule.find((slot) => timeToMinutes(slot.start) > minute) || null;
    return {current,next};
  }
  function eligibleChapters(subject, key = localDateKey()) {
    if (!SUBJECTS.includes(subject) || state.settings.activeSubjects[subject] === false || subjectDeferred(subject,key)) return [];
    if (state.settings.plannerMode === "priority") return priorityQueue(subject);
    const chapters = subjectChapters(subject);
    const stats = subjectStats(subject);
    if (stats.phase === "A") return chapters.filter((chapter) => chapter.tier === 1 && !coreDone(chapter.id));
    if (stats.phase === "B") return chapters.filter((chapter) => chapter.tier === 2 && !coreDone(chapter.id));
    const needsRevision = chapters.filter((chapter) => !state.chapters[chapter.id].revision1 || !state.chapters[chapter.id].revision2 || !state.chapters[chapter.id].mock);
    return needsRevision.length ? needsRevision : chapters;
  }
  function priorityBlockedFallback(subjects) {
    return subjects.flatMap((subject) => subjectChapters(subject)).filter((chapter) => prerequisiteBlockers(chapter).length).sort((a,b) => {
      const subjectDifference = Number(state.settings.subjectPriority[a.subject]) - Number(state.settings.subjectPriority[b.subject]);
      return subjectDifference || metaForChapter(a.id).priority - metaForChapter(b.id).priority || defaultPriorityForChapter(a) - defaultPriorityForChapter(b) || a.name.localeCompare(b.name);
    })[0] || null;
  }
  function selectChapter(subject, key, salt = "") {
    if (!SUBJECTS.includes(subject) || state.settings.activeSubjects[subject] === false || subjectDeferred(subject,key)) return null;
    let pool = eligibleChapters(subject,key);
    if (state.settings.plannerMode === "priority") return pool[0] || priorityBlockedFallback([subject]);
    if (!pool.length) pool = subjectChapters(subject);
    if (!pool.length) return null;
    const ranked = pool.map((chapter) => {
      const weakWeight = state.chapters[chapter.id].weak ? 3 : 2; // exactly 1.5× weak-chapter frequency in weighted mode
      const subjectWeight = Math.max(0.1, Number(state.settings.subjectWeights[subject]) || 1);
      const random = Math.max(0.000001, seededUnit(`${key}|${subject}|${salt}|${chapter.id}`));
      return {chapter,score:Math.pow(random, 1 / (weakWeight * subjectWeight))};
    }).sort((a,b) => b.score - a.score);
    return ranked[0].chapter;
  }
  function selectRevisionChapter(key, salt = "") {
    const subjects = planningSubjects(key);
    if (!subjects.length) return null;
    if (state.settings.plannerMode === "priority") {
      const queues = subjects.slice().sort((a,b) => Number(state.settings.subjectPriority[a]) - Number(state.settings.subjectPriority[b])).map((subject) => {
        const fullQueue = eligibleChapters(subject,key), unmastered = fullQueue.filter((chapter) => !fullyMastered(chapter.id));
        return {subject,queue:unmastered.length ? unmastered : fullQueue};
      }).filter((item) => item.queue.length);
      if (!queues.length) return priorityBlockedFallback(subjects);
      const start = hashString(`${key}|revision|${salt}`) % queues.length;
      return queues[start].queue[0];
    }
    const active = DATA.chapters.filter((chapter) => subjects.includes(chapter.subject));
    const pool = active.filter((chapter) => !fullyMastered(chapter.id));
    const usable = pool.length ? pool : active;
    if (!usable.length) return null;
    return usable.map((chapter) => {
      const weight = (state.chapters[chapter.id].weak ? 3 : 2) * Math.max(0.1,Number(state.settings.subjectWeights[chapter.subject]) || 1);
      const random = Math.max(0.000001,seededUnit(`${key}|revision|${salt}|${chapter.id}`));
      return {chapter,score:Math.pow(random,1/weight)};
    }).sort((a,b) => b.score - a.score)[0].chapter;
  }
  function rotatedItems(items, key, count = 2) {
    if (!items?.length) return [];
    const start = hashString(key) % items.length;
    return Array.from({length:Math.min(count, items.length)}, (_, index) => items[(start + index) % items.length]);
  }
  function generateSlotTasks(slot, chapter, topics, keyItem, key) {
    const name = chapter?.name || "today's revision";
    const topic = topics[0] || name;
    const item = keyItem?.name || "the day's key result";
    const writing = DATA.writingFormats[hashString(key) % DATA.writingFormats.length];
    switch (`${slot.subject}|${slot.mode}`) {
      case "Physics|theory": return [`Read ${topic} actively; write five NCERT keywords from memory.`,`${item}: reproduce it from memory, then check and correct every missing step.`,`Write one exam-style response with a labelled diagram, formula, substitution and unit.`];
      case "Physics|practice": return [`Solve a timed ${name} numerical/PYQ set and contribute to today's Physics target.`,`Record attempted, correct and time; rework every wrong step.`,`Write one complete Given → Formula → Substitution → Answer with unit.`];
      case "Chemistry|theory": return [`Read ${topic}; convert the main ideas into five precise NCERT keywords.`,`Write ${item} with reagents, conditions and intermediates from memory.`,`Closed-book recall: write five name reactions or distinctions for ${name}.`];
      case "Chemistry|practice": return [`Solve the assigned NCERT back-exercise questions for ${name}; tick only genuinely completed questions.`,`Complete ten timed conversions/mechanisms and include every reagent and condition.`,`Log each Concept, Formula, Calculation or Presentation error in the Mistake Log.`];
      case "English Core|theory": return [`Revise ${name}: ${topic}; prepare concise value points rather than rereading passively.`,`Recall ${item} without notes, then verify names, quotes and format.`,`Explain one answer aloud using claim → textual evidence → link to the question.`];
      case "English Core|practice": return chapter?.id === "eng-writing" ? [`Write one timed ${writing.name} in ${writing.minutes} minutes; target at most ${writing.words} words.`,`Run the format and word-count check; save it in English & PE Tools.`,`Log two specific improvements for the next timed piece.`] : [`Write one timed long answer on ${topic} with at least four evidence-based value points.`,`Check author/text names, question demand and word limit; save the practice record.`,`Log two specific improvements for the next timed answer.`];
      case "Mathematics|theory": return [`Study ${topic}; solve the NCERT solved examples before looking at their solutions.`,`Write ${item} with every domain, sign and condition attached.`,`Solve five basic and five board-level questions; show every formula step.`];
      case "Mathematics|practice": return [`Solve a timed ${name} PYQ set and contribute to today's 15-PYQ target.`,`Write the formula before substitution in every solution; record attempted/correct/time.`,`Separate Concept, Calculation, Formula and Silly errors in the Mistake Log.`];
      case "Biology|theory": return [`Read ${topic} in NCERT and underline the exact term, site, sequence and condition.`,`Draw or recall ${item}; label it from memory before checking the book.`,`Answer five basic and five board-level questions; use biological terms precisely.`];
      case "Biology|practice": return [`Solve a timed ${name} PYQ set and contribute to today's 15-PYQ target.`,`Write the term, diagram labels, process sequence and example; record attempted/correct/time.`,`Separate Concept, Terminology, Diagram and Silly errors in the Mistake Log.`];
      case "Physical Education|practice": return [`Make one flowchart for ${topic}; use definitions, examples and arrows.`,`Closed-book recall: ${item}; then verify against your NCERT notes.`,`Answer five one-mark and two short-answer questions in precise NCERT language.`];
      case "Revision|revision": return [`Closed-book brain dump for ${name}: formulas, derivations, mechanisms, formats and flowcharts.`,`Re-solve every due mistake below and state the rule that will prevent recurrence.`,`Update the chapter matrix only after genuine recall; mark the next spaced review.`];
      case "Mock|mock": return ["Attempt one official three-hour paper in exam conditions with no notes or pauses.","After checking with the official marking scheme, enter section-wise marks and silly-marks lost.","Complete the mistake analysis and Sunday weekly review before closing the day."];
      default: return [`Complete the planned work for ${name}: ${topic}.`,`Recall ${item} without looking and correct the gaps.`,`Log the result, focused minutes and one mistake-prevention rule.`];
    }
  }
  function buildSlotPlan(slot, key) {
    if (slot.kind === "study" && slot.subject !== "Revision" && !SUBJECTS.includes(slot.subject)) return {chapter:null,topics:[`Inactive track: ${slot.subject} is not in the current plan`],keyItem:null,tasks:[`Switch to ${slot.subject} in Settings or edit this schedule slot.`],watch:["Inactive elective slots are not started or planned."],stepTip:"Choose the intended Mathematics / Biology track, then apply the updated plan."};
    if (slot.kind === "mock") return {chapter:null,topics:["Full syllabus mixed paper","Official marking-scheme analysis"],keyItem:{name:"Section-wise time allocation",type:"Strategy"},tasks:generateSlotTasks(slot,null,["Full syllabus mixed paper"],{name:"Section-wise time allocation"},key),watch:["Follow the actual paper's instructions; the built-in section timings are planning suggestions only.","Do not pause for phones, notes or unrelated tabs; log every interruption.","After the paper, mark with the official scheme and separate silly loss from concept loss."],stepTip:"Attempt → timed section closure → official marking scheme → section marks → error classification → repair plan."};
    if (SUBJECTS.includes(slot.subject) && subjectDeferred(slot.subject,key)) return {
      chapter:null,
      topics:[`Re-exam recovery mode: new ${slot.subject} chapters are paused`,`Optional light review only; re-exam priorities come first`],
      keyItem:null,
      tasks:[`Re-exam mode: do not start a new ${slot.subject} chapter before ${state.profile.reExam.date}.`,`Use this block for rest or at most 15 minutes of optional light review.`,`Edit Re-exam Settings if you want ${slot.subject} to continue during recovery mode.`],
      watch:["This pause is an editable planning preference, not a reason to neglect sleep, meals or breaks.","Non-re-exam subjects automatically return to the planner after the re-exam date.","Change the re-exam subjects or disable the pause in Settings at any time."],
      stepTip:"Protect the January re-exam priority order. Use Settings → Exams & Planner to change this behaviour."
    };
    const cached = state.daily[key]?.plans?.[slot.id];
    const cachedChapter = cached?.chapterId ? getChapter(cached.chapterId) : null;
    const cacheValid = cachedChapter && SUBJECTS.includes(cachedChapter.subject) && (slot.subject === "Revision" || cachedChapter.subject === slot.subject);
    const chapter = cacheValid ? cachedChapter : slot.subject === "Revision" ? selectRevisionChapter(key, slot.id) : selectChapter(slot.subject, key, "chapter");
    if (!chapter) return {chapter:null,topics:["No chapter assigned"],keyItem:null,tasks:[],watch:[],stepTip:"Edit Subjects in Settings or add a chapter to the editable syllabus seed."};
    if (state.settings.plannerMode === "priority" && prerequisiteBlockers(chapter).length) {
      const blockers = prerequisiteBlockers(chapter);
      return {chapter:null,topics:[`Prerequisite lock for ${chapter.name}`,...blockers.map((item) => item.name)],keyItem:null,tasks:blockers.map((item) => `Complete ${item.name} to the selected ${state.settings.prerequisiteStage} unlock stage before ${chapter.name}.`),watch:["Required prerequisites are enforced in strict mode. Open Settings to change the unlock stage or override a rule."],stepTip:"Finish the required prerequisite first; recommended preparation never creates this lock."};
    }
    const topics = cached?.topics || rotatedItems(chapter.subtopics, `${key}|${slot.id}|topics`, 2);
    const keyItem = cached?.keyItem || (chapter.keyItems.length ? chapter.keyItems[hashString(`${key}|${slot.id}|key`) % chapter.keyItems.length] : {name:chapter.subtopics[0],type:"Recall item"});
    const recommended = (metaForChapter(chapter.id).recommended || []).map(getChapter).filter(Boolean);
    const guidance = recommended.length ? [`Recommended preparation (not a lock): ${recommended.map((item) => `${item.subject} — ${item.name}`).join("; ")}.`] : [];
    return {chapter,topics,keyItem,tasks:generateSlotTasks(slot,chapter,topics,keyItem,key),watch:[...chapter.watch,...guidance],stepTip:chapter.stepTip};
  }
  function blankDaily(key) {
    return {date:key,plans:{},tasks:[],targets:Object.fromEntries(Object.entries(state.settings.targets).map(([name,goal]) => [name,{current:0,goal:Number(goal)}])),sessions:{},distractions:[],restrictions:{},notified:[],audit:null,auditDraft:null,closed:false,winddownDismissed:false,derivationCredits:[],peCredits:[]};
  }
  function ensureDaily(key, persist = true) {
    if (state.daily[key]) {
      const existing = state.daily[key];
      existing.plans = existing.plans || {}; existing.tasks = Array.isArray(existing.tasks) ? existing.tasks : [];
      existing.targets = existing.targets || {}; Object.entries(state.settings.targets).forEach(([name,goal]) => { existing.targets[name] = existing.targets[name] || {current:0,goal:Number(goal)}; });
      existing.sessions = existing.sessions || {}; existing.distractions = Array.isArray(existing.distractions) ? existing.distractions : [];
      existing.restrictions = existing.restrictions || {}; existing.notified = Array.isArray(existing.notified) ? existing.notified : [];
      existing.derivationCredits = existing.derivationCredits || []; existing.peCredits = existing.peCredits || [];
      return existing;
    }
    const daily = blankDaily(key); state.daily[key] = daily;
    getSchedule(key).filter((slot) => slot.kind === "study" || slot.kind === "mock").forEach((slot) => {
      const plan = buildSlotPlan(slot, key);
      daily.plans[slot.id] = {chapterId:plan.chapter?.id || null,topics:deepCopy(plan.topics),keyItem:deepCopy(plan.keyItem)};
      plan.tasks.forEach((text, index) => daily.tasks.push({id:`${key}:${slot.id}:${index}`,slotId:slot.id,text,done:false,custom:false,backlog:false,priority:index === 0 ? "high" : "normal"}));
    });
    const previousKey = addDays(key, -1), previous = state.daily[previousKey];
    if (previous) previous.tasks.forEach((task) => {
      if (!task.done && !task.carriedTo) {
        task.carriedTo = key;
        daily.tasks.push({...deepCopy(task),id:`carry:${key}:${task.id}`,done:false,backlog:true,carriedFrom:previousKey,originalDate:task.originalDate || previousKey,carriedTo:null});
      }
    });
    syncMistakeTasks(key, false);
    if (persist) save();
    return daily;
  }
  function rebuildDailyPlan(key = localDateKey()) {
    const daily = ensureDaily(key,false), oldTasks = daily.tasks.slice(), generated = [];
    daily.plans = {};
    getSchedule(key).filter((slot) => slot.kind === "study" || slot.kind === "mock").forEach((slot) => {
      const plan = buildSlotPlan(slot,key);
      daily.plans[slot.id] = {chapterId:plan.chapter?.id || null,topics:deepCopy(plan.topics),keyItem:deepCopy(plan.keyItem)};
      plan.tasks.forEach((text,index) => {
        const id = `${key}:${slot.id}:${index}`, previous = oldTasks.find((task) => task.id === id);
        generated.push(previous?.done ? previous : {id,slotId:slot.id,text,done:false,custom:false,backlog:false,priority:index === 0 ? "high" : "normal",replanned:true});
      });
    });
    const generatedIds = new Set(generated.map((task) => task.id));
    oldTasks.forEach((task) => { if (!generatedIds.has(task.id) && (task.custom || task.backlog || task.mistakeId || task.done)) generated.push(task); });
    daily.tasks = generated;
    syncMistakeTasks(key,false); save();
    return daily;
  }
  function setScienceTrack(track) {
    const next = track === "Biology" ? "Biology" : "Mathematics", previous = state.profile.scienceTrack === "Biology" ? "Biology" : "Mathematics";
    if (next === previous) return false;
    const studyTimerPending = Boolean(state.timer && (state.timer.running || !state.timer.logged || !state.daily[state.timer.date]?.sessions?.[state.timer.slotId]?.done));
    if (studyTimerPending || state.mockTimer) { toast("Finish and close the current study/mock timer before switching Mathematics / Biology.","error"); return false; }
    if (state.timer) state.timer = null;
    state.profile.scienceTrack = next; syncSubjectTrack();
    state.settings.schedules.weekday = scheduleForTrack(state.settings.schedules.weekday,previous,next);
    state.settings.schedules.sunday = scheduleForTrack(state.settings.schedules.sunday,previous,next);
    Object.keys(state.settings.notificationTemplates).forEach((key) => { state.settings.notificationTemplates[key] = replaceTrackText(state.settings.notificationTemplates[key],next); });
    if (state.profile.reExam) {
      const savedSubjects = state.profile.reExam.subjects || [];
      if (savedSubjects.includes(previous)) {
        const replacementIndex = savedSubjects.indexOf(previous);
        state.profile.reExam.subjects = [...savedSubjects.slice(0,replacementIndex),next,...savedSubjects.slice(replacementIndex + 1)];
      } else state.profile.reExam.subjects = [...savedSubjects,next];
      state.profile.reExam.subjects = [...new Set(state.profile.reExam.subjects.filter((subject) => ALL_SUBJECTS.includes(subject)))];
      state.profile.reExam.label = replaceTrackText(state.profile.reExam.label,next);
    }
    ["chapterSubject","practiceSubject","mistakeSubject","mockSubject","prioritySubject"].forEach((key) => { if (!SUBJECTS.includes(ui[key])) ui[key] = next; });
    if (getChapter(ui.derivationChapter) && !SUBJECTS.includes(getChapter(ui.derivationChapter).subject)) ui.derivationChapter = activeChapters()[0]?.id || DATA.chapters[0].id;
    if (state.onboarded) rebuildDailyPlan(localDateKey());
    save(); return true;
  }
  function mistakeResurfaces(mistake, key) {
    const age = dayDiff(key, mistake.date), result = [];
    if (mistake.date === key && !mistake.reviews?.created) result.push({key:"created",label:"Logged today",due:mistake.date});
    INTERVALS.forEach((days) => {
      const reviewKey = `d${days}`;
      if (!mistake.reviews?.[reviewKey] && age >= days) result.push({key:reviewKey,label:`Day ${days} review`,due:addDays(mistake.date,days)});
    });
    return result;
  }
  function syncMistakeTasks(key, persist = true) {
    const daily = ensureDaily(key, false); let changed = false;
    const schedule = getSchedule(key);
    const targetSlot = schedule.some((slot) => slot.id === "brain-dump") ? "brain-dump" : schedule.find((slot) => slot.mode === "revision")?.id || schedule.find((slot) => slot.kind === "study")?.id;
    if (!targetSlot) return daily;
    trackMistakes().forEach((mistake) => mistakeResurfaces(mistake, key).forEach((review) => {
      const id = `mistake:${key}:${mistake.id}:${review.key}`;
      if (!daily.tasks.some((task) => task.id === id)) {
        daily.tasks.push({id,slotId:targetSlot,text:`Brain Dump: re-solve “${mistake.question.slice(0,110)}” and state the rule that prevents it.`,done:false,custom:false,backlog:false,priority:"high",mistakeId:mistake.id,reviewKey:review.key});
        changed = true;
      }
    }));
    if (changed && persist) save();
    return daily;
  }
  function taskStats(key) {
    const tasks = ensureDaily(key, false).tasks, done = tasks.filter((task) => task.done).length;
    return {total:tasks.length,done,percent:tasks.length ? Math.round(done / tasks.length * 100) : 0,backlog:tasks.filter((task) => task.backlog && !task.done).length};
  }
  function focusedMinutes(key, subject = "") {
    return sum(state.sessions.filter((session) => session.date === key && (!subject || session.subject === subject)).map((session) => session.minutes));
  }
  function plannedStudyMinutes(key) { return sum(getSchedule(key).filter((slot) => slot.kind === "study" || slot.kind === "mock").map((slot) => slotSeconds(slot) / 60)); }
  function distractionStats(key) {
    const items = ensureDaily(key, false).distractions || [];
    return {count:items.length,seconds:sum(items.map((item) => item.seconds)),minutes:Math.round(sum(items.map((item) => item.seconds)) / 60)};
  }
  function isActiveDay(key) {
    const daily = state.daily[key];
    return Boolean(daily?.closed || state.sessions.some((session) => session.date === key && session.minutes > 0) || Object.values(daily?.sessions || {}).some((session) => session.done));
  }
  function currentStreak() {
    let cursor = localDateKey();
    if (!isActiveDay(cursor)) cursor = addDays(cursor, -1);
    let streak = 0;
    while (isActiveDay(cursor) && streak < 3660) { streak += 1; cursor = addDays(cursor, -1); }
    return streak;
  }
  function longestStreak() {
    const active = new Set([...Object.keys(state.daily).filter(isActiveDay),...state.sessions.map((session) => session.date).filter((date) => state.sessions.some((session) => session.date === date && session.minutes > 0))]);
    const dates = [...active].sort(); let best = 0, running = 0, previous = null;
    dates.forEach((date) => { running = previous && dayDiff(date, previous) === 1 ? running + 1 : 1; best = Math.max(best,running); previous = date; });
    return Math.max(best,currentStreak());
  }
  function daysLeftLabel() {
    const days = dayDiff(state.profile.examDate, localDateKey());
    return days > 0 ? `${days} day${days === 1 ? "" : "s"} left` : days === 0 ? "Exam today" : "Exam date passed";
  }
  function ringSVG(percent) {
    const circumference = 2 * Math.PI * 45;
    return `<div class="score-ring" role="img" aria-label="Daily score ${percent} percent"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ring-bg" cx="50" cy="50" r="45"/><circle class="ring-value" cx="50" cy="50" r="45" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${(circumference * (1 - percent / 100)).toFixed(2)}"/></svg><output>${percent}%</output><span>Daily tasks</span></div>`;
  }
  function barChart(labels, values, label, suffix = "", maximum = null) {
    const width = 600, height = 220, base = 178, max = maximum || Math.max(1,...values.map(Number));
    const slotWidth = 520 / Math.max(1,labels.length), barWidth = Math.max(5,Math.min(54,slotWidth * 0.58));
    const bars = labels.map((item,index) => {
      const value = Number(values[index]) || 0, h = clamp(value / max * 140,0,140), x = 45 + index * slotWidth + (slotWidth - barWidth) / 2, y = base - h;
      const showLabel = labels.length <= 10 || index % Math.ceil(labels.length / 8) === 0;
      return `<rect class="chart-bar ${index % 2 ? "alt" : ""}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${Math.max(0,h).toFixed(1)}" rx="4"><title>${esc(item)}: ${value}${esc(suffix)}</title></rect>${showLabel ? `<text x="${(x + barWidth / 2).toFixed(1)}" y="199" text-anchor="middle">${esc(item)}</text>` : ""}<text x="${(x + barWidth / 2).toFixed(1)}" y="${Math.max(13,y - 6).toFixed(1)}" text-anchor="middle">${value % 1 ? value.toFixed(1) : value}${esc(suffix)}</text>`;
    }).join("");
    return `<div class="chart" role="img" aria-label="${esc(label)}"><svg viewBox="0 0 ${width} ${height}"><line class="chart-grid" x1="38" y1="${base}" x2="575" y2="${base}"/><line class="chart-grid" x1="38" y1="108" x2="575" y2="108"/><line class="chart-grid" x1="38" y1="38" x2="575" y2="38"/><text x="4" y="42">${max % 1 ? max.toFixed(1) : max}${esc(suffix)}</text><text x="4" y="182">0</text>${bars}</svg></div>`;
  }
  function lineChart(labels, values, label, suffix = "%", maximum = 100) {
    const max = maximum || Math.max(1,...values), base = 178;
    const points = values.map((value,index) => {
      const x = values.length === 1 ? 300 : 45 + index * 510 / (values.length - 1);
      const y = base - clamp(Number(value) / max * 140,0,140);
      return {x,y,value,label:labels[index]};
    });
    const path = points.map((point,index) => `${index ? "L" : "M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
    return `<div class="chart" role="img" aria-label="${esc(label)}"><svg viewBox="0 0 600 220"><line class="chart-grid" x1="38" y1="${base}" x2="575" y2="${base}"/><line class="chart-grid" x1="38" y1="108" x2="575" y2="108"/><line class="chart-grid" x1="38" y1="38" x2="575" y2="38"/>${points.length ? `<path class="chart-line" d="${path}"/>${points.map((point) => `<circle class="chart-point" cx="${point.x}" cy="${point.y}" r="5"><title>${esc(point.label)}: ${point.value}${esc(suffix)}</title></circle><text x="${point.x}" y="${Math.max(14,point.y - 12)}" text-anchor="middle">${point.value}${esc(suffix)}</text><text x="${point.x}" y="201" text-anchor="middle">${esc(point.label)}</text>`).join("")}` : `<text x="300" y="110" text-anchor="middle">No mock data yet</text>`}</svg></div>`;
  }
  function analyticsDates() {
    const count = ui.analyticsRange === "day" ? 1 : ui.analyticsRange === "month" ? 30 : 7;
    return Array.from({length:count},(_,index) => addDays(localDateKey(),index - count + 1));
  }
  function practiceAccuracy(logs) { const attempted = sum(logs.map((log) => log.attempted)); return attempted ? Math.round(sum(logs.map((log) => log.correct)) / attempted * 100) : 0; }
  function weeklyDistractionReport() {
    const dates = Array.from({length:7},(_,index) => addDays(localDateKey(),index - 6));
    const sessions = state.sessions.filter((session) => dates.includes(session.date));
    const reports = dates.map((date) => ({date,...distractionStats(date)}));
    const byHour = {};
    sessions.forEach((session) => { const hour = new Date(session.startedAt).getHours(); byHour[hour] = (byHour[hour] || 0) + Number(session.minutes || 0); });
    const best = Object.entries(byHour).sort((a,b) => b[1] - a[1])[0];
    return {count:sum(reports.map((report) => report.count)),seconds:sum(reports.map((report) => report.seconds)),longest:Math.max(0,...sessions.map((session) => session.minutes)),bestHour:best ? `${pad(Number(best[0]))}:00–${pad((Number(best[0]) + 1) % 24)}:00` : "—",sessions:sessions.length};
  }

  function targetCard(key, label, unit, increment = 1) {
    const daily = ensureDaily(localDateKey(), false);
    const target = daily.targets[key] || {current:0,goal:state.settings.targets[key] || 0};
    const percent = target.goal ? Math.round(target.current / target.goal * 100) : 0;
    return `<article class="card flat"><div class="card-head"><div><h3>${esc(label)}</h3><span class="badge ${target.current >= target.goal ? "success" : ""}">${target.current} / ${target.goal} ${esc(unit)}</span></div></div><div class="bar teal" aria-label="${esc(label)} ${clamp(percent,0,100)} percent"><span style="width:${clamp(percent,0,100)}%"></span></div><div class="button-row"><button class="button small" type="button" data-action="target" data-key="${key}" data-delta="-1" aria-label="Decrease ${esc(label)}">−1</button><button class="button small" type="button" data-action="target" data-key="${key}" data-delta="${increment}" aria-label="Increase ${esc(label)}">+${increment}</button>${increment === 1 && (key === "physicsNumericals" || key === "mathsPYQs" || key === "biologyPYQs") ? `<button class="button small" type="button" data-action="target" data-key="${key}" data-delta="5">+5</button>` : ""}</div></article>`;
  }
  function renderTaskItem(task, index, total) {
    return `<li class="task-item ${task.done ? "done" : ""} ${task.backlog && !task.done ? "backlog" : ""}" data-task-row="${esc(task.id)}"><input type="checkbox" id="task-${esc(task.id)}" data-change="toggle-task" data-id="${esc(task.id)}" ${task.done ? "checked" : ""} aria-label="Mark task: ${esc(task.text)}"><label class="task-text" for="task-${esc(task.id)}">${esc(task.text)} <span class="badge-list">${task.backlog && !task.done ? `<span class="badge danger">Backlog · ${esc(shortDate(task.originalDate || task.carriedFrom || localDateKey()))}</span>` : ""}${task.priority === "high" ? `<span class="badge warning">High</span>` : ""}${task.custom ? `<span class="badge">Manual</span>` : ""}</span></label><span class="task-actions"><button type="button" data-action="move-task" data-id="${esc(task.id)}" data-dir="-1" ${index === 0 ? "disabled" : ""} aria-label="Move task up">↑</button><button type="button" data-action="move-task" data-id="${esc(task.id)}" data-dir="1" ${index === total - 1 ? "disabled" : ""} aria-label="Move task down">↓</button>${task.custom || task.backlog ? `<button type="button" data-action="delete-task" data-id="${esc(task.id)}" aria-label="Delete task">×</button>` : ""}</span></li>`;
  }
  function renderTimerBox(timer) {
    const phase = timer.completed ? "Session complete" : timer.paused ? `Paused · ${timer.pauses}/2 pauses used` : timer.pomodoro ? `${timer.phase === "focus" ? "Focus" : "Break"} · Cycle ${timer.cycle}` : "Focused session";
    return `<div class="timer-box"><span class="timer-phase" data-timer-phase>${esc(phase)}</span><output class="timer-display" data-active-timer>${formatDuration(timer.remaining)}</output><p class="timer-note">${timer.pomodoro ? "50/10 Pomodoro · " : ""}${timer.pauses} of 2 pauses used · ${timer.distractions || 0} distractions</p><div class="button-row" style="justify-content:center"><button class="button small" type="button" data-action="toggle-pause" ${!timer.paused && timer.pauses >= 2 && !timer.completed ? "disabled" : ""} ${timer.completed ? "disabled" : ""}>${timer.paused ? "Resume" : "Pause"}</button><button class="button small secondary" type="button" data-action="open-focus" ${timer.completed ? "disabled" : ""}>Focus Mode</button></div></div>`;
  }
  function renderScheduleItem(slot, key) {
    const info = currentSlotInfo(key), current = info.current?.id === slot.id;
    if (slot.kind === "break" || slot.kind === "rest") return `<div class="break-row ${current ? "current" : ""}" id="slot-${esc(slot.id)}"><span class="slot-time">${esc(slot.start)}–${esc(slot.end)}</span><strong>${esc(slot.title)}</strong>${current ? `<span class="badge warning">Now · <span data-countdown-end="${epochForTime(key,slot.end)}"></span></span>` : ""}</div>`;
    const daily = ensureDaily(key, false), plan = buildSlotPlan(slot, key), chapter = plan.chapter;
    const done = Boolean(daily.sessions[slot.id]?.done), timer = state.timer?.date === key && state.timer.slotId === slot.id ? state.timer : null;
    const timerFinished = state.sessions.some((session) => session.date === key && session.slotId === slot.id && session.completed) || timer?.completed;
    const restricted = Boolean(daily.restrictions[slot.id]);
    const tasks = daily.tasks.filter((task) => task.slotId === slot.id && !task.backlog);
    const planBlocked = slot.kind === "study" && ((slot.subject !== "Revision" && (!SUBJECTS.includes(slot.subject) || subjectDeferred(slot.subject,key))) || plan.topics?.[0]?.startsWith("Prerequisite lock"));
    const startDisabled = planBlocked || (state.settings.focusCheckRequired && !restricted) || Boolean(state.timer?.running && !state.timer.completed) || done;
    return `<article class="card slot-card ${current ? "current" : ""} ${done ? "completed" : ""}" id="slot-${esc(slot.id)}">
      <div class="slot-head"><div><span class="eyebrow">${esc(slot.slot)}</span><span class="slot-time">${esc(slot.start)}–${esc(slot.end)} · ${formatMinutes(slotSeconds(slot)/60)}</span><h3>${esc(slot.title)}</h3><div class="slot-meta">${esc(slot.subject)} · ${formatMinutes(slotSeconds(slot)/60)} countdown</div></div><div class="badge-list">${current ? `<span class="badge success">Now</span>` : ""}${done ? `<span class="badge success">Done${daily.sessions[slot.id]?.cutShort ? " · cut short" : ""}</span>` : ""}${chapter && state.chapters[chapter.id]?.weak ? `<span class="badge danger">Weak · 1.5×</span>` : ""}</div></div>
      <div class="topic-box"><span class="badge primary">${chapter ? `Tier ${chapter.tier} · ${esc(chapter.name)} · ${chapter.marks} marks` : esc(slot.subject)}</span><ul class="topic-list">${plan.topics.map((topic) => `<li>${esc(topic)}</li>`).join("")}</ul>${plan.keyItem ? `<p><strong>Recall target:</strong> ${esc(plan.keyItem.name)} <span class="faint">(${esc(plan.keyItem.type)})</span></p>` : ""}${chapter ? `<p class="tiny"><strong>NCERT:</strong> ${esc(chapter.ncert.reference)} · ${esc(chapter.ncert.exercises.slice(0,3).join(" · "))}</p>` : ""}</div>
      <ul class="micro-list">${tasks.map((task) => { const index = daily.tasks.indexOf(task); return renderTaskItem(task,index,daily.tasks.length); }).join("")}</ul>
      <details class="watch"><summary>Examiner’s Watch · ${plan.watch.length} marking risks</summary><h4>What CBSE examiners penalize here</h4><ul>${plan.watch.map((point) => `<li>${esc(point)}</li>`).join("")}</ul></details>
      <div class="step-tip"><strong>Step-Marking Tip</strong>${esc(plan.stepTip)}</div>
      ${timer ? renderTimerBox(timer) : ""}
      <label class="restriction"><input type="checkbox" data-change="restriction" data-slot="${esc(slot.id)}" ${restricted ? "checked" : ""}><span>I have enabled OS Focus Mode, blocked distracting apps, and put my phone in another room. <strong>Required before START.</strong></span></label>
      <div class="button-row"><button class="button primary" type="button" data-action="start-timer" data-slot="${esc(slot.id)}" data-date="${key}" ${startDisabled ? "disabled" : ""} aria-label="Start ${esc(slot.title)} timer for ${formatMinutes(slotSeconds(slot)/60)}">${timer?.completed ? "Timer finished" : timer ? "Timer active" : `START · ${formatMinutes(slotSeconds(slot)/60)}`}</button><button class="button ${timerFinished ? "secondary" : ""}" type="button" data-action="complete-slot" data-slot="${esc(slot.id)}" data-date="${key}" ${done ? "disabled" : ""}>${done ? "Done ✓" : "Mark done"}</button>${slot.kind === "mock" ? `<button class="button ghost" type="button" data-action="nav" data-route="mocks">Enter mock marks</button>` : ""}</div>
      ${!done ? `<details><summary>Cut short? A reason is mandatory</summary><div class="cutshort-box"><label for="reason-${esc(slot.id)}">Why did this session end early? This is saved in your accountability log.</label><textarea id="reason-${esc(slot.id)}" data-reason-slot="${esc(slot.id)}" placeholder="Example: Family emergency; completed 20 minutes and will carry the remaining PYQs."></textarea><button class="button danger small mt-1" type="button" data-action="cutshort" data-slot="${esc(slot.id)}" data-date="${key}">Log cut short with reason</button></div></details>` : ""}
    </article>`;
  }
  function examModeBannerHTML() {
    const reExam = state.profile.reExam, active = reExamActive(), deferred = SUBJECTS.filter((subject) => subjectDeferred(subject));
    const modeText = !reExam.enabled ? "Re-exam recovery mode is off. The customizable board planner is active." : active ? `Recovery mode is ON for ${(reExam.subjects || []).join(", ")}. ${deferred.length ? `New chapters are paused for ${deferred.join(", ")}.` : "All selected subjects remain active."}` : "The re-exam date has passed. Full board preparation is active for every enabled subject.";
    return `<section class="card ${active ? "danger" : "accent"}"><span class="eyebrow">Two-Exam Mission Control</span><div class="grid two"><div><h3>January re-exams</h3><p><strong>${esc(reExam.label)}</strong><br>${esc(fullDate(reExam.date))} · ${esc(reExamDaysLabel() || "Disabled")}</p></div><div><h3>Final boards</h3><p><strong>${esc(fullDate(state.profile.examDate))}</strong><br>${esc(daysLeftLabel())}</p></div></div><p class="small mt-2">${esc(modeText)}</p><p class="small">Planner: <strong>${state.settings.plannerMode === "priority" ? "Strict custom priority + prerequisites" : "Tier-based weighted plan · weak chapters 1.5×"}</strong>. Prerequisite unlock stage: <strong>${esc(state.settings.prerequisiteStage)}</strong>.</p><div class="button-row"><button class="button primary" type="button" data-action="nav" data-route="settings">Edit Exams & Priorities</button><button class="button ghost" type="button" data-action="rebuild-plan">Apply to Today’s Unfinished Tasks</button></div></section>`;
  }
  function missionBriefHTML(key) {
    const seen = new Set(), rows = [];
    getSchedule(key).filter((slot) => slot.kind === "study" && slot.subject !== "Revision").forEach((slot) => {
      if (seen.has(slot.subject)) return; seen.add(slot.subject);
      const plan = buildSlotPlan(slot,key), chapter = plan.chapter;
      if (!chapter) return;
      const stats = subjectStats(slot.subject);
      rows.push(`<li><span class="badge primary">${esc(slot.subject)}</span> <strong>${esc(chapter.name)}</strong> <span class="muted">· Tier ${chapter.tier} · Phase ${stats.phase} · ${esc(plan.topics[0])}</span>${state.chapters[chapter.id].weak ? ` <span class="badge danger">Weak</span>` : ""}</li>`);
    });
    return rows.length ? `<ul class="topic-list">${rows.join("")}</ul>` : `<p>Your next revision chapter will appear here.</p>`;
  }
  function renderToday() {
    const key = localDateKey(), daily = ensureDaily(key), stats = taskStats(key), info = currentSlotInfo(key);
    const hour = new Date().getHours(), greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    const firstName = state.profile.name.trim().split(/\s+/)[0] || "Topper";
    const focused = focusedMinutes(key), distractions = distractionStats(key);
    const backlog = stats.backlog;
    const mockDue = dateFromKey(key).getDay() === Number(state.settings.weeklyMockDay) && !trackMocks().some((mock) => dayDiff(key,mock.date) >= 0 && dayDiff(key,mock.date) < 7);
    return `<section class="card mission accent">
      <div class="mission-head"><div><span class="eyebrow">Mission Brief · ${esc(shortDate(key))}</span><h1>${esc(greeting)}, ${esc(firstName)}.<br>Marks follow visible steps.</h1><p class="mission-copy">${state.settings.plannerMode === "priority" ? "Your custom chapter order leads. Required prerequisites unlock first; recommended preparation stays optional." : "Tier 1 is locked before Tier 2. Weak chapters receive 1.5× frequency."} Complete the timer, show the method, then close the book and recall.</p></div>${ringSVG(stats.percent)}</div>
      ${missionBriefHTML(key)}
      <div class="stat-grid"><div class="stat"><strong>${currentStreak()} days</strong><span>Current streak</span></div><div class="stat"><strong>${esc(reExamDaysLabel() || "Off")}</strong><span>January re-exams</span></div><div class="stat"><strong>${esc(daysLeftLabel())}</strong><span>${esc(shortDate(state.profile.examDate))} final boards</span></div><div class="stat"><strong>${formatMinutes(focused)}</strong><span>Focused today</span></div><div class="stat"><strong>${stats.done}/${stats.total}</strong><span>Micro-tasks</span></div><div class="stat"><strong>${distractions.count}</strong><span>Distractions · ${distractions.minutes}m</span></div></div>
    </section>
    ${examModeBannerHTML()}
    ${mockDue ? `<section class="card accent"><span class="eyebrow">Weekly mock reminder</span><h2>Today is mock day. One paper. Full timing. Honest marking.</h2><p>Use an official paper and enter section-wise marks afterwards. The built-in section timings are editable planning suggestions, not a claimed official pattern.</p><button class="button primary" type="button" data-action="nav" data-route="mocks">Open Mock Test Module</button></section>` : ""}
    ${backlog > 10 || ui.catchup ? `<section class="card danger"><span class="eyebrow">Backlog cap exceeded · ${backlog} open</span><h2>Catch-up Day suggested — do not sacrifice sleep.</h2><p>Clear the three oldest high-priority backlog items first. The planner will keep you in Tier 1; edit a slot only in Settings if you truly need extra time.</p><div class="button-row"><button class="button danger" type="button" data-action="show-catchup">Show oldest 3</button><button class="button ghost" type="button" data-action="nav" data-route="plan">Open recovery planner</button></div>${ui.catchup ? `<ol class="rank-list">${daily.tasks.filter((task) => task.backlog && !task.done).slice(0,3).map((task) => `<li>${esc(task.text)}</li>`).join("")}</ol>` : ""}</section>` : ""}
    <div class="grid two mt-2"><section class="card current-banner"><span class="eyebrow">Current slot</span>${info.current ? `<h2>${esc(info.current.title)}</h2><p>${esc(info.current.start)}–${esc(info.current.end)} · ${esc(info.current.slot)}</p><div class="live-countdown" data-countdown-end="${epochForTime(key,info.current.end)}">--:--</div><small>remaining in this slot</small>` : `<h2>No active slot</h2><p>The next fixed block is shown beside this card.</p>`}</section><section class="card next-banner"><span class="eyebrow">Next slot preview</span>${info.next ? `<h2>${esc(info.next.title)}</h2><p>${esc(info.next.start)}–${esc(info.next.end)} · ${esc(info.next.subject || info.next.kind)}</p><div class="live-countdown" data-countdown-start="${epochForTime(key,info.next.start)}">--:--</div><small>until start</small>` : `<h2>Day complete</h2><p>Hard rest. Night Audit, then sleep by ${esc(state.settings.sleep)}.</p>`}</section></div>
    <div class="section-head"><div><h2>Today’s Targets</h2><p>Numeric output, not hours alone. Goals are editable in Settings.</p></div></div>
    <div class="grid three">${targetCard("physicsNumericals","Physics numericals","questions",1)}${targetCard("derivations",state.profile.scienceTrack === "Biology" ? "Diagram / process recall" : "Derivations from memory","tested")}${targetCard(scienceTargetKey(),`${state.profile.scienceTrack} PYQs`,"questions",1)}${targetCard("writing","Timed English output","pieces")}${targetCard("peFlowcharts","PE flowcharts","drawn")}</div>
    <div class="section-head"><div><h2>Slot-by-Slot Action Cards</h2><p>Two taps to start: restriction tick → START. Times never change automatically.</p></div><button class="button small ghost" type="button" data-action="nav" data-route="plan">Lockdown guide</button></div>
    <div class="slot-list">${getSchedule(key).map((slot) => renderScheduleItem(slot,key)).join("")}</div>
    <div class="section-head" id="todo"><div><h2>Daily To-Do · Auto + Manual</h2><p>Unfinished work carries forward in red. Reorder with ↑ ↓.</p></div><span class="badge ${backlog > 10 ? "danger" : ""}">${backlog} backlog</span></div>
    <section class="card"><form data-form="add-task" class="form-grid two"><div class="field"><label for="customTask">Add a custom task</label><input id="customTask" name="text" required maxlength="240" placeholder="Example: Re-solve ray optics PYQ 2026 Q14"></div><div class="field"><label for="customPriority">Priority</label><select id="customPriority" name="priority"><option value="normal">Normal</option><option value="high">High</option><option value="low">Low</option></select></div><div><button class="button primary" type="submit">Add to today</button></div></form><ul class="micro-list mt-2">${daily.tasks.map((task,index) => renderTaskItem(task,index,daily.tasks.length)).join("")}</ul></section>
    <section class="card ${daily.closed ? "success" : "accent"}"><span class="eyebrow">20:00 · Night Audit</span><h2>${daily.closed ? `Day closed · Score ${daily.audit.score}/100` : nowMinutes() >= 1200 ? "Day cannot close until the audit is complete." : "Preview now. Final audit unlocks at 20:00."}</h2><p>Three typed answers, minimum 15 words each. Day Score combines tasks, focused minutes, distractions and audit quality.</p><div class="button-row"><button class="button primary" type="button" data-action="open-audit">${daily.closed ? "View Day Closure" : "Open Night Audit"}</button>${daily.closed ? `<button class="button ghost" type="button" data-action="copy-summary">Copy closure summary</button>` : ""}</div></section>`;
  }

  function weeklyReviewData() {
    const key = localDateKey(), dates = Array.from({length:7},(_,index) => addDays(key,index - 6));
    const sessions = trackSessions(state.sessions.filter((session) => dates.includes(session.date)));
    const tasksDone = sum(dates.map((date) => state.daily[date]?.tasks.filter((task) => task.done).length || 0));
    const distractions = weeklyDistractionReport();
    const mastered = activeChapters().filter((chapter) => fullyMastered(chapter.id)).length;
    const behind = SUBJECTS.map((subject) => subjectStats(subject)).filter((stats) => stats.behind > 0);
    const mistakeTypes = {};
    trackMistakes().filter((mistake) => dates.includes(mistake.date)).forEach((mistake) => { mistakeTypes[mistake.type] = (mistakeTypes[mistake.type] || 0) + 1; });
    const topMistake = Object.entries(mistakeTypes).sort((a,b) => b[1] - a[1])[0];
    const next = state.settings.plannerMode === "priority" ? planningSubjects(key).slice().sort((a,b) => state.settings.subjectPriority[a] - state.settings.subjectPriority[b]).flatMap((subject) => eligibleChapters(subject,key).slice(0,1)).slice(0,3) : DATA.chapters.filter((chapter) => chapter.tier === 1 && !coreDone(chapter.id) && planningSubjects(key).includes(chapter.subject)).sort((a,b) => Number(state.chapters[b.id].weak) - Number(state.chapters[a.id].weak) || b.marks - a.marks).slice(0,3);
    return {weekEnding:key,wins:[`${formatMinutes(sum(sessions.map((session) => session.minutes)))} of logged focused work`,`${tasksDone} micro-tasks completed`,`${trackMocks().filter((mock) => dates.includes(mock.date)).length} mock paper(s) marked`,`${mastered}/${activeChapters().length} chapters fully mastered`],gaps:[`${distractions.count} tab/app exits · ${Math.round(distractions.seconds/60)} distraction minutes`,`${taskStats(key).backlog} backlog tasks today`,behind.length ? `Behind: ${behind.map((stats) => `${stats.subject} by ${stats.behind}`).join(", ")}` : "No subject is behind the time-based pace",topMistake ? `Top mistake: ${topMistake[0]} (${topMistake[1]})` : "No new mistakes logged this week"],next:next.length ? next.map((chapter) => `${chapter.subject}: ${chapter.name} — ${state.settings.plannerMode === "priority" ? `priority ${metaForChapter(chapter.id).priority}; required prerequisites first` : "theory + NCERT + PYQs before Tier 2"}`) : ["Begin Revision Phase: closed-book Revision 1, Revision 2 and full mocks.","Protect one full mock and marking-scheme analysis this week.","Keep the numeric daily targets; do not add more subjects."]}
  }
  function weeklyReviewHTML() {
    const key = localDateKey(), sunday = dateFromKey(key).getDay() === 0;
    if (sunday && !state.weeklyReviews[key]) { state.weeklyReviews[key] = weeklyReviewData(); save(); }
    const review = state.weeklyReviews[key] || weeklyReviewData();
    return `<section class="card accent"><div class="card-head"><div><span class="eyebrow">${sunday ? "Sunday · Auto-generated" : "Weekly Review · Live preview"}</span><h2>Week ending ${esc(shortDate(review.weekEnding))}</h2><p>${sunday ? "Saved for this Sunday. Revisit it from Plan after study hours." : "This becomes your saved review on Sunday; no pop-up interrupts study."}</p></div><button class="button small ghost" type="button" data-action="print-review">Print</button></div><div class="grid two"><div><h3>Wins</h3><ul class="rank-list">${review.wins.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></div><div><h3>Gaps</h3><ul class="rank-list">${review.gaps.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></div></div><h3 class="mt-2">Next week’s targets</h3><ol class="rank-list">${review.next.map((item) => `<li>${esc(item)}</li>`).join("")}</ol><p class="small mt-2"><strong>Never miss twice:</strong> if yesterday was missed, clear three backlog items and resume the next ${state.settings.plannerMode === "priority" ? "custom-priority" : "Tier 1"} chapter today. Do not punish yourself with lost sleep.</p></section>`;
  }
  function distractionReportHTML() {
    const report = weeklyDistractionReport();
    return `<section class="card"><span class="eyebrow">Last 7 days · Weekly distraction report</span><div class="metric-list"><div class="metric"><strong>${report.count}</strong><span>Times left tab/app</span></div><div class="metric"><strong>${Math.round(report.seconds/60)}m</strong><span>Total away</span></div><div class="metric"><strong>${formatMinutes(report.longest)}</strong><span>Longest focus streak</span></div><div class="metric"><strong>${esc(report.bestHour)}</strong><span>Best focus hour</span></div></div><p class="small mt-2">${report.sessions} timed sessions recorded. Visibility logging works only while BoardTopper OS is the active app; OS-level app blocking remains essential.</p></section>`;
  }
  function lockdownHTML() {
    const schedule = getSchedule(localDateKey());
    return `<section class="card"><span class="eyebrow">Distraction Lockdown Setup</span><h2>The browser cannot block other apps. Your OS must do that.</h2><div class="directive"><strong>APP RESTRICTION DIRECTIVE · EVERY STUDY SLOT</strong><p>Block Instagram, YouTube/Shorts, WhatsApp, Snapchat, all games and Netflix. Allow only Calculator, your NCERT PDF app, and BoardTopper OS. Put the phone in another room before every START.</p></div><div class="table-wrap mt-2"><table><thead><tr><th>Slot</th><th>Time</th><th>Required restriction</th></tr></thead><tbody>${schedule.filter((slot) => slot.kind === "study" || slot.kind === "mock").map((slot) => `<tr><td>${esc(slot.title)}</td><td>${esc(slot.start)}–${esc(slot.end)}</td><td>Focus Mode ON · phone away · restriction tick</td></tr>`).join("")}</tbody></table></div><div class="grid three mt-2"><details class="card flat" open><summary>Android · exact setup</summary><ol class="rank-list"><li>Open <strong>Settings → Digital Wellbeing & parental controls → Focus mode</strong>.</li><li>Select Instagram, YouTube, WhatsApp, Snapchat, games and Netflix. Add a schedule for every study slot above.</li><li>Set <strong>App timers</strong> for any app that must remain available; use 0–5 minutes only where unavoidable.</li><li>Allow Calculator, NCERT PDF reader and BoardTopper OS. Ask a parent to hold the Focus-mode PIN.</li><li>Before START: enable Focus mode, place the phone across the room, then tick the restriction box.</li></ol></details><details class="card flat"><summary>iPhone / iPad · exact setup</summary><ol class="rank-list"><li>Open <strong>Settings → Focus → Do Not Disturb</strong> or create a custom Study focus.</li><li>Under Allowed Apps, allow only Calculator, NCERT PDF reader and BoardTopper OS; silence all other notifications.</li><li>Open <strong>Settings → Screen Time → App Limits</strong>; add Social, Games and Entertainment limits for every study slot.</li><li>Use <strong>Downtime</strong> for Hard Rest and set a Screen Time passcode held by a parent, not by you.</li><li>Enable Focus before START and physically place the phone away from the desk.</li></ol></details><details class="card flat"><summary>Desktop · exact setup</summary><ol class="rank-list"><li>Turn on Windows Focus session or macOS Focus/Do Not Disturb for each study slot.</li><li>Use a reputable local browser blocker to block social, short-video, gaming and streaming sites; allow only NCERT/CBSE and this app.</li><li>Close messaging clients and log out of distracting accounts; keep only the calculator, NCERT PDF and BoardTopper tab open.</li><li>Put the phone in another room. A desktop blocker cannot control a phone on the same desk.</li><li>Tick the restriction box only after these steps are actually complete.</li></ol></details></div><p class="small mt-2">Setup saved: Android ${state.lockdown.android ? "✓" : "○"} · iOS ${state.lockdown.ios ? "✓" : "○"} · Desktop ${state.lockdown.desktop ? "✓" : "○"} · Phone-away habit ${state.lockdown.phoneAway ? "✓" : "○"}. Edit the checklist in Settings.</p></section>`;
  }
  function remindersHTML() {
    const labels = {wake:"Wake reminder",slot2:"Slot 2 reminder",maths:`${state.profile.scienceTrack} reminder`,pe:"PE reminder",sprint:"Problem Sprint reminder"};
    const permission = "Notification" in window ? Notification.permission : "unsupported";
    return `<section class="card"><span class="eyebrow">Reminders & Calendar Fallback</span><h2>Show up before the slot begins.</h2><p>Browser notifications are best-effort and can fail when the app is closed, the browser is killed, or the device restricts background work. <strong>Export the .ics calendar for reliable closed-app alerts.</strong></p><div class="notice ${permission === "granted" && state.settings.notificationsEnabled ? "" : "warning"}">Notifications: ${esc(permission)} · in-app scheduling ${state.settings.notificationsEnabled ? "enabled" : "off"}. Reminders are checked only while the app is open.</div><div class="button-row"><button class="button primary" type="button" data-action="enable-notifications">Enable browser notifications</button><button class="button secondary" type="button" data-action="export-ics">Export all reminders (.ics)</button><button class="button ghost" type="button" data-action="nav" data-route="settings">Edit times & text</button></div><ul class="rank-list mt-2">${Object.entries(state.settings.notificationTimes).map(([key,time]) => `<li><strong>${esc(time)} · ${esc(labels[key])}</strong><br><span>${esc(state.settings.notificationTemplates[key])}</span></li>`).join("")}</ul><p class="small">The calendar file contains every weekday/Sunday slot with 10-minute and 0-minute alarms, plus the five custom reminder templates. Import it into Google Calendar or Apple Calendar and verify your device’s time zone.</p></section>`;
  }
  function renderPlan() {
    const key = localDateKey();
    return `<div class="section-head"><div><span class="eyebrow">Customizable Recovery Planner</span><h1>Your sequence. Required steps first.</h1><p>${state.settings.plannerMode === "priority" ? "Strict mode follows your chapter numbers; required prerequisites are inserted before their dependents." : "Original weighted mode: Phase A Tier 1 → Phase B Tier 2 → Phase C revisions and mocks; weak chapters receive 1.5× frequency."}</p></div><button class="button primary" type="button" data-action="nav" data-route="settings">Customize Plan</button></div>${examModeBannerHTML()}<div class="grid two">${SUBJECTS.map((subject) => { const stats = subjectStats(subject), queue = eligibleChapters(subject), next = queue[0]; const title = state.settings.plannerMode === "priority" ? `${queue.length} queued · priority order` : `Phase ${stats.phase} · ${stats.phase === "A" ? "Tier 1 completion" : stats.phase === "B" ? "Tier 2" : "Full revision + mocks"}`; return `<article class="card"><div class="card-head"><div><span class="eyebrow">${esc(subject)}</span><h2>${esc(title)}</h2></div><span class="badge ${!stats.active ? "" : stats.onTrack ? "success" : "danger"}">${stats.deferred ? "Recovery pause" : !stats.active ? "Paused" : stats.onTrack ? "On track" : `Behind by ${stats.behind}`}</span></div><div class="mastery-label"><span>${stats.core}/${stats.total} chapters core-complete</span><span>${stats.tier1Left} T1 · ${stats.tier2Left} T2 left</span></div><div class="bar"><span style="width:${stats.core/stats.total*100}%"></span></div><p class="small mt-2"><strong>Next in queue:</strong> ${next ? esc(next.name) : !stats.active ? "Paused or deferred in Settings" : state.settings.plannerMode === "priority" ? "No unlocked chapter — complete required prerequisites or edit the rules" : "Revision / mock cycle"}. ${next && state.settings.plannerMode === "priority" && metaForChapter(next.id).prerequisites?.length ? `Required before it: ${prerequisiteBlockers(next).map((chapter) => esc(chapter.name)).join(", ") || "prerequisites met"}.` : ""} ${stats.behind ? `Catch-up: use the next ${Math.min(stats.behind,3)} ${esc(subject)} slots; never cut sleep.` : "Protect revision quality and full-paper accuracy."}</p><button class="button small ghost" type="button" data-action="open-subject" data-subject="${esc(subject)}">Open chapter matrix</button><button class="button small secondary" type="button" data-action="open-priorities" data-subject="${esc(subject)}">Edit chapter order</button></article>`; }).join("")}</div><div class="section-head"><div><h2>Accountability Reviews</h2><p>Generated from your local logs, not from generic motivational noise.</p></div></div>${weeklyReviewHTML()}<div class="mt-2">${distractionReportHTML()}</div><div class="section-head"><div><h2>Fixed Schedule & Recovery</h2><p>Weekday and Sunday templates are editable only in Settings.</p></div><button class="button small" type="button" data-action="nav" data-route="settings">Edit schedule</button></div><section class="card"><div class="table-wrap"><table><thead><tr><th>Time</th><th>Weekday / Sunday template</th><th>Type</th></tr></thead><tbody>${getSchedule(key).map((slot) => `<tr><td class="nowrap">${esc(slot.start)}–${esc(slot.end)}</td><td>${esc(slot.title)}</td><td>${esc(slot.kind)}</td></tr>`).join("")}</tbody></table></div><p class="small mt-2">Sunday’s lighter mock + review template is ${state.settings.sundayLight ? "enabled" : "disabled"}. The planner never shortens breaks, moves sleep, or changes times in response to backlog.</p></section><div class="section-head"><div><h2>Focus Lockdown</h2><p>Set this up once with a parent; verify it every day.</p></div></div>${lockdownHTML()}<div class="mt-2">${remindersHTML()}</div>`;
  }

  function renderProgress() {
    const tabs = [["overview","Overview"],["chapters","Chapter Matrix"],["practice","Practice & Recall"],["tools","English, PE & Sheets"],["mocks","Mocks & Sources"]];
    let content = "";
    if (progressTab === "chapters") content = renderChapters();
    else if (progressTab === "practice") content = renderPractice();
    else if (progressTab === "tools") content = renderTools();
    else if (progressTab === "mocks") content = renderMocks();
    else content = renderProgressOverview();
    return `<div class="section-head"><div><span class="eyebrow">Evidence & Analytics</span><h1>Progress you can verify.</h1><p>Mastery requires Theory → NCERT → PYQs → Revision 1 → Revision 2 → Mock-tested.</p></div></div><div class="tabs" role="tablist" aria-label="Progress sections">${tabs.map(([id,label]) => `<button type="button" role="tab" aria-selected="${progressTab === id}" class="tab ${progressTab === id ? "active" : ""}" data-action="progress-tab" data-tab="${id}">${label}</button>`).join("")}</div>${content}`;
  }
  function renderProgressOverview() {
    return `<div class="grid two">${SUBJECTS.map((subject) => { const stats = subjectStats(subject); return `<article class="card"><div class="card-head"><div><span class="eyebrow">${esc(subject)}</span><h2>${stats.percent}% mastery</h2></div><span class="badge primary">Phase ${stats.phase}</span></div><div class="bar"><span style="width:${stats.percent}%"></span></div><div class="mastery-label mt-2"><span>Fully mastered chapters</span><span>${stats.mastered}/${stats.total}</span></div><div class="mastery-label"><span>Marks Secured Potential</span><span>${stats.securedMarks}/${stats.totalMarks} · ${stats.marksPercent}%</span></div><div class="bar teal"><span style="width:${stats.marksPercent}%"></span></div><p class="small mt-2">Potential counts only chapters with all six mastery stages ticked. It is a tracking meter, not a predicted board score.</p></article>`; }).join("")}</div><div class="section-head"><div><h2>Study Analytics</h2><p>Pure inline SVG · stored only on this device.</p></div><div class="tabs" style="margin:0"><button type="button" class="tab ${ui.analyticsRange === "day" ? "active" : ""}" data-action="analytics-range" data-range="day">Daily</button><button type="button" class="tab ${ui.analyticsRange === "week" ? "active" : ""}" data-action="analytics-range" data-range="week">Weekly</button><button type="button" class="tab ${ui.analyticsRange === "month" ? "active" : ""}" data-action="analytics-range" data-range="month">Monthly</button></div></div>${renderAnalytics()}`;
  }
  function renderAnalytics() {
    const dates = analyticsDates(), sessions = trackSessions(state.sessions.filter((session) => dates.includes(session.date)));
    const labels = dates.map((date) => ui.analyticsRange === "day" ? "Today" : ui.analyticsRange === "week" ? weekday(date) : shortDate(date));
    const hours = SUBJECTS.map((subject) => Math.round(sum(sessions.filter((session) => session.subject === subject).map((session) => session.minutes)) / 60 * 10) / 10);
    const tasks = dates.map((date) => state.daily[date]?.tasks.filter((task) => task.done).length || 0);
    const distraction = dates.map((date) => Math.round(sum((state.daily[date]?.distractions || []).map((item) => item.seconds)) / 60));
    const accuracy = dates.map((date) => practiceAccuracy(trackPracticeLogs().filter((log) => log.date === date)));
    const logs = trackPracticeLogs().filter((log) => dates.includes(log.date));
    const totalTasks = sum(tasks), totalDistraction = sum(distraction);
    return `<section class="card"><div class="metric-list"><div class="metric"><strong>${formatMinutes(sum(sessions.map((session) => session.minutes)))}</strong><span>Focused time</span></div><div class="metric"><strong>${totalTasks}</strong><span>Tasks completed</span></div><div class="metric"><strong>${totalDistraction}m</strong><span>Distraction time</span></div><div class="metric"><strong>${practiceAccuracy(logs)}%</strong><span>Practice accuracy</span></div></div></section><div class="grid two"><section class="card"><h2>Hours by subject</h2><p class="small">${ui.analyticsRange} view · visible focused minutes only</p>${barChart(SUBJECTS.map((subject) => subject.replace("Physical Education","PE").replace("English Core","English").replace("Mathematics","Maths")),hours,"Hours studied by subject","h")}</section><section class="card"><h2>Tasks completed</h2><p class="small">Auto, manual and carried tasks marked done</p>${barChart(labels,tasks,"Tasks completed per day","")}</section><section class="card"><h2>Distraction minutes</h2><p class="small">Page Visibility exits plus manual logs</p>${barChart(labels,distraction,"Distraction minutes per day","m")}</section><section class="card"><h2>Practice accuracy</h2><p class="small">Correct ÷ attempted; days without logs show 0</p>${barChart(labels,accuracy,"Practice accuracy per day","%",100)}</section></div>`;
  }
  function chapterOptions(selected, includeAll = true) {
    return `${includeAll ? `<option value="">All chapters</option>` : ""}${SUBJECTS.map((subject) => `<optgroup label="${esc(subject)}">${subjectChapters(subject).map((chapter) => `<option value="${esc(chapter.id)}" ${selected === chapter.id ? "selected" : ""}>${esc(chapter.name)}</option>`).join("")}</optgroup>`).join("")}`;
  }
  function renderChapters() {
    const subject = ui.chapterSubject, chapters = subjectChapters(subject);
    return `<section class="card"><div class="inline-field"><div class="field"><label for="chapterSubject">Subject matrix</label><select id="chapterSubject" data-change="chapter-subject">${SUBJECTS.map((item) => `<option ${item === subject ? "selected" : ""}>${esc(item)}</option>`).join("")}</select></div></div><p class="small">Tick a stage only when the work is genuinely complete. ${state.settings.plannerMode === "weighted" ? "Weak chapters receive 1.5× planner frequency in the original weighted mode." : "Strict mode follows your custom priorities; weak flags are used only if you switch to weighted mode."} Onboarding statuses map sequentially; advanced revision stages remain independently editable here.</p><div class="table-wrap"><table class="matrix"><thead><tr><th>Chapter</th>${DATA.stages.map((stage) => `<th>${esc(stage.label)}</th>`).join("")}<th>Weak</th><th>Onboarding status</th></tr></thead><tbody>${chapters.map((chapter) => { const saved = state.chapters[chapter.id], actualStatus = statusFromChapter(chapter.id), selectStatus = ["Revised ×2","Mock-tested"].includes(actualStatus) ? "Revised" : actualStatus; return `<tr><td class="chapter-row-title"><strong>${esc(chapter.name)}</strong><small>Tier ${chapter.tier} · ${chapter.marks} marks · ${esc(actualStatus)}</small></td>${DATA.stages.map((stage) => `<td><input type="checkbox" data-change="stage" data-chapter="${esc(chapter.id)}" data-stage="${stage.id}" ${saved[stage.id] ? "checked" : ""} aria-label="${esc(stage.label)} for ${esc(chapter.name)}"></td>`).join("")}<td><input type="checkbox" data-change="weak-chapter" data-chapter="${esc(chapter.id)}" ${saved.weak ? "checked" : ""} aria-label="Weak chapter: ${esc(chapter.name)}"></td><td><select class="status-select" data-change="chapter-status" data-chapter="${esc(chapter.id)}" aria-label="Status for ${esc(chapter.name)}">${DATA.onboardingStatuses.map((status) => `<option ${status === selectStatus ? "selected" : ""}>${esc(status)}</option>`).join("")}</select></td></tr>`; }).join("")}</tbody></table></div></section><div class="section-head"><div><h2>NCERT Checklists & Examiner’s Watch</h2><p>Open a chapter to tick exercises and review marking risks.</p></div></div>${chapters.map((chapter) => { const saved = state.chapters[chapter.id]; return `<details class="card"><summary><span><strong>${esc(chapter.name)}</strong><br><small>${esc(chapter.ncert.reference)}</small></span></summary><div class="grid two"><div><h3>NCERT exercise checklist</h3><div class="check-list">${chapter.ncert.exercises.length ? chapter.ncert.exercises.map((exercise,index) => `<label class="check"><input type="checkbox" data-change="ncert-exercise" data-chapter="${esc(chapter.id)}" data-index="${index}" ${saved.ncertChecks[index] ? "checked" : ""}><span>${esc(exercise)}</span></label>`).join("") : `<p>No numbered exercises seeded; use the reference above.</p>`}</div></div><div class="watch"><h4>Examiner’s Watch</h4><ul>${chapter.watch.map((point) => `<li>${esc(point)}</li>`).join("")}</ul></div></div><div class="step-tip mt-2"><strong>Step-Marking Tip</strong>${esc(chapter.stepTip)}</div></details>`; }).join("")}`;
  }
  function renderPractice() {
    const subject = ui.practiceSubject, chapters = subjectChapters(subject), derivationChapter = getChapter(ui.derivationChapter) || DATA.chapters[0];
    return `<div class="grid two"><section class="card"><span class="eyebrow">Numericals / PYQ / Biology Question Counter</span><h2>Log attempted, correct and time.</h2><form data-form="log-practice"><div class="field"><label for="practiceChapter">Chapter</label><select id="practiceChapter" name="chapterId" required>${chapterOptions("",false)}</select></div><div class="form-grid three"><div class="field"><label for="attempted">Attempted</label><input id="attempted" name="attempted" type="number" min="1" max="1000" value="10" required></div><div class="field"><label for="correct">Correct</label><input id="correct" name="correct" type="number" min="0" max="1000" value="8" required></div><div class="field"><label for="practiceMinutes">Minutes</label><input id="practiceMinutes" name="minutes" type="number" min="0" max="1000" value="30" required></div></div><div class="form-grid two"><div class="field"><label for="practiceType">Practice type</label><select id="practiceType" name="practiceType"><option>Numerical</option><option>PYQ</option><option>NCERT</option></select></div><div class="field"><label for="practiceDate">Date</label><input id="practiceDate" name="date" type="date" value="${localDateKey()}" required></div></div><button class="button primary" type="submit">Log practice set</button></form></section><section class="card"><span class="eyebrow">Derivation, Mechanism & Labelled-Recall Tracker</span><h2>Can you write it from memory?</h2><div class="field"><label for="derivationChapter">Chapter</label><select id="derivationChapter" data-change="derivation-chapter">${chapterOptions(derivationChapter.id,false)}</select></div>${derivationChapter.keyItems.map((item,index) => { const record = state.chapters[derivationChapter.id].derivations[index] || {}; return `<div class="mastery-row"><strong>${esc(item.name)}</strong><br><small>${esc(item.type)} · Last tested: ${esc(record.last || "never")}</small><div class="button-row"><button class="button small ${record.can === true ? "secondary" : ""}" type="button" data-action="derivation-mark" data-chapter="${esc(derivationChapter.id)}" data-index="${index}" data-value="yes">Yes, from memory</button><button class="button small ${record.can === false ? "danger" : ""}" type="button" data-action="derivation-mark" data-chapter="${esc(derivationChapter.id)}" data-index="${index}" data-value="no">Not yet</button></div></div>`; }).join("")}</section></div><section class="card mt-2"><div class="inline-field"><div class="field"><label for="practiceSubject">Practice table subject</label><select id="practiceSubject" data-change="practice-subject">${SUBJECTS.map((item) => `<option ${item === subject ? "selected" : ""}>${esc(item)}</option>`).join("")}</select></div></div><div class="table-wrap"><table><thead><tr><th>Chapter</th><th>Attempted</th><th>Correct</th><th>Accuracy</th><th>Time</th></tr></thead><tbody>${chapters.map((chapter) => { const practice = state.chapters[chapter.id].practice, accuracy = practice.attempted ? Math.round(practice.correct / practice.attempted * 100) : 0; return `<tr><td>${esc(chapter.name)}</td><td>${practice.attempted}</td><td>${practice.correct}</td><td>${accuracy}%</td><td>${formatMinutes(practice.seconds/60)}</td></tr>`; }).join("")}</tbody></table></div><p class="small mt-2">A “Yes” recall test feeds today’s derivation target once per item per day. Practice logs also feed daily accuracy and the relevant numeric target.</p></section>`;
  }
  function formulaToolsHTML() {
    const formulas = state.formulas, index = clamp(ui.flashIndex,0,Math.max(0,formulas.length - 1)), card = formulas[index], editing = formulas.find((formula) => formula.id === ui.editFormulaId);
    return `<section class="card"><span class="eyebrow">Formula & Reaction Sheets</span><h2>Student-added flashcards. No algorithmic feed.</h2><div class="grid two"><form data-form="save-formula"><h3>${editing ? "Edit sheet card" : "Add a sheet card"}</h3><div class="form-grid two"><div class="field"><label for="formulaType">Type</label><select id="formulaType" name="type"><option ${editing?.type === "Formula" ? "selected" : ""}>Formula</option><option ${editing?.type === "Reaction" ? "selected" : ""}>Reaction</option><option ${editing?.type === "Format" ? "selected" : ""}>Format</option><option ${editing?.type === "Flowchart" ? "selected" : ""}>Flowchart</option></select></div><div class="field"><label for="formulaSubject">Subject</label><select id="formulaSubject" name="subject">${SUBJECTS.map((subject) => `<option ${editing?.subject === subject ? "selected" : ""}>${esc(subject)}</option>`).join("")}</select></div></div><div class="field"><label for="formulaChapter">Chapter (optional)</label><select id="formulaChapter" name="chapterId">${chapterOptions(editing?.chapterId || "")}</select></div><div class="field"><label for="formulaTitle">Front · question or title</label><input id="formulaTitle" name="title" required maxlength="180" value="${esc(editing?.title || "")}" placeholder="Example: Lens maker's formula"></div><div class="field"><label for="formulaContent">Back · answer, conditions and units</label><textarea id="formulaContent" name="content" required placeholder="Write the exact recall answer, including +C, reagents, limits or units where relevant.">${esc(editing?.content || "")}</textarea></div><div class="button-row"><button class="button primary" type="submit">${editing ? "Save changes" : "Add flashcard"}</button>${editing ? `<button class="button ghost" type="button" data-action="cancel-formula-edit">Cancel edit</button>` : ""}</div></form><div><h3>Flashcard mode</h3>${card ? `<div class="flashcard"><div><span class="badge primary">${esc(card.type)} · ${esc(card.subject)}</span><br><strong>${esc(card.title)}</strong>${ui.flashShow ? `<p>${esc(card.content)}</p>` : `<p class="muted">Recall first. Then reveal the answer.</p>`}</div></div><div class="button-row"><button class="button small" type="button" data-action="flash-prev">Previous</button><button class="button small primary" type="button" data-action="flash-show">${ui.flashShow ? "Hide answer" : "Show answer"}</button><button class="button small" type="button" data-action="flash-next">Next</button><button class="button small secondary" type="button" data-action="flash-know">Know it</button></div><p class="small mt-1">Card ${index + 1} of ${formulas.length} · ${card.known ? `Known; last reviewed ${esc(card.lastReviewed)}` : "Not yet marked known"}</p>` : `<div class="empty"><p>Add your first formula, reaction, format or flowchart card. It will appear here for closed-book recall.</p></div>`}</div></div>${formulas.length ? `<details><summary>Manage all ${formulas.length} sheet cards</summary>${formulas.map((formula) => `<div class="mastery-row"><strong>${esc(formula.title)}</strong> <span class="badge">${esc(formula.type)}</span><p class="small">${esc(formula.content)}</p><div class="button-row"><button class="button small" type="button" data-action="edit-formula" data-id="${esc(formula.id)}">Edit</button><button class="button small danger" type="button" data-action="delete-formula" data-id="${esc(formula.id)}">Delete</button></div></div>`).join("")}</details>` : ""}</section>`;
  }
  function englishToolsHTML() {
    const recent = state.englishWritings.slice().reverse().slice(0,5);
    return `<section class="card"><span class="eyebrow">English Core · Output Tracker</span><h2>Timed writing with a real word count.</h2><div class="grid three">${DATA.writingFormats.map((format) => { const logs = state.englishWritings.filter((log) => log.format === format.name), last = logs[logs.length - 1]; return `<div class="metric"><strong>${logs.length}</strong><span>${esc(format.name)} pieces · target ≤${format.words} words</span><small>${last ? `Last: ${last.words} words / ${last.minutes} min · ${last.withinLimit ? "within limit" : "over limit"}` : "Not practised yet"}</small></div>`; }).join("")}</div><form data-form="save-writing" class="mt-2"><div class="form-grid two"><div class="field"><label for="writingFormat">Format</label><select id="writingFormat" name="format" data-change="writing-format">${DATA.writingFormats.map((format) => `<option value="${esc(format.name)}">${esc(format.name)} · ≤${format.words} words</option>`).join("")}</select></div><div class="field"><label for="writingMinutes">Timed minutes</label><input id="writingMinutes" name="minutes" type="number" min="1" max="180" value="15" required></div></div><div class="field"><label for="wordInput">Writing practice / word counter</label><textarea id="wordInput" name="text" required placeholder="Write the complete timed answer here. The counter updates as you type"></textarea><div><span id="wordCount" class="word-counter">0 words</span> <span id="wordLimitHint" class="small"> · Notice limit: 50</span></div></div><button class="button primary" type="submit">Save timed writing & increment target</button></form>${recent.length ? `<details><summary>Recent writing records</summary>${recent.map((log) => `<div class="mastery-row"><strong>${esc(log.format)}</strong> · ${esc(shortDate(log.date))}<br><small>${log.words} words · ${log.minutes} min · <span class="${log.withinLimit ? "muted" : ""}">${log.withinLimit ? "Within limit" : "Over limit"}</span></small><details><summary>View saved draft</summary><p class="small" style="white-space:pre-wrap">${esc(log.text)}</p></details></div>`).join("")}</details>` : ""}</section><section class="card mt-2"><span class="eyebrow">Literature Long-Answer Tracker</span><h2>Character sketch · theme · value points</h2><p class="small">Lesson lists follow the supplied seed. Verify them against your school’s currently prescribed Flamingo/Vistas edition.</p>${[...new Set(DATA.literature.map((item) => item.book))].map((book) => `<details class="card flat"><summary>${esc(book)}</summary><div class="table-wrap"><table><thead><tr><th>Lesson / poem</th><th>Character</th><th>Theme</th><th>Value points</th></tr></thead><tbody>${DATA.literature.filter((item) => item.book === book).map((item) => { const key = `${item.book}|${item.title}`, saved = state.literature[key] || {}; return `<tr><td>${esc(item.title)}</td>${[["character","Character"],["theme","Theme"],["values","Values"]].map(([field]) => `<td><input type="checkbox" data-change="literature" data-book="${esc(item.book)}" data-title="${esc(item.title)}" data-field="${field}" ${saved[field] ? "checked" : ""} aria-label="${esc(field)} for ${esc(item.title)}"></td>`).join("")}</tr>`; }).join("")}</tbody></table></div></details>`).join("")}</section>`;
  }
  function fixtureResultHTML() {
    const result = ui.fixture;
    if (!result) return `<p class="small mt-2">Enter at least two teams. Knock-out uses the next power of two; league shows single round-robin totals.</p>`;
    return `<div class="fixture-result"><div class="metric"><strong>${result.byes}</strong><span>${result.format === "knockout" ? "Total byes" : "Byes per round"}</span></div><div class="metric"><strong>${result.matches}</strong><span>Total matches</span></div><div class="metric"><strong>${result.rounds}</strong><span>Rounds</span></div></div><p class="small mt-2">${esc(result.explanation)}</p>`;
  }
  function peToolsHTML() {
    return `<section class="card"><span class="eyebrow">Physical Education · Flowcharts</span><h2>Turn every unit into retrievable structure.</h2>${subjectChapters("Physical Education").map((chapter) => { const saved = state.peFlowcharts[chapter.id] || {}, done = chapter.subtopics.filter((_,index) => saved[index]).length; return `<details class="card flat"><summary><strong>${esc(chapter.name)}</strong> · ${done}/${chapter.subtopics.length} flowcharts</summary><div class="check-list">${chapter.subtopics.map((topic,index) => `<label class="check"><input type="checkbox" data-change="pe-flowchart" data-chapter="${esc(chapter.id)}" data-index="${index}" ${saved[index] ? "checked" : ""}><span>${esc(topic)}</span></label>`).join("")}</div></details>`; }).join("")}</section><div class="grid two mt-2"><section class="card"><span class="eyebrow">Fixture Calculator</span><h2>Knock-out & League</h2><form data-form="fixture"><div class="form-grid two"><div class="field"><label for="teams">Number of teams</label><input id="teams" name="teams" type="number" min="2" max="1024" value="11" required></div><div class="field"><label for="fixtureType">Fixture</label><select id="fixtureType" name="format"><option value="knockout">Knock-out</option><option value="league">Single league</option></select></div></div><button class="button primary" type="submit">Calculate fixture</button></form>${fixtureResultHTML()}</section><section class="card"><span class="eyebrow">Quick Reference</span><h2>Levers · Newton · Projectile</h2><div class="quick-ref"><div><strong>Newton’s laws</strong><ul>${DATA.peQuickReference.newton.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></div><div><strong>Classes of levers</strong><ul>${DATA.peQuickReference.levers.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></div><div><strong>Projectile</strong><ul>${DATA.peQuickReference.projectile.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></div></div></section></div>`;
  }
  function renderTools() { return `${formulaToolsHTML()}<div class="mt-2">${englishToolsHTML()}</div><div class="mt-2">${peToolsHTML()}</div>`; }
  function mockSections(subject) { return MOCK_SECTIONS[subject] || MOCK_SECTIONS.Physics; }
  function renderMocks() {
    const timer = state.mockTimer, subject = timer?.subject || ui.mockSubject, sections = mockSections(subject);
    const mocks = trackMocks().slice().sort((a,b) => a.date.localeCompare(b.date));
    const trendLabels = mocks.map((mock) => shortDate(mock.date)), trendValues = mocks.map((mock) => Math.round(mock.total / mock.max * 100));
    return `<div class="grid two"><section class="card"><span class="eyebrow">Full-Paper Timer · 3 Hours</span><h2>Exam conditions. Honest marking.</h2>${timer ? `<div class="timer-box"><span class="timer-phase">${esc(timer.subject)} · ${timer.running ? "Mock in progress" : timer.completed ? "Time complete" : "Ended early"}</span><output class="timer-display" data-mock-timer>${formatDuration(timer.remaining)}</output><p class="timer-note">Started ${esc(new Date(timer.startedAt).toLocaleString("en-IN"))}</p>${timer.running ? `<button class="button danger" type="button" data-action="end-mock">End timer & enter marks</button>` : ""}</div>` : `<div class="field"><label for="mockSubject">Subject</label><select id="mockSubject" data-change="mock-subject">${SUBJECTS.map((item) => `<option ${item === ui.mockSubject ? "selected" : ""}>${esc(item)}</option>`).join("")}</select></div><button class="button primary large" type="button" data-action="start-mock">Start 3-hour full-paper timer</button>`}<div class="table-wrap mt-2"><table><thead><tr><th>Planning section</th><th>Max</th><th>Suggested time</th></tr></thead><tbody>${sections.map((section) => `<tr><td>${esc(section[0])}</td><td>${section[1]}</td><td>${section[2]} min</td></tr>`).join("")}</tbody></table></div><p class="small mt-2">These are editable planning defaults, not a claim about the latest official section pattern. Follow the actual paper and its instructions.</p>${timer && !timer.running ? `<form data-form="save-mock" class="mt-2"><h3>Enter checked marks</h3><div class="form-grid two">${sections.map((section,index) => `<div class="field"><label for="mockSection${index}">${esc(section[0])} · out of ${section[1]}</label><input id="mockSection${index}" name="section_${index}" type="number" min="0" max="${section[1]}" step="0.5" value="0" required></div>`).join("")}</div><div class="field"><label for="sillyLost">Marks lost to silly mistakes</label><input id="sillyLost" name="silly" type="number" min="0" max="${DATA.subjects[subject].maxMarks}" step="0.5" value="0" required></div><button class="button primary" type="submit">Save mock & marks trend</button></form>` : ""}</section><section class="card"><span class="eyebrow">Marks Trend & Silly-Marks Counter</span><h2>${mocks.length ? `${mocks.length} mock(s) recorded` : "No mocks recorded yet"}</h2>${lineChart(trendLabels,trendValues,"Mock marks percentage trend","%",100)}<div class="metric-list"><div class="metric"><strong>${sum(mocks.map((mock) => mock.silly))}</strong><span>Total silly marks lost</span></div><div class="metric"><strong>${mocks.length ? Math.round(sum(mocks.map((mock) => mock.total / mock.max * 100)) / mocks.length) : 0}%</strong><span>Average mock score</span></div></div>${mocks.length ? `<div class="table-wrap mt-2"><table><thead><tr><th>Date</th><th>Subject</th><th>Score</th><th>Silly</th></tr></thead><tbody>${mocks.slice().reverse().map((mock) => `<tr><td>${esc(shortDate(mock.date))}</td><td>${esc(mock.subject)}</td><td>${mock.total}/${mock.max}</td><td>${mock.silly}</td></tr>`).join("")}</tbody></table></div>` : ""}</section></div><section class="card mt-2"><span class="eyebrow">Official Sources · Editable Link-Out List</span><h2>Use primary documents for final verification.</h2><p class="small">Seeded URLs are official NCERT/CBSE portals verified during the build. The previous-year field is intentionally editable rather than guessed. External links need internet; everything else works offline.</p>${state.links.map((link,index) => { const url = safeUrl(link.url); return `<div class="mastery-row"><div class="field"><label for="link-${index}">${esc(link.label)} ${link.verified ? `<span class="badge success">Official seed</span>` : `<span class="badge">Editable</span>`}</label><input id="link-${index}" type="url" data-change="link-url" data-index="${index}" value="${esc(link.url)}" placeholder="https://official-source.example/..."></div>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open official source ↗</a>` : `<small>Add a verified https:// URL to enable the link.</small>`}</div>`; }).join("")}</section>`;
  }

  function topRanks(items, keyFunction, limit = 3) {
    const counts = {};
    items.forEach((item) => { const key = keyFunction(item); counts[key] = (counts[key] || 0) + 1; });
    return Object.entries(counts).sort((a,b) => b[1] - a[1]).slice(0,limit);
  }
  function renderMistakes() {
    const key = localDateKey(), subject = ui.mistakeSubject || "Physics";
    const due = trackMistakes().filter((mistake) => mistakeResurfaces(mistake,key).length > 0);
    const visible = ui.mistakeFilter === "due" ? due : trackMistakes().slice().reverse();
    const types = topRanks(trackMistakes(),(mistake) => mistake.type), weak = topRanks(trackMistakes(),(mistake) => getChapter(mistake.chapterId)?.name || "Unknown chapter");
    return `<div class="section-head"><div><span class="eyebrow">Error Notebook</span><h1>Convert errors into rules.</h1><p>Day 1, 3, 7, 14 and 30 reviews resurface here and in the 19:35 Brain Dump.</p></div><span class="badge ${due.length ? "danger" : "success"}">${due.length} due review item(s)</span></div><div class="grid two"><section class="card"><h2>Add a mistake</h2><form data-form="add-mistake"><div class="form-grid two"><div class="field"><label for="mistakeSubject">Subject</label><select id="mistakeSubject" data-change="mistake-subject">${SUBJECTS.map((item) => `<option ${item === subject ? "selected" : ""}>${esc(item)}</option>`).join("")}</select></div><div class="field"><label for="mistakeChapter">Chapter</label><select id="mistakeChapter" name="chapterId" required>${subjectChapters(subject).map((chapter) => `<option value="${esc(chapter.id)}">${esc(chapter.name)}</option>`).join("")}</select></div></div><div class="field"><label for="mistakeQuestion">Question / problem</label><textarea id="mistakeQuestion" name="question" required placeholder="Write the exact question, PYQ year or numerical"></textarea></div><div class="field"><label for="wrongApproach">My wrong approach</label><textarea id="wrongApproach" name="wrong" required placeholder="Show the exact wrong step, not just ‘I got it wrong’"></textarea></div><div class="field"><label for="correctApproach">Correct approach + prevention rule</label><textarea id="correctApproach" name="correct" required placeholder="Write the correct method and the rule you will follow tomorrow"></textarea></div><div class="form-grid two"><div class="field"><label for="mistakeType">Mistake type</label><select id="mistakeType" name="type">${["Concept","Calculation","Formula","Unit","Silly","Presentation","Time"].map((type) => `<option>${type}</option>`).join("")}</select></div><div class="field"><label for="mistakePriority">Priority</label><select id="mistakePriority" name="priority"><option>High</option><option>Normal</option><option>Low</option></select></div></div><button class="button primary" type="submit">Save to Error Notebook</button></form></section><section class="card"><span class="eyebrow">Mistake Analytics</span><h2>Top three patterns</h2><h3>By type</h3><ol class="rank-list">${types.length ? types.map(([name,count]) => `<li><strong>${esc(name)}</strong> · ${count} logged</li>`).join("") : "<li>No entries yet</li>"}</ol><h3>By weak chapter</h3><ol class="rank-list">${weak.length ? weak.map(([name,count]) => `<li><strong>${esc(name)}</strong> · ${count} logged</li>`).join("") : "<li>No entries yet</li>"}</ol><p class="small">The weekly review uses these patterns to choose repair work; marks are never estimated from mistake count alone.</p></section></div><div class="section-head"><div><h2>Review Queue</h2><p>Mark a review only after re-solving without looking at the old answer.</p></div><div class="tabs" style="margin:0"><button type="button" class="tab ${ui.mistakeFilter === "all" ? "active" : ""}" data-action="mistake-filter" data-filter="all">All</button><button type="button" class="tab ${ui.mistakeFilter === "due" ? "active" : ""}" data-action="mistake-filter" data-filter="due">Due</button></div></div><div class="grid two">${visible.length ? visible.map((mistake) => { const chapter = getChapter(mistake.chapterId), reviews = mistakeResurfaces(mistake,key); return `<article class="card mistake-card"><div class="card-head"><div><span class="eyebrow">${esc(mistake.subject)} · ${esc(chapter?.name || "Chapter")}</span><h3>${esc(mistake.question)}</h3></div><span class="badge ${mistake.priority === "High" ? "danger" : ""}">${esc(mistake.priority)}</span></div><div class="mistake-grid"><div><strong>My wrong approach</strong><p>${esc(mistake.wrong)}</p></div><div><strong>Correct approach / rule</strong><p>${esc(mistake.correct)}</p></div></div><div class="badge-list mt-2"><span class="badge danger">${esc(mistake.type)}</span><span class="badge">Logged ${esc(shortDate(mistake.date))}</span>${reviews.length ? `<span class="badge warning">${reviews.length} due now</span>` : ""}</div><div class="review-row">${INTERVALS.map((days) => { const reviewKey = `d${days}`, dueDate = addDays(mistake.date,days), reviewed = mistake.reviews?.[reviewKey], available = dayDiff(key,dueDate) >= 0; return `<button class="button small ${reviewed ? "secondary" : ""}" type="button" data-action="review-mistake" data-id="${esc(mistake.id)}" data-key="${reviewKey}" ${reviewed || !available ? "disabled" : ""}>Day ${days} · ${reviewed ? `✓ ${esc(shortDate(reviewed))}` : available ? "Review" : esc(shortDate(dueDate))}</button>`; }).join("")}</div></article>`; }).join("") : `<div class="empty span-2"><h2>${ui.mistakeFilter === "due" ? "No reviews due" : "No mistakes logged yet"}</h2><p>${ui.mistakeFilter === "due" ? "Use the free time for closed-book recall, not a feed." : "Log the exact wrong step after your next practice set."}</p></div>`}</div>`;
  }

  function badgesData() {
    const zeroDay = Object.values(state.daily).some((daily) => (daily.tasks || []).some((task) => task.done) && (daily.distractions || []).length === 0 && Object.values(daily.sessions || {}).some((session) => session.done));
    const tier1Complete = activeChapters().filter((chapter) => chapter.tier === 1 && scienceSubjects().includes(chapter.subject)).every((chapter) => coreDone(chapter.id));
    return [
      {name:"7-Day Streak",icon:"🔥",earned:longestStreak() >= 7,progress:`Best ${longestStreak()} days`},
      {name:"100 PYQs",icon:"🎯",earned:Number(state.profile.pyqs) >= 100,progress:`${Number(state.profile.pyqs) || 0}/100 logged`},
      {name:"Zero Distraction Day",icon:"🛡️",earned:zeroDay,progress:zeroDay ? "Earned" : "Complete a day with 0 exits"},
      {name:"Tier 1 Complete",icon:"🏁",earned:tier1Complete,progress:`${scienceSubjects().join(" + ")} theory + NCERT + PYQs`}
    ];
  }
  function dailySummaryText(key = localDateKey()) {
    const stats = taskStats(key), focus = focusedMinutes(key), distraction = distractionStats(key), daily = ensureDaily(key,false);
    const mastered = activeChapters().filter((chapter) => fullyMastered(chapter.id)).length;
    const oldest = daily.tasks.filter((task) => !task.done && task.backlog).slice(0,3).map((task) => `• ${task.text}`).join("\n");
    return `BoardTopper OS — Daily Accountability\n${state.profile.name || "Student"} · ${key}\nFocused: ${formatMinutes(focus)}\nTasks: ${stats.done}/${stats.total} (${stats.percent}%)\nDistractions: ${distraction.count} (${distraction.minutes} min)\nChapters fully mastered: ${mastered}/${activeChapters().length}\nDay Score: ${daily.closed && daily.audit ? `${daily.audit.score}/100` : "Night Audit pending"}\n${oldest ? `Oldest backlog:\n${oldest}` : "Backlog: clear"}\nNext rule: Never miss twice. Protect sleep and show every step.`;
  }
  function renderProfile() {
    const level = Math.floor(Number(state.profile.xp || 0) / 500) + 1, xp = Number(state.profile.xp || 0), levelXp = xp % 500;
    const mastered = activeChapters().filter((chapter) => fullyMastered(chapter.id)).length;
    const daySubject = getSchedule(localDateKey()).find((slot) => slot.kind === "study" && slot.subject !== "Revision")?.subject || "Revision";
    const quote = DATA.quotes.find((item) => item.subject === daySubject) || DATA.quotes[DATA.quotes.length - 1];
    const badges = badgesData();
    return `<div class="section-head"><div><span class="eyebrow">Private Profile · Local Only</span><h1>${esc(state.profile.name || "Topper")}</h1><p>${esc(daysLeftLabel())} · Exam date ${esc(shortDate(state.profile.examDate))} · Data never leaves this browser unless you explicitly share it.</p></div><button class="button" type="button" data-action="nav" data-route="settings">Settings</button></div><section class="card accent mt-2"><h2>Your science elective</h2><p>Current track: <strong>${esc(state.profile.scienceTrack)}</strong>. Both tracks’ progress stays in this browser and in JSON backups.</p>${trackControlHTML("profileTrack")}</section><div class="grid two"><section class="card accent"><span class="eyebrow">Level ${level} · ${xp} XP</span><h2>Consistency is the cheat code.</h2><div class="mastery-label"><span>Level ${level} → ${level + 1}</span><span>${levelXp}/500 XP</span></div><div class="bar xp-track"><span style="width:${levelXp/5}%"></span></div><div class="metric-list"><div class="metric"><strong>${currentStreak()}</strong><span>Current streak</span></div><div class="metric"><strong>${mastered}/${activeChapters().length}</strong><span>Fully mastered</span></div><div class="metric"><strong>${formatMinutes(sum(state.sessions.map((session) => session.minutes)))}</strong><span>Total focused</span></div><div class="metric"><strong>${Number(state.profile.pyqs) || 0}</strong><span>PYQs logged</span></div></div></section><section class="card"><span class="eyebrow">Topper Quote · ${esc(daySubject)}</span><h2>“${esc(quote.quote)}”</h2><div class="step-tip"><strong>Topper Rule of the Day</strong>${esc(quote.rule)}</div><p class="small mt-2">Gamification stays on this page and never interrupts a study timer.</p></section></div><section class="card mt-2"><span class="eyebrow">Badges</span><div class="badge-grid mt-2">${badges.map((badge) => `<div class="achievement ${badge.earned ? "earned" : ""}"><span class="medal" aria-hidden="true">${badge.icon}</span><strong>${esc(badge.name)}</strong><small>${esc(badge.progress)}</small></div>`).join("")}</div></section><section class="card mt-2"><span class="eyebrow">Share & Accountability</span><h2>You choose exactly what leaves the browser.</h2><p>Create a read-only progress card, a compressed URL snapshot, or plain text to send manually after study hours. Snapshots contain stats and your display name, not your mistake answers or backups.</p><div class="button-row"><button class="button primary" type="button" data-action="share-image">Download progress image</button><button class="button secondary" type="button" data-action="share-url">Create read-only URL</button><button class="button" type="button" data-action="copy-summary">Copy WhatsApp / Telegram summary</button><button class="button ghost" type="button" data-action="share-app">Share app</button></div>${ui.shareUrl ? `<div class="field mt-2"><label for="shareUrl">Read-only snapshot URL</label><input id="shareUrl" readonly value="${esc(ui.shareUrl)}"><button class="button small mt-1" type="button" data-action="copy-share-url">Copy snapshot URL</button></div>` : ""}<p class="small mt-2">The app itself is shareable by its deployed URL and installable as a PWA. No social feed, comments, public leaderboard or automatic posting exists.</p></section><div class="grid two mt-2"><section class="card"><span class="eyebrow">Backup</span><h2>Your data is yours.</h2><p>Export regularly. JSON includes chapters, tasks, timers, mistakes, writing drafts, mocks and settings.</p><div class="button-row"><button class="button primary" type="button" data-action="export-json">Export JSON backup</button><button class="button" type="button" data-action="import-json">Import JSON backup</button><button class="button ghost" type="button" data-action="export-ics">Export calendar</button></div></section><section class="card"><span class="eyebrow">Install</span><h2>Keep it on the home screen.</h2><p>Android/desktop: use the Install button when offered or the browser’s “Install app” menu. iPhone/iPad: Safari → Share → Add to Home Screen.</p><button class="button secondary" type="button" data-action="install">Install / show instructions</button><p class="small mt-2">Offline works after the first successful load. Clearing site data removes local progress unless you exported JSON.</p></section></div><details class="card mt-2"><summary>Optional Firebase free-tier sync add-on (not required)</summary><p>This offline build deliberately has no Firebase dependency. If you later want multi-device sync, a developer can add it without changing the core planner:</p><ol class="rank-list"><li>Create a Firebase project on the free Spark plan and register a web app; copy its config into a separate local config file.</li><li>Enable Authentication and Firestore. Use per-user authentication for sync; do not put private student data in a publicly readable database.</li><li>Write owner-only Firestore rules using the authenticated user ID, then test denied access from another account.</li><li>Add an adapter that exports the same JSON schema used here, merges by record ID and updatedAt, and keeps localStorage as the offline cache.</li><li>Deploy the static site with environment-specific config and test offline/online conflict handling. Sync is an upgrade, not a requirement for this app.</li></ol><p class="small"><strong>Honest status:</strong> Firebase is not wired into this build; the steps above are an implementation guide, not a claim that sync is already active.</p></details><section class="card danger mt-2"><span class="eyebrow">Danger Zone</span><h2>Reset this device</h2>${ui.confirmReset ? `<p><strong>This permanently removes local progress on this browser.</strong> Export JSON first if you may need it later.</p><div class="button-row"><button class="button danger" type="button" data-action="reset-confirm">Yes, reset everything</button><button class="button ghost" type="button" data-action="reset-cancel">Cancel</button></div>` : `<p>Reset onboarding, chapter status, tasks, mistakes, mocks and settings. This cannot be undone without a backup.</p><button class="button danger" type="button" data-action="reset-request">Reset all local data</button>`}</section>`;
  }

  function priorityEditorHTML() {
    const subject = SUBJECTS.includes(ui.prioritySubject) ? ui.prioritySubject : "Physics";
    const chapters = subjectChapters(subject).slice().sort((a,b) => metaForChapter(a.id).priority - metaForChapter(b.id).priority || a.name.localeCompare(b.name));
    return `<section class="card mt-2" id="priority-editor"><div class="card-head"><div><span class="eyebrow">Chapter Control · ${esc(subject)}</span><h2>Strict order & prerequisites</h2><p>Lower numbers run first. Unlisted chapters default after your named list. Required prerequisites must reach the selected unlock stage first; recommended items only show guidance.</p></div><select data-change="priority-subject" aria-label="Subject to edit">${SUBJECTS.map((item) => `<option value="${esc(item)}" ${item === subject ? "selected" : ""}>${esc(item)}</option>`).join("")}</select></div><form data-form="save-chapter-meta"><input type="hidden" name="subject" value="${esc(subject)}"><div class="table-wrap"><table><thead><tr><th>Order</th><th>Chapter</th><th>Required prerequisites</th><th>Recommended preparation</th></tr></thead><tbody>${chapters.map((chapter) => { const meta = metaForChapter(chapter.id), options = subjectChapters(subject).filter((item) => item.id !== chapter.id); const extraIds = [...new Set([...(meta.prerequisites || []),...(meta.recommended || [])])].filter((id) => getChapter(id) && getChapter(id).subject !== subject && id !== chapter.id); const allOptions = [...options,...extraIds.map(getChapter).filter(Boolean)]; return `<tr><td><input class="priority-number" type="number" name="priority-${esc(chapter.id)}" min="1" max="999" step="1" value="${metaForChapter(chapter.id).priority}" aria-label="Priority for ${esc(chapter.name)}" required></td><td><strong>${esc(chapter.name)}</strong><br><small>${esc(chapter.id)} · ${chapter.marks} planning marks</small><br><button class="link-button" type="button" data-action="inspect-priority" data-chapter="${esc(chapter.id)}">Check prerequisite status</button>${ui.openPriorityChapter === chapter.id ? `<div class="notice mt-2">Current blockers: ${prerequisiteBlockers(chapter).map((item) => esc(item.name)).join(", ") || "none"}. ${dependencyWarning(chapter.id)}</div>` : ""}</td><td><details><summary>${(meta.prerequisites || []).length} required</summary><div class="check-list">${allOptions.map((item) => `<label class="check"><input type="checkbox" name="required-${esc(chapter.id)}" value="${esc(item.id)}" ${(meta.prerequisites || []).includes(item.id) ? "checked" : ""}><span>${esc(item.name)}<br><small>${esc(item.subject)}</small></span></label>`).join("")}</div></details></td><td><details><summary>${(meta.recommended || []).length} recommended</summary><div class="check-list">${allOptions.map((item) => `<label class="check"><input type="checkbox" name="recommended-${esc(chapter.id)}" value="${esc(item.id)}" ${(meta.recommended || []).includes(item.id) && !(meta.prerequisites || []).includes(item.id) ? "checked" : ""}><span>${esc(item.name)}<br><small>${esc(item.subject)}</small></span></label>`).join("")}</div></details></td></tr>`; }).join("")}</tbody></table></div><p class="small mt-2">To override a seeded rule, save it here. If a box is ticked in both columns, Required wins. Cycles, self-dependencies and unknown chapter IDs are rejected; your previous saved settings remain intact.</p><div class="button-row"><button class="button primary" type="submit">Save ${esc(subject)} order & rules</button><button class="button secondary" type="button" data-action="rebuild-plan">Apply to Today</button></div></form></section>`;
  }
  function dependencyWarning(id) {
    const blockers = prerequisiteBlockers(getChapter(id));
    return blockers.length ? ` Waiting on ${blockers.length} required chapter${blockers.length === 1 ? "" : "s"}.` : " Required prerequisites are met.";
  }
  function trackControlHTML(id) {
    const track = state.profile.scienceTrack;
    return `<div class="field"><label for="${id}">Science elective · Mathematics or Biology</label><select id="${id}" data-change="science-track"><option value="Mathematics" ${track === "Mathematics" ? "selected" : ""}>Mathematics · 80-mark editable allocation</option><option value="Biology" ${track === "Biology" ? "selected" : ""}>Biology · Units VI–X · 70 theory marks</option></select><small>One elective is planned at a time. Both tracks’ chapter progress remains in JSON backups. Switch only when no timer is running or awaiting closure; today’s unfinished generated tasks and re-exam elective are updated. Breaks, sleep and completed/custom tasks are preserved.</small></div>`;
  }
  function renderSettings() {
    const scheduleType = ui.scheduleDayType, schedule = state.settings.schedules[scheduleType], reExam = state.profile.reExam;
    return `<div class="section-head"><div><span class="eyebrow">Settings</span><h1>Edit the system. Keep the discipline.</h1><p>Schedule changes apply only when you save them here; the auto-planner never alters times.</p></div><button class="button ghost" type="button" data-action="nav" data-route="profile">Back to Profile</button></div><section class="card accent"><span class="eyebrow">Exams, Recovery & Planning Behaviour</span><h2>Two countdowns. One editable recovery plan.</h2><p>Defaults announced for this plan: re-exams <strong>15 January 2027</strong>, final boards <strong>17 February 2027</strong>. Change either date here or in Profile. These are planning dates, not a verified CBSE date-sheet announcement.</p></section><section class="card accent mt-2"><h2>Mathematics / Biology track</h2><p>Current track: <strong>${esc(state.profile.scienceTrack)}</strong>. Mathematics uses the existing 80-mark editable chapter allocation. Biology follows the verified CBSE 2025–26 Units VI–X structure: 16 + 20 + 12 + 12 + 10 = 70 theory marks; practicals are separate. CBSE publishes unit-level marks, so Biology’s chapter numbers below are editable study allocations, not official chapter-wise marks.</p>${trackControlHTML("settingsTrack")}</section><section class="card mt-2"><form data-form="save-recovery"><div class="form-grid two"><div class="field"><label for="recoveryStart">Planning start date</label><input id="recoveryStart" name="startDate" type="date" required value="${esc(state.profile.startDate)}"></div><div class="field"><label for="recoveryFinal">Final board exam start date</label><input id="recoveryFinal" name="examDate" type="date" required value="${esc(state.profile.examDate)}"></div><div class="field"><label for="reExamDate">January re-exam date</label><input id="reExamDate" name="reExamDate" type="date" required value="${esc(reExam.date)}"></div><div class="field"><label for="reExamLabel">Re-exam label</label><input id="reExamLabel" name="reExamLabel" maxlength="100" required value="${esc(reExam.label)}"></div><div class="field"><label for="plannerMode">Planning algorithm</label><select id="plannerMode" name="plannerMode"><option value="priority" ${state.settings.plannerMode === "priority" ? "selected" : ""}>Strict custom priority + required prerequisites</option><option value="weighted" ${state.settings.plannerMode === "weighted" ? "selected" : ""}>Original tier / weighted planner · weak chapters 1.5×</option></select></div><div class="field"><label for="prerequisiteStage">Required prerequisite unlock stage</label><select id="prerequisiteStage" name="prerequisiteStage"><option value="theory" ${state.settings.prerequisiteStage === "theory" ? "selected" : ""}>Theory complete</option><option value="ncert" ${state.settings.prerequisiteStage === "ncert" ? "selected" : ""}>Theory + NCERT complete</option><option value="pyqs" ${state.settings.prerequisiteStage === "pyqs" ? "selected" : ""}>Theory + NCERT + PYQs complete</option></select></div></div><fieldset class="mt-2"><legend>Re-exam subjects · Physics, Chemistry & selected elective</legend><div class="check-list">${SUBJECTS.map((subject) => `<label class="check"><input type="checkbox" name="reExamSubject" value="${esc(subject)}" ${(reExam.subjects || []).includes(subject) ? "checked" : ""}><span>${esc(subject)}</span></label>`).join("")}</div></fieldset><div class="switch-row"><label for="reExamEnabled">Enable January recovery mode<small>Adds its independent countdown and subject-priority behaviour.</small></label><input id="reExamEnabled" name="reExamEnabled" type="checkbox" ${reExam.enabled ? "checked" : ""}></div><div class="switch-row"><label for="pauseNonReExam">Pause new non-re-exam chapters until the re-exam date<small>Off lets every enabled subject continue. Existing progress is never deleted.</small></label><input id="pauseNonReExam" name="pauseNonReExam" type="checkbox" ${state.settings.pauseNonReExam ? "checked" : ""}></div><h3 class="mt-2">Subject order during recovery</h3><div class="form-grid three">${SUBJECTS.map((subject) => `<div class="field"><label for="subjectPriority-${esc(subject)}">${esc(subject)}</label><input id="subjectPriority-${esc(subject)}" name="subjectPriority-${esc(subject)}" type="number" min="1" max="999" required value="${state.settings.subjectPriority[subject] || 999}"></div>`).join("")}</div><p class="small">Strict mode uses these subject numbers for Revision slots and your per-chapter numbers below. Required prerequisites can move a dependency ahead of a higher-priority dependent chapter; cycles are rejected.</p><div class="button-row"><button class="button primary" type="submit">Save exams & planning behaviour</button><button class="button secondary" type="button" data-action="rebuild-plan">Apply to Today’s Unfinished Tasks</button></div></form></section>${priorityEditorHTML()}<div class="grid two"><section class="card"><h2>Profile & Day Boundaries</h2><form data-form="save-profile"><div class="field"><label for="settingsName">Name</label><input id="settingsName" name="name" required maxlength="80" value="${esc(state.profile.name)}"></div><div class="field"><label for="settingsExam">Board exam start date</label><input id="settingsExam" name="examDate" type="date" required value="${esc(state.profile.examDate)}"></div><div class="form-grid two"><div class="field"><label for="settingsWake">Wake time</label><input id="settingsWake" name="wake" type="time" required value="${esc(state.settings.wake)}"></div><div class="field"><label for="settingsSleep">Sleep time</label><input id="settingsSleep" name="sleep" type="time" required value="${esc(state.settings.sleep)}"></div></div><button class="button primary" type="submit">Save profile</button></form></section><section class="card"><h2>Appearance & Behaviour</h2><form data-form="save-preferences"><div class="form-grid two"><div class="field"><label for="settingsTheme">Theme</label><select id="settingsTheme" name="theme"><option value="dark" ${state.settings.theme === "dark" ? "selected" : ""}>Dark (default)</option><option value="light" ${state.settings.theme === "light" ? "selected" : ""}>Light</option></select></div><div class="field"><label for="settingsFont">Font size · 85–125%</label><input id="settingsFont" name="fontSize" type="number" min="85" max="125" step="5" value="${state.settings.fontSize}" required></div></div><div class="switch-row"><label for="settingPomodoro">50/10 Pomodoro in slots ≥60 min<small>Focus and break phases stay inside the original slot.</small></label><input id="settingPomodoro" name="pomodoro" type="checkbox" ${state.settings.pomodoro ? "checked" : ""}></div><div class="switch-row"><label for="settingSunday">Sunday lighter mock + review template<small>Editable below; weekday times remain independent.</small></label><input id="settingSunday" name="sundayLight" type="checkbox" ${state.settings.sundayLight ? "checked" : ""}></div><div class="switch-row"><label for="settingRestriction">Require restriction tick before START<small>Default ON for daily accountability.</small></label><input id="settingRestriction" name="focusCheckRequired" type="checkbox" ${state.settings.focusCheckRequired ? "checked" : ""}></div><div class="switch-row"><label for="settingEarlyAudit">Allow early Night Audit<small>Off by default; useful for testing before 20:00.</small></label><input id="settingEarlyAudit" name="allowEarlyAudit" type="checkbox" ${state.settings.allowEarlyAudit ? "checked" : ""}></div><div class="field mt-2"><label for="weeklyMockDay">Weekly mock day</label><select id="weeklyMockDay" name="weeklyMockDay">${["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].map((day,index) => `<option value="${index}" ${Number(state.settings.weeklyMockDay) === index ? "selected" : ""}>${day}</option>`).join("")}</select></div><button class="button primary" type="submit">Save preferences</button></form></section></div><section class="card mt-2"><h2>Daily Numeric Targets</h2><form data-form="save-targets" class="form-grid three">${[["physicsNumericals","Physics numericals"],["derivations","Derivations / labelled recall"],["mathsPYQs","Mathematics PYQs (saved)"],["biologyPYQs","Biology PYQs (saved)"],["writing","Timed English pieces"],["peFlowcharts","PE flowcharts"]].map(([key,label]) => `<div class="field"><label for="target-${key}">${label}</label><input id="target-${key}" name="${key}" type="number" min="1" max="500" value="${state.settings.targets[key]}" required></div>`).join("")}<div><button class="button primary" type="submit">Save targets</button></div></form></section><section class="card mt-2"><h2>Subjects & Planning Weight</h2><form data-form="save-subjects"><div class="table-wrap"><table><thead><tr><th>Subject</th><th>Active in planner</th><th>Weight · 0.2–3</th><th>Blueprint marks</th></tr></thead><tbody>${SUBJECTS.map((subject) => `<tr><td>${esc(subject)}</td><td><input type="checkbox" name="active-${esc(subject)}" ${state.settings.activeSubjects[subject] ? "checked" : ""} aria-label="Active ${esc(subject)}"></td><td><input type="number" name="weight-${esc(subject)}" min="0.2" max="3" step="0.1" value="${state.settings.subjectWeights[subject]}" aria-label="Weight for ${esc(subject)}"></td><td>${DATA.subjects[subject].maxMarks}</td></tr>`).join("")}</tbody></table></div><p class="small mt-2">Inactive subjects receive no new chapter or Revision assignments; their history and existing schedule cards remain until you edit the schedule below. Weak-chapter weighting remains exactly 1.5× within a subject.</p><button class="button primary mt-2" type="submit">Save subjects</button></form></section><section class="card mt-2"><div class="card-head"><div><h2>Schedule Editor</h2><p>Existing days’ generated tasks are not rewritten. New plan generation uses the saved template.</p></div><select id="scheduleDayType" data-change="schedule-day-type" aria-label="Schedule template"><option value="weekday" ${scheduleType === "weekday" ? "selected" : ""}>Weekday · Mon–Sat</option><option value="sunday" ${scheduleType === "sunday" ? "selected" : ""}>Sunday</option></select></div><form data-form="save-schedule"><input type="hidden" name="scheduleType" value="${scheduleType}">${schedule.map((slot,index) => `<fieldset class="card flat"><legend class="badge primary">${esc(slot.id)}</legend><div class="form-grid two"><div class="field"><label for="title-${index}">Title</label><input id="title-${index}" name="title-${index}" required value="${esc(slot.title)}"></div><div class="field"><label for="subject-${index}">Subject</label><select id="subject-${index}" name="subject-${index}"><option value="" ${!slot.subject ? "selected" : ""}>None / break</option>${[...SUBJECTS,"Revision","Mock"].map((subject) => `<option ${slot.subject === subject ? "selected" : ""}>${esc(subject)}</option>`).join("")}</select></div><div class="field"><label for="start-${index}">Start</label><input id="start-${index}" type="time" name="start-${index}" required value="${esc(slot.start)}"></div><div class="field"><label for="end-${index}">End</label><input id="end-${index}" type="time" name="end-${index}" required value="${esc(slot.end)}"></div><div class="field"><label for="kind-${index}">Type</label><select id="kind-${index}" name="kind-${index}">${["study","break","rest","mock"].map((kind) => `<option ${slot.kind === kind ? "selected" : ""}>${kind}</option>`).join("")}</select></div></div></fieldset>`).join("")}<button class="button primary" type="submit">Save ${scheduleType} schedule</button></form></section><section class="card mt-2"><h2>Notification Times & Strict Text</h2><form data-form="save-notifications"><div class="form-grid two">${Object.entries(state.settings.notificationTimes).map(([key,time]) => `<div class="field"><label for="notify-time-${key}">${esc(key)} time</label><input id="notify-time-${key}" name="time-${key}" type="time" value="${esc(time)}" required></div><div class="field"><label for="notify-text-${key}">${esc(key)} message</label><textarea id="notify-text-${key}" name="text-${key}" required>${esc(state.settings.notificationTemplates[key])}</textarea></div>`).join("")}</div><button class="button primary" type="submit">Save reminders</button><button class="button secondary" type="button" data-action="enable-notifications">Request notification permission</button><button class="button ghost" type="button" data-action="export-ics">Export .ics fallback</button></form></section><section class="card mt-2"><h2>Distraction Lockdown Checklist</h2><form data-form="save-lockdown"><div class="check-list">${[["android","Android Digital Wellbeing Focus Mode + App Timers configured"],["ios","iOS Focus + Screen Time App Limits/Downtime configured"],["desktop","Desktop OS Focus + browser blocker configured"],["phoneAway","Phone-away routine practised; restriction directive understood"]].map(([key,label]) => `<label class="check"><input type="checkbox" name="${key}" ${state.lockdown[key] ? "checked" : ""}><span>${esc(label)}</span></label>`).join("")}</div><button class="button primary mt-2" type="submit">Save lockdown checklist</button></form></section><section class="card mt-2"><h2>Backup & Reset</h2><div class="button-row"><button class="button primary" type="button" data-action="export-json">Export JSON</button><button class="button" type="button" data-action="import-json">Import JSON</button><button class="button danger" type="button" data-action="reset-request">Reset</button></div>${ui.confirmReset ? `<div class="notice danger mt-2">Reset requested. Confirm from Profile → Danger Zone, or <button class="link-button" type="button" data-action="reset-cancel">cancel here</button>.</div>` : ""}</section>`;
  }

  function renderOnboarding() {
    const pcm = activeChapters().filter((chapter) => scienceSubjects().includes(chapter.subject));
    return `<div class="onboarding"><section class="onboarding-hero"><span class="eyebrow">First Launch · Private Setup</span><h1>Build your BoardTopper OS.</h1><p>One student. Five subjects. One fixed routine. This takes a few minutes now and removes guesswork every day. All answers stay in localStorage on this device.</p><div class="badge-list"><span class="badge success">Offline-first</span><span class="badge success">No login</span><span class="badge success">No ads</span><span class="badge success">JSON backup</span></div></section><form data-form="onboarding"><section class="onboarding-section"><span class="eyebrow">01 · Elective, Identity & Exam</span><h2>Choose Mathematics or Biology.</h2>${trackControlHTML("onboardTrack")}<p class="small mt-2">Biology covers Units VI–X: Reproduction 16, Genetics and Evolution 20, Biology and Human Welfare 12, Biotechnology and its Applications 12, Ecology and Environment 10. These are CBSE 2025–26 unit marks for 70 theory marks; practical marks are separate.</p><h2 class="mt-2">When does the mission end?</h2><div class="form-grid two"><div class="field"><label for="onboardName">Your name</label><input id="onboardName" name="name" required maxlength="80" autocomplete="name" value="${esc(state.profile.name)}" placeholder="Student’s first name"></div><div class="field"><label for="onboardExam">Board exam start date</label><input id="onboardExam" name="examDate" type="date" required value="${esc(state.profile.examDate)}"><small>Editable later. The countdown stays visible in the header.</small></div><div class="field"><label for="onboardWake">Wake time</label><input id="onboardWake" name="wake" type="time" required value="${esc(state.settings.wake)}"></div><div class="field"><label for="onboardSleep">Sleep time</label><input id="onboardSleep" name="sleep" type="time" required value="${esc(state.settings.sleep)}"></div></div></section><section class="onboarding-section"><span class="eyebrow">02 · Chapter-Status Matrix</span><h2>Mark reality, not intention.</h2><p>For every Physics, Chemistry and ${esc(state.profile.scienceTrack)} chapter, choose one current status. “PYQs done” means Theory + NCERT + PYQs are complete. You can independently tick Revision 1, Revision 2 and Mock-tested later in Progress.</p><div class="table-wrap"><table class="matrix"><thead><tr><th>Chapter</th>${DATA.onboardingStatuses.map((status) => `<th>${esc(status)}</th>`).join("")}</tr></thead><tbody>${pcm.map((chapter) => { const current = statusFromChapter(chapter.id), selected = ["Revised ×2","Mock-tested"].includes(current) ? "Revised" : current; return `<tr><td class="chapter-row-title"><strong>${esc(chapter.name)}</strong><small>${esc(chapter.subject)} · Tier ${chapter.tier} · ${chapter.marks} marks</small></td>${DATA.onboardingStatuses.map((status) => `<td><input type="radio" name="status-${esc(chapter.id)}" value="${esc(status)}" ${selected === status ? "checked" : ""} aria-label="${esc(status)} for ${esc(chapter.name)}"></td>`).join("")}</tr>`; }).join("")}</tbody></table></div></section><section class="onboarding-section"><span class="eyebrow">03 · Weak Chapters</span><h2>Where do you lose marks repeatedly?</h2><p>Select any weak chapters across all five subjects. They receive exactly 1.5× selection frequency only in the original weighted mode. The default strict mode follows your editable chapter priorities and required prerequisites; you can change either in Settings.</p><div class="weak-grid">${activeChapters().map((chapter) => `<label class="check"><input type="checkbox" name="weak" value="${esc(chapter.id)}" ${state.chapters[chapter.id].weak ? "checked" : ""}><span><strong>${esc(chapter.name)}</strong><br><small>${esc(chapter.subject)} · Tier ${chapter.tier}</small></span></label>`).join("")}</div></section><section class="onboarding-section"><span class="eyebrow">04 · Fixed Daily Schedule</span><h2>Protection for sleep and breaks is part of the plan.</h2><div class="table-wrap"><table><thead><tr><th>Time</th><th>Default block</th></tr></thead><tbody>${state.settings.schedules.weekday.map((slot) => `<tr><td class="nowrap">${esc(slot.start)}–${esc(slot.end)}</td><td>${esc(slot.title)}</td></tr>`).join("")}</tbody></table></div><p class="small mt-2">These times are never auto-altered by the planner. Weekday and Sunday templates can be edited later only in Settings. Sunday defaults to a lighter mock + weekly-review template.</p></section><section class="onboarding-section"><span class="eyebrow">05 · Guided Distraction Lockdown</span><h2>Set up the OS barrier before Day 1.</h2><ol class="lockdown-list"><li><strong>Android:</strong> Settings → Digital Wellbeing → Focus mode; schedule every study slot and add App Timers.</li><li><strong>iOS:</strong> Settings → Focus + Screen Time → App Limits and Downtime; allow only essential apps.</li><li><strong>Desktop:</strong> turn on OS Focus and a local browser blocker; close messaging clients and log out of distracting accounts.</li><li><strong>Physical barrier:</strong> phone in another room before every START. A web app cannot block Instagram, WhatsApp, games or Netflix itself.</li></ol><div class="directive mt-2"><strong>NON-NEGOTIABLE DIRECTIVE</strong><p>Block Instagram, YouTube/Shorts, WhatsApp, Snapchat, games and Netflix during ALL slots. Allow only Calculator, the NCERT PDF app and BoardTopper OS.</p></div><div class="check-list mt-2">${[["android","I configured Android Focus Mode / App Timers (or will use another device)"],["ios","I configured iOS Focus + Screen Time (or will use another device)"],["desktop","I configured desktop Focus / browser blocking"],["phoneAway","I understand the phone-away rule and per-slot restriction tick"]].map(([key,label]) => `<label class="check"><input type="checkbox" name="lockdown-${key}" ${state.lockdown[key] ? "checked" : ""}><span>${esc(label)}</span></label>`).join("")}</div><p class="small mt-2">You can save before every item is perfect, then finish the guided checklist in Plan → Focus Lockdown. The app will not pretend that a checkbox blocks an app.</p></section><div class="onboarding-actions"><button class="button primary large" type="submit" style="width:100%">Lock in my BoardTopper OS →</button><p class="small" style="text-align:center;margin:.5rem 0 0">You can export a JSON backup immediately after setup.</p></div></form></div>`;
  }

  function auditQuestions(key) {
    const plans = getSchedule(key).filter((slot) => slot.kind === "study").map((slot) => ({slot,plan:buildSlotPlan(slot,key)})).filter((item) => item.plan.chapter);
    const practice = plans.find((item) => item.slot.mode === "practice" && scienceSubjects().includes(item.slot.subject)) || plans[0];
    const recall = plans.find((item) => item.plan.keyItem && item.slot.mode === "theory") || plans[0];
    const practiceChapter = practice?.plan.chapter, recallChapter = recall?.plan.chapter;
    const todayMistake = state.mistakes.find((mistake) => mistake.date === key);
    return [
      `Which numerical or problem in ${practiceChapter?.name || "today’s chapter"} took you the longest, and what was the exact step where you got stuck?`,
      `Without looking, write the final formula, reagent, condition or result for “${recall?.plan.keyItem?.name || "today’s key item"}” in ${recallChapter?.name || "today’s chapter"}. Include the unit, domain or condition where relevant.`,
      todayMistake ? `You logged “${todayMistake.question.slice(0,100)}” today. Which exact mistake does it represent, and what rule will prevent it tomorrow?` : `Which mistake did you log or notice today in ${practiceChapter?.name || "your study"}, and what specific rule will prevent it tomorrow?`
    ];
  }
  function calculateDayScore(key, answers) {
    const tasks = taskStats(key), focused = focusedMinutes(key), planned = plannedStudyMinutes(key), distractions = distractionStats(key);
    const counts = answers.map(wordCount), taskScore = tasks.percent / 100;
    const focusScore = planned ? clamp(focused / planned,0,1) : 0;
    const distractionScore = clamp(1 - distractions.count * 0.12 - distractions.seconds / 3600 * 0.5,0,1);
    const auditQuality = sum(counts.map((count) => clamp(count / 40,0,1))) / Math.max(1,counts.length);
    const score = Math.round(taskScore * 35 + focusScore * 30 + distractionScore * 20 + auditQuality * 15);
    return {score,taskScore:Math.round(taskScore*100),focusScore:Math.round(focusScore*100),distractionScore:Math.round(distractionScore*100),auditQuality:Math.round(auditQuality*100),wordCounts:counts,focused,planned,distractions};
  }
  function tomorrowPreviewHTML() {
    const next = addDays(localDateKey(),1);
    return `<div class="topic-box"><span class="eyebrow">Tomorrow · ${esc(shortDate(next))}</span><ul class="topic-list">${getSchedule(next).filter((slot) => slot.kind === "study").slice(0,5).map((slot) => { const plan = buildSlotPlan(slot,next); return `<li><strong>${esc(slot.start)} · ${esc(slot.subject)}</strong> — ${esc(plan.chapter?.name || slot.title)}: ${esc(plan.topics[0] || "Review")}</li>`; }).join("")}</ul></div>`;
  }
  function renderAudit() {
    const key = localDateKey(), daily = ensureDaily(key), questions = auditQuestions(key), draft = daily.auditDraft?.answers || ["","",""];
    if (daily.closed && daily.audit) {
      const audit = daily.audit, message = audit.score >= 85 ? "Strong execution. Keep the standard identical tomorrow; do not increase volume just because today went well." : audit.score >= 60 ? "Useful work, but the score exposes leakage. Repair the top mistake and protect the next first slot." : "The day exposed real gaps. Never miss twice: clear three priorities tomorrow, show every step, and keep sleep intact.";
      return `<section class="card success"><span class="eyebrow">Day Closed · ${esc(shortDate(key))}</span><h1>Night Audit complete.</h1><div class="closing-score">${audit.score}<span style="font-size:1.2rem">/100</span></div><p>${esc(message)}</p><div class="metric-list"><div class="metric"><strong>${audit.taskScore}%</strong><span>Tasks · 35% weight</span></div><div class="metric"><strong>${audit.focusScore}%</strong><span>Focused time · 30%</span></div><div class="metric"><strong>${audit.distractionScore}%</strong><span>Distraction control · 20%</span></div><div class="metric"><strong>${audit.auditQuality}%</strong><span>Audit quality · 15%</span></div></div><div class="button-row"><button class="button" type="button" data-action="toggle-audit-answers">${ui.showAuditAnswers ? "Hide" : "Review"} typed answers</button><button class="button secondary" type="button" data-action="copy-summary">Copy closure summary</button><button class="button ghost" type="button" data-action="nav" data-route="today">Back to Today</button></div>${ui.showAuditAnswers ? questions.map((question,index) => `<div class="audit-question mt-2"><h3>${esc(question)}</h3><p style="white-space:pre-wrap">${esc(daily.audit.answers[index])}</p><small>${audit.wordCounts[index]} words</small></div>`).join("") : ""}</section><section class="card mt-2"><h2>Tomorrow’s preview</h2>${tomorrowPreviewHTML()}<div class="notice warning mt-2">Hard rest now. No more “one last” PYQ. Sleep by ${esc(state.settings.sleep)}; tomorrow’s first slot starts at ${esc(getSchedule(addDays(key,1))[0]?.start || state.settings.wake)}.</div></section>`;
    }
    const canClose = nowMinutes() >= 1200 || state.settings.allowEarlyAudit;
    return `<div class="onboarding"><section class="onboarding-hero"><span class="eyebrow">Mandatory Night Audit · 20:00</span><h1>Prove the day happened.</h1><p>Answer all three pinpointed questions in your own words. Each answer needs at least 15 words; vague answers do not close the day.</p><div class="notice ${canClose ? "" : "warning"}">${canClose ? "Final submission is unlocked. Your Day Score will be saved locally." : "Preview mode: answers save as a draft. Final Day Score unlocks at 20:00 unless early audit is enabled in Settings."}</div></section><form data-form="audit-form">${questions.map((question,index) => `<section class="audit-question"><span class="eyebrow">Question ${index + 1}</span><h3>${esc(question)}</h3><div class="field"><label for="audit-${index}">Your typed answer · minimum 15 words</label><textarea id="audit-${index}" name="answer-${index}" data-audit-index="${index}" required minlength="15">${esc(draft[index] || "")}</textarea><div id="audit-hint-${index}" class="word-hint">${wordCount(draft[index] || "")} words · 15 minimum</div></div></section>`).join("")}<div class="onboarding-actions"><button class="button primary large" type="submit" style="width:100%">${canClose ? "Calculate Day Score & close day" : "Save audit draft"}</button></div></form></div>`;
  }

  function renderFocus() {
    const timer = state.timer;
    if (!timer) { focusScreen.innerHTML = `<div class="focus-inner"><div class="empty"><h1>No active session</h1><p>Start a slot timer from Today first.</p><button class="button primary" type="button" data-action="close-focus">Back to Today</button></div></div>`; return; }
    const slot = getSchedule(timer.date).find((item) => item.id === timer.slotId) || {title:timer.title,subject:timer.subject,mode:"study"};
    const plan = buildSlotPlan(slot,timer.date), daily = ensureDaily(timer.date,false);
    const task = daily.tasks.find((item) => item.slotId === timer.slotId && !item.done) || {text:plan.topics[0] || timer.title};
    focusScreen.innerHTML = `<div class="focus-inner"><div class="focus-top"><span class="badge primary">FOCUS MODE · ${esc(timer.subject)}</span><button class="button ghost" type="button" data-action="close-focus">Exit screen · timer continues</button></div><div class="focus-task"><span class="eyebrow">${esc(slot.start || "")}–${esc(slot.end || "")} · ONE TASK ONLY</span><h1>${esc(task.text)}</h1><p>${esc(plan.chapter?.name || timer.title)}</p></div><div class="focus-timer"><span class="timer-phase" data-timer-phase>${timer.paused ? "Paused" : timer.pomodoro ? `${timer.phase} · cycle ${timer.cycle}` : "Stay with the problem"}</span><output class="timer-display" data-active-timer>${formatDuration(timer.remaining)}</output><p>${timer.pauses}/2 pauses used · <span data-focus-distractions>${timer.distractions || 0}</span> logged distractions</p><div class="button-row" style="justify-content:center"><button class="button large" type="button" data-action="toggle-pause" ${timer.completed || (!timer.paused && timer.pauses >= 2) ? "disabled" : ""}>${timer.completed ? "Completed" : timer.paused ? "Resume" : "Pause"}</button></div></div><form class="focus-distraction" data-form="log-distraction"><div class="field"><label for="distractionNote">Distraction Log · what pulled you away?</label><input id="distractionNote" name="note" maxlength="180" placeholder="Example: WhatsApp notification, unrelated tab, thought about game"></div><button class="button danger" type="submit">Log distraction & return to task</button><p class="small mt-2">Leaving this tab/app during a running session is logged automatically with total seconds away. On return, the timer shows a firm reset message.</p></form><div class="focus-footer">No feeds. No badges. No rewards. Just the next visible step.<br>Phone away · formula visible · unit attached · mistake logged.</div></div>`;
  }

  let currentSnapshot = null;
  function renderSnapshot(snapshot) {
    return `<section class="card accent"><span class="eyebrow">Read-Only Accountability Snapshot</span><h1>${esc(snapshot.name || "Student")}’s BoardTopper OS</h1><p>Captured ${esc(snapshot.date)} · ${esc(snapshot.daysLeftLabel)}. This view cannot edit the student’s local data.</p><div class="stat-grid"><div class="stat"><strong>${snapshot.streak}</strong><span>Day streak</span></div><div class="stat"><strong>${snapshot.mastered}/${snapshot.totalChapters}</strong><span>Chapters mastered</span></div><div class="stat"><strong>${snapshot.weeklyHours}h</strong><span>Focused this week</span></div><div class="stat"><strong>${snapshot.tasksDone}/${snapshot.tasksTotal}</strong><span>Tasks today</span></div><div class="stat"><strong>${snapshot.distractions}</strong><span>Distractions today</span></div></div></section><section class="card"><h2>Subject mastery</h2>${snapshot.subjects.map((subject) => `<div class="mastery-row"><div class="mastery-label"><strong>${esc(subject.name)}</strong><span>${subject.percent}% · ${subject.securedMarks}/${subject.totalMarks} potential marks</span></div><div class="bar"><span style="width:${clamp(subject.percent,0,100)}%"></span></div></div>`).join("")}</section><section class="card"><div class="notice">Shared intentionally by the student. No comments, messages, precise location, mistake answers or backup data are included. Snapshot data is encoded in the URL hash and is not sent to a BoardTopper server.</div><div class="button-row"><a class="button primary" href="${esc(location.href.split("#")[0])}">Open BoardTopper OS</a></div></section>`;
  }

  function renderGuide() {
    const transcript = [
      "BoardTopper OS helps you turn preboard failure into a disciplined recovery. Its main goal is better marks through visible steps, NCERT keywords, PYQs and honest review, not more screen time.",
      "First, choose Mathematics or Biology. Enter both exam dates and mark only the work you have actually completed. Your data stays in this browser, so export a JSON backup regularly.",
      "Today shows your fixed slots and small tasks. Plan follows your chapter priorities. Required prerequisites come first, while recommended preparation stays optional. Tick the focus restriction, then press Start.",
      "During practice, record attempted and correct answers. Log the exact mistake and its prevention rule. Tick Theory, NCERT and PYQs only when genuinely complete. Then close the book and recall.",
      "Mistakes return on days one, three, seven, fourteen and thirty. Progress shows mastery, mocks and weak areas. At eight PM, complete the three-question Night Audit honestly.",
      "This app cannot block other apps. Use Android Focus, iOS Screen Time or desktop controls, and keep your phone away. Notifications can fail when closed, so export the calendar. Protect meals, breaks and sleep.",
      "Never miss twice. Clear three backlog items, resume your next priority chapter, and protect sleep. Open Guide anytime for this video, the transcript and step-by-step instructions."
    ];
    const steps = [
      ["01 · Set up honestly", "Choose Mathematics or Biology, enter both exam dates, and mark only completed work. Export a JSON backup after setup and regularly thereafter."],
      ["02 · Work the fixed slot", "On Today, read the small tasks, tick the Focus/phone-away restriction only when true, and press START. Show the method, labels, sequence, or keywords—not just the final answer."],
      ["03 · Follow the right planner", "Strict mode follows your chapter priorities and required prerequisites. Weighted mode keeps Tier 1 gating and 1.5× weak-chapter frequency. Recommended preparation never blocks a chapter."],
      ["04 · Log evidence", "Record attempted, correct, and time in Practice. Tick Theory, NCERT, PYQs, revisions, and Mock-tested only after genuine completion. Close the book and recall."],
      ["05 · Repair and review", "Log the exact mistake and prevention rule. Reviews return on days 1, 3, 7, 14, and 30. Use mocks with the official paper and marking scheme, then complete the 20:00 Night Audit."]
    ];
    return `<div class="section-head"><div><span class="eyebrow">BoardTopper OS · Student Guide</span><h1>Learn the system. Then run it honestly.</h1><p>Main goal: better marks through visible steps, NCERT recall, PYQs, mistake repair, and honest review—not more screen time.</p></div><button class="button ghost" type="button" data-action="nav" data-route="today">Back to Today</button></div>
      <section class="card accent guide-hero"><span class="eyebrow">Short app-guide video · about 1½ minutes</span><h2>Press play when you are ready.</h2><p>The video is stored with the app, includes captions, and never autoplays. If media playback is unavailable, the complete transcript and written guide below work offline.</p><video class="guide-video" controls preload="metadata" playsinline poster="guide-poster.png" aria-label="BoardTopper OS app guide video"><source src="guide.mp4" type="video/mp4"><track kind="captions" src="guide.vtt" srclang="en" label="English captions" default>Your browser cannot play this video. Use the transcript below.</video><p class="small mt-1">No account, external video host, autoplay, or tracking is used. Video and caption files are cached for offline use after the first successful load.</p><a class="button secondary mt-2" href="USER-GUIDE.md" target="_blank" rel="noopener">Open the printable student user guide ↗</a></section>
      <div class="grid two mt-2"><section class="card"><span class="eyebrow">The main goal</span><h2>Turn recovery into repeatable evidence.</h2><p>BoardTopper OS organizes one student’s fixed routine, chapter sequence, focused practice, and review. It does not predict your board score, replace your teacher, or guarantee marks. Your textbook, official paper, marking scheme, and honest effort remain primary.</p><div class="step-tip"><strong>Never miss twice</strong>Clear three backlog items, resume the next priority chapter, and protect sleep.</div></section><section class="card"><span class="eyebrow">Mathematics / Biology</span><h2>One elective in the current plan. Both saved.</h2><p>Mathematics is the migration default for older backups. Biology covers Units VI–X and 70 theory marks: Reproduction 16; Genetics and Evolution 20; Biology and Human Welfare 12; Biotechnology and its Applications 12; Ecology and Environment 10. Practicals are separate.</p><p class="small">Change the elective in Settings. Switching updates elective schedule slots, reminders, the re-exam elective, and unfinished generated tasks; completed/custom work and both tracks’ chapter records are preserved. Finish and close any active or pending timer first.</p><button class="button secondary" type="button" data-action="nav" data-route="settings">Open track settings</button></section></div>
      <section class="card mt-2"><span class="eyebrow">Step-by-step working</span><h2>Your daily loop</h2><div class="guide-steps">${steps.map(([title,text]) => `<details><summary>${esc(title)}</summary><p>${esc(text)}</p></details>`).join("")}</div></section>
      <div class="grid two mt-2"><section class="card"><h2>Plan and practice</h2><ul class="rank-list"><li><strong>Today:</strong> fixed slots, numeric targets, timers, custom tasks, and carried backlog.</li><li><strong>Plan:</strong> editable chapter order, required prerequisites, recovery mode, and weekly review.</li><li><strong>Progress:</strong> chapter matrix, practice accuracy, recall tests, analytics, mocks, English/PE tools, and sheets.</li><li><strong>Mistakes:</strong> exact wrong step → correct method → prevention rule → spaced review.</li></ul></section><section class="card"><h2>Biology curriculum note</h2><p>The Biology structure and unit marks were checked against the official <strong>CBSE 2025–26</strong> curriculum. CBSE gives unit-level marks, not official chapter-wise allocations; the app’s chapter numbers are editable study allocations.</p><p class="small">Chapter wording follows CBSE, including “Biodiversity and its Conservation.” NCERT wording can differ. An NCERT 2026–27 reprint notice does not confirm a CBSE 2026–27 curriculum; verify the latest document and prescribed edition with your school.</p></section></div>
      <section class="card mt-2"><span class="eyebrow">Privacy, offline & limits</span><h2>Your data stays under your control.</h2><div class="grid two"><div><ul class="rank-list"><li>Local data uses the existing <strong>boardtopper-os-v1</strong> browser storage key; there is no login or backend.</li><li>Export JSON from Profile before clearing site data or changing devices. Import it on the same or another browser, then review the track.</li><li>Export the .ics calendar for closed-app reminders. Browser notifications are not guaranteed when closed.</li><li>English writing, PE flowcharts/fixtures, and student-added sheets remain available on either track.</li></ul></div><div><div class="notice warning"><strong>This app cannot block other apps.</strong> Use Android Focus, iOS Screen Time, or desktop controls and keep your phone away. Visibility logging works only while the app is active.</div><p class="small mt-2">Offline planning works after the first successful load. Installation, Wake Lock, notifications, and media playback vary by browser/device; test them on your own phone. Protect meals, breaks, and sleep.</p></div></div></section>
      <section class="card mt-2"><span class="eyebrow">Accessible alternative</span><h2>Complete video transcript</h2><ol class="rank-list guide-transcript">${transcript.map((line) => `<li>${esc(line)}</li>`).join("")}</ol><p class="small">The same narration is available as timed English captions in the video. Use the written steps above if you prefer reading or your browser blocks media.</p></section>
      <section class="card mt-2"><h2>Quick troubleshooting</h2><div class="table-wrap"><table><thead><tr><th>If this happens</th><th>Do this</th></tr></thead><tbody><tr><td>A chapter is locked</td><td>Complete its required prerequisite to the selected unlock stage, or edit the rule in Settings.</td></tr><tr><td>The wrong elective appears</td><td>Confirm Settings → Mathematics / Biology track, then Apply to Today. Old backups default to Mathematics.</td></tr><tr><td>A reminder fails</td><td>Check permission and export/import the .ics calendar; verify its time zone and alarms.</td></tr><tr><td>Data seems missing</td><td>Use the same browser/profile and import your latest JSON backup before clearing anything.</td></tr></tbody></table></div></section>`;
  }

  function updateHeader() {
    document.getElementById("daysLeft").textContent = snapshotMode ? "Read-only snapshot" : daysLeftLabel();
    const offline = document.getElementById("offlineBadge"); offline.hidden = !(swReady && !navigator.onLine);
    document.getElementById("installButton").hidden = !deferredInstall;
  }
  function updateNav() {
    const mapped = route === "mocks" ? "progress" : ["settings","audit"].includes(route) ? route === "audit" ? "today" : "profile" : route;
    document.querySelectorAll(".nav-button").forEach((button) => {
      const active = button.dataset.route === mapped && !snapshotMode && state.onboarded;
      button.classList.toggle("active",active);
      if (active) button.setAttribute("aria-current","page"); else button.removeAttribute("aria-current");
    });
    document.querySelector(".bottom-nav").hidden = snapshotMode || !state.onboarded;
  }
  function updateRecoveryBanner() {
    const banner = document.getElementById("recoveryBanner"), yesterday = addDays(localDateKey(),-1);
    const show = state.onboarded && !snapshotMode && !isActiveDay(yesterday) && !ensureDaily(localDateKey(),false).closed;
    banner.hidden = !show;
    if (show) banner.innerHTML = `<strong>Never miss twice:</strong> yesterday has no logged focused session. Recovery today = clear the 3 oldest backlog tasks, then complete the next ${state.settings.plannerMode === "priority" ? "custom-priority" : "Tier 1"} chapter. Keep meals, breaks and sleep intact. <button class="link-button" type="button" data-action="nav" data-route="plan">Open recovery plan</button>`;
  }
  function updateGlobalTimer() {
    const timer = state.timer, show = timer && timer.running && !timer.completed && !snapshotMode && focusScreen.hidden;
    globalTimer.hidden = !show;
    if (show) {
      document.getElementById("globalTimerLabel").textContent = timer.paused ? "Paused" : timer.pomodoro ? `${timer.phase} · cycle ${timer.cycle}` : "Focus timer";
      document.getElementById("globalTimerSubject").textContent = `${timer.subject} · ${timer.title}`;
      document.getElementById("globalTimerTime").textContent = formatDuration(timer.remaining);
    }
  }
  function maybeWindDown() {
    const daily = state.onboarded ? ensureDaily(localDateKey(),false) : null;
    const show = daily && !snapshotMode && focusScreen.hidden && route !== "audit" && nowMinutes() >= 1200 && !daily.winddownDismissed;
    winddownScreen.hidden = !show;
    if (show) document.getElementById("winddownSleep").textContent = state.settings.sleep;
  }
  function render() {
    applyPreferences();
    if (snapshotMode) {
      app.innerHTML = currentSnapshot ? renderSnapshot(currentSnapshot) : `<div class="loading-card"><h1>Opening shared snapshot…</h1></div>`;
      updateHeader(); updateNav(); updateGlobalTimer(); winddownScreen.hidden = true; return;
    }
    if (!state.onboarded) {
      route = "onboarding"; app.innerHTML = renderOnboarding(); updateHeader(); updateNav(); updateGlobalTimer(); winddownScreen.hidden = true; document.getElementById("recoveryBanner").hidden = true; return;
    }
    ensureDaily(localDateKey()); syncMistakeTasks(localDateKey());
    if (route === "plan") app.innerHTML = renderPlan();
    else if (route === "progress") app.innerHTML = renderProgress();
    else if (route === "mistakes") app.innerHTML = renderMistakes();
    else if (route === "profile") app.innerHTML = renderProfile();
    else if (route === "settings") app.innerHTML = renderSettings();
    else if (route === "guide") app.innerHTML = renderGuide();
    else if (route === "mocks") app.innerHTML = `<div class="section-head"><div><span class="eyebrow">Mock Tests & PYQs</span><h1>Mark like an examiner.</h1><p>Three-hour timing, section marks, silly-loss tracking and primary sources.</p></div><button class="button ghost" type="button" data-action="nav" data-route="progress">Progress</button></div>${renderMocks()}`;
    else if (route === "audit") app.innerHTML = renderAudit();
    else { route = "today"; app.innerHTML = renderToday(); }
    updateHeader(); updateNav(); updateRecoveryBanner(); updateGlobalTimer(); updateLiveUI(); maybeWindDown();
  }

  function primeAudio() {
    try { audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)(); if (audioContext.state === "suspended") audioContext.resume(); } catch { /* Sound is optional when the browser blocks Web Audio. */ }
  }
  function beep() {
    try {
      primeAudio(); if (!audioContext) return;
      const now = audioContext.currentTime;
      [0,0.22].forEach((offset) => { const oscillator = audioContext.createOscillator(), gain = audioContext.createGain(); oscillator.type = "sine"; oscillator.frequency.value = offset ? 660 : 520; gain.gain.setValueAtTime(0.0001,now + offset); gain.gain.exponentialRampToValueAtTime(0.12,now + offset + 0.02); gain.gain.exponentialRampToValueAtTime(0.0001,now + offset + 0.18); oscillator.connect(gain); gain.connect(audioContext.destination); oscillator.start(now + offset); oscillator.stop(now + offset + 0.2); });
    } catch { /* Vibration and visual completion still work. */ }
  }
  function vibrate() { if ("vibrate" in navigator) navigator.vibrate([180,80,180]); }
  async function requestWakeLock() {
    try { if ("wakeLock" in navigator && state.timer?.running && !state.timer.paused && document.visibilityState === "visible") wakeLock = await navigator.wakeLock.request("screen"); } catch { /* Wake Lock is an optional enhancement. */ }
  }
  function releaseWakeLock() { try { wakeLock?.release(); } catch { /* no-op */ } wakeLock = null; }
  async function showNotification(title, body) {
    if (!state.settings.notificationsEnabled || !("Notification" in window) || Notification.permission !== "granted") return;
    try {
      const registration = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
      if (registration) await registration.showNotification(title,{body,icon:"icon-192.png",tag:`boardtopper-${Date.now()}`,renotify:false});
      else new Notification(title,{body,icon:"icon-192.png"});
    } catch (error) { console.warn("Notification failed",error); }
  }
  function logTimerSession(timer, completed, reason = "") {
    if (timer.logged) return timer.sessionId;
    const minutes = Math.max(0,Math.round(Number(timer.focusedSeconds || 0) / 60));
    const session = {id:timer.id,date:timer.date,slotId:timer.slotId,subject:timer.subject,title:timer.title,minutes,plannedMinutes:Math.round(timer.duration/60),focusedSeconds:Math.round(timer.focusedSeconds || 0),completed,cutShort:!completed,reason,pauses:timer.pauses,pauseLog:timer.pauseLog || [],distractions:timer.distractions || 0,startedAt:timer.startedAt,endedAt:new Date().toISOString(),markedDone:completed ? false : true};
    state.sessions.push(session); timer.logged = true; timer.sessionId = session.id;
    const daily = ensureDaily(timer.date,false), previous = daily.sessions[timer.slotId] || {};
    daily.sessions[timer.slotId] = completed ? {...previous,timerCompleted:true,done:Boolean(previous.done),sessionId:session.id} : {timerCompleted:false,done:true,cutShort:true,reason,sessionId:session.id};
    if (completed) state.profile.xp = Number(state.profile.xp || 0) + Math.max(5,Math.round(minutes / 5));
    return session.id;
  }
  function finishTimer() {
    const timer = state.timer; if (!timer || timer.completed || timer.logged) return;
    timer.remaining = 0; timer.running = false; timer.completed = true; timer.phase = "complete"; timer.endedAt = new Date().toISOString();
    logTimerSession(timer,true); save(); releaseWakeLock(); beep(); vibrate();
    showNotification("Session complete · BoardTopper OS",`${timer.title}: mark the session done, log mistakes, then move to the next fixed block.`);
    render(); if (!focusScreen.hidden) renderFocus();
    toast("Timer complete. Mark the slot done only after your closure check.","");
  }
  function timerTick() {
    const timer = state.timer; if (!timer || !timer.running || timer.paused || timer.completed) return;
    const now = Date.now(), delta = Math.max(0,(now - Number(timer.lastTickAt || now)) / 1000);
    if (!document.hidden && delta > 0 && timer.phase !== "break") timer.focusedSeconds = Number(timer.focusedSeconds || 0) + Math.min(delta,15);
    timer.lastTickAt = now; timer.remaining = now >= timer.endsAt ? 0 : Math.max(0,Math.ceil((timer.endsAt - now) / 1000));
    if (timer.pomodoro && timer.remaining > 0) {
      let transitions = 0;
      while (now >= timer.phaseEndsAt && timer.phaseEndsAt < timer.endsAt && transitions < 12) {
        if (timer.phase === "focus") { timer.phase = "break"; timer.phaseEndsAt = Math.min(timer.endsAt,timer.phaseEndsAt + 600000); }
        else { timer.phase = "focus"; timer.cycle += 1; timer.phaseEndsAt = Math.min(timer.endsAt,timer.phaseEndsAt + 3000000); }
        transitions += 1; beep();
      }
    }
    if (timer.remaining <= 0) { finishTimer(); return; }
    if (now - Number(timer.lastSaveAt || 0) > 5000) { timer.lastSaveAt = now; save(); }
  }
  function mockTick() {
    const timer = state.mockTimer; if (!timer || !timer.running) return;
    const now = Date.now(); timer.remaining = now >= timer.endsAt ? 0 : Math.max(0,Math.ceil((timer.endsAt - now) / 1000));
    if (timer.remaining <= 0) {
      timer.running = false; timer.completed = true; timer.endedAt = new Date().toISOString(); save(); beep(); vibrate();
      showNotification("Mock time complete","Enter section-wise marks using the official marking scheme.");
      if (route === "mocks") render(); else toast("Mock timer complete. Open Mocks & Sources to enter marks.");
    } else if (now - Number(timer.lastSaveAt || 0) > 10000) { timer.lastSaveAt = now; save(); }
  }
  function togglePause() {
    const timer = state.timer; if (!timer || timer.completed) { toast("There is no running session to pause.","warning"); return; }
    timerTick(); if (timer.completed) return;
    const now = Date.now();
    if (timer.paused) {
      const pausedFor = Math.max(0,now - Number(timer.pauseStarted || now)); timer.endsAt += pausedFor; timer.phaseEndsAt += pausedFor;
      timer.paused = false; timer.lastTickAt = now; timer.pauseStarted = null; requestWakeLock(); toast("Resumed. Stay with the exact step.");
    } else {
      if (timer.pauses >= 2) { toast("Both pauses are used. Log a cut-short reason if you must stop.","error"); return; }
      timer.paused = true; timer.pauseStarted = now; timer.pauses += 1; timer.pauseLog = timer.pauseLog || []; timer.pauseLog.push({at:new Date(now).toISOString(),pauseNumber:timer.pauses}); releaseWakeLock(); toast(`Paused · ${timer.pauses}/2 pauses used.`,"warning");
    }
    save(); render(); if (!focusScreen.hidden) renderFocus();
  }
  function startTimer(slotId, key) {
    if (state.timer?.running && !state.timer.completed) { toast("Finish or log the active timer before starting another.","error"); return; }
    const slot = getSchedule(key).find((item) => item.id === slotId); if (!slot || !["study","mock"].includes(slot.kind)) { toast("This block is not a timed study session.","error"); return; }
    if (slot.kind === "study" && slot.subject !== "Revision" && !SUBJECTS.includes(slot.subject)) { toast("This slot belongs to the inactive elective. Switch tracks deliberately or edit the schedule.","error"); return; }
    if (slot.kind === "study" && slot.subject !== "Revision" && subjectDeferred(slot.subject,key)) { toast("This subject is paused by re-exam recovery mode. Change Settings before starting it.","error"); return; }
    const planned = buildSlotPlan(slot,key);
    if (slot.kind === "study" && planned.topics?.[0]?.startsWith("Prerequisite lock")) { toast("Complete the required prerequisite before starting this locked chapter.","error"); return; }
    const daily = ensureDaily(key);
    if (state.settings.focusCheckRequired && !daily.restrictions[slotId]) { toast("Tick the Focus Mode + phone-away restriction first.","error"); return; }
    const duration = slotSeconds(slot); if (duration <= 0) { toast("Edit the slot: end time must be after start time.","error"); return; }
    const now = Date.now(), pomodoro = Boolean(state.settings.pomodoro && duration >= 3600);
    state.timer = {id:uid("session"),date:key,slotId,subject:slot.subject,title:slot.title,duration,remaining:duration,startedAt:new Date(now).toISOString(),lastTickAt:now,lastSaveAt:now,endsAt:now + duration * 1000,running:true,paused:false,pauses:0,pauseLog:[],focusedSeconds:0,distractions:0,pomodoro,phase:"focus",phaseEndsAt:now + Math.min(pomodoro ? 3000 : duration,duration) * 1000,cycle:1,completed:false,logged:false,hiddenAt:document.hidden ? now : 0};
    primeAudio(); requestWakeLock(); save(); render(); toast(`${slot.title}: ${formatMinutes(duration/60)} countdown started. Phone away.`);
  }
  function completeSlot(slotId, key) {
    const daily = ensureDaily(key), finished = state.sessions.find((session) => session.date === key && session.slotId === slotId && session.completed);
    if (!finished) { toast("The timer must finish first—or use “Log cut short” with a reason.","error"); return; }
    daily.sessions[slotId] = {...daily.sessions[slotId],done:true,doneAt:new Date().toISOString(),cutShort:false,timerCompleted:true,sessionId:finished.id};
    finished.markedDone = true; if (state.timer?.id === finished.id || state.timer?.sessionId === finished.id) state.timer = null; save(); render(); toast("Session marked done. Carry the method into the next slot.");
  }
  function cutShort(slotId, key) {
    const reason = document.querySelector(`[data-reason-slot="${CSS.escape(slotId)}"]`)?.value.trim() || "";
    if (reason.length < 3) { toast("Write a specific reason before logging a cut-short session.","error"); return; }
    const daily = ensureDaily(key); if (daily.sessions[slotId]?.done) { toast("This slot is already closed.","warning"); return; }
    if (state.sessions.some((session) => session.date === key && session.slotId === slotId && session.completed)) { toast("This timer already finished. Use “Mark done” instead of logging it as cut short.","warning"); return; }
    let timer = state.timer?.date === key && state.timer.slotId === slotId ? state.timer : null, sessionId;
    if (timer && !timer.logged) { timer.running = false; timer.completed = false; sessionId = logTimerSession(timer,false,reason); state.timer = null; releaseWakeLock(); }
    else {
      const slot = getSchedule(key).find((item) => item.id === slotId), session = {id:uid("session"),date:key,slotId,subject:slot?.subject || "",title:slot?.title || slotId,minutes:0,plannedMinutes:slot ? Math.round(slotSeconds(slot)/60) : 0,focusedSeconds:0,completed:false,cutShort:true,reason,pauses:0,pauseLog:[],distractions:0,startedAt:new Date().toISOString(),endedAt:new Date().toISOString(),markedDone:true};
      state.sessions.push(session); sessionId = session.id;
    }
    daily.sessions[slotId] = {done:true,doneAt:new Date().toISOString(),cutShort:true,reason,timerCompleted:false,sessionId}; save(); render(); toast("Cut short logged with your reason. Unfinished tasks remain accountable.");
  }
  function openFocus() {
    if (!state.timer?.running || state.timer.completed) { toast("Start a slot timer before entering Focus Mode.","warning"); return; }
    focusScreen.hidden = false; document.body.classList.add("focus-active"); renderFocus(); updateGlobalTimer();
  }
  function closeFocus() { focusScreen.hidden = true; document.body.classList.remove("focus-active"); updateGlobalTimer(); }
  function logManualDistraction(note) {
    const timer = state.timer; if (!timer?.running) { toast("No active session to attach this log to.","warning"); return; }
    const daily = ensureDaily(timer.date); daily.distractions.push({at:new Date().toISOString(),seconds:0,slotId:timer.slotId,manual:true,note:note || "Manual distraction log"});
    timer.distractions = Number(timer.distractions || 0) + 1; save(); renderFocus(); toast(`Distraction #${daily.distractions.length} logged. Return to the exact step.`,"warning");
  }
  function updateLiveUI() {
    const timer = state.timer;
    document.querySelectorAll("[data-active-timer]").forEach((element) => { if (timer) element.textContent = formatDuration(timer.remaining); });
    document.querySelectorAll("[data-timer-phase]").forEach((element) => { if (timer) element.textContent = timer.completed ? "Session complete" : timer.paused ? `Paused · ${timer.pauses}/2` : timer.pomodoro ? `${timer.phase === "focus" ? "Focus" : "Break"} · cycle ${timer.cycle}` : "Focused session"; });
    document.querySelectorAll("[data-focus-distractions]").forEach((element) => { if (timer) element.textContent = timer.distractions || 0; });
    document.querySelectorAll("[data-mock-timer]").forEach((element) => { if (state.mockTimer) element.textContent = formatDuration(state.mockTimer.remaining); });
    document.querySelectorAll("[data-countdown-end]").forEach((element) => { element.textContent = formatDuration((Number(element.dataset.countdownEnd) - Date.now()) / 1000); });
    document.querySelectorAll("[data-countdown-start]").forEach((element) => { element.textContent = formatDuration((Number(element.dataset.countdownStart) - Date.now()) / 1000); });
    updateGlobalTimer();
    if (state?.onboarded && !snapshotMode) {
      const current = currentSlotInfo().current?.id || "";
      if (current !== lastCurrentSlot) { lastCurrentSlot = current; render(); }
    }
  }
  function checkNotifications() {
    if (!state.onboarded || !state.settings.notificationsEnabled || !("Notification" in window) || Notification.permission !== "granted") return;
    const now = new Date(), time = `${pad(now.getHours())}:${pad(now.getMinutes())}`, key = localDateKey(), daily = ensureDaily(key);
    const labels = {wake:"Wake up",slot2:"Slot 2",maths:`${state.profile.scienceTrack} slot`,pe:"PE slot",sprint:"Problem Sprint"};
    Object.entries(state.settings.notificationTimes).forEach(([name,scheduled]) => {
      const id = `reminder-${name}-${scheduled}`;
      if (scheduled === time && !daily.notified.includes(id)) {
        daily.notified.push(id); showNotification(`${labels[name]} · BoardTopper OS`,state.settings.notificationTemplates[name]); save();
      }
    });
  }
  function icsEscape(value) { return String(value || "").replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,"); }
  function icsDate(key,time) { return `${key.replace(/-/g,"")}T${time.replace(":","")}00`; }
  function exportICS() {
    const key = localDateKey(), stamp = new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,""), lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//BoardTopper OS//Offline reminders//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:BoardTopper OS Study Slots"];
    const addEvent = (id,summary,description,start,end,rrule,alarms) => {
      const endKey = timeToMinutes(end) <= timeToMinutes(start) ? addDays(key,1) : key;
      lines.push("BEGIN:VEVENT",`UID:${icsEscape(id)}@boardtopper.local`,`DTSTAMP:${stamp}`,`DTSTART:${icsDate(key,start)}`,`DTEND:${icsDate(endKey,end)}`,`RRULE:${rrule}`,`SUMMARY:${icsEscape(summary)}`,`DESCRIPTION:${icsEscape(description)}`);
      alarms.forEach((minutes) => lines.push("BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${icsEscape(summary)}`,`TRIGGER:${minutes === 0 ? "PT0M" : `-PT${minutes}M`}`,"END:VALARM"));
      lines.push("END:VEVENT");
    };
    [["weekday",state.settings.schedules.weekday,"FREQ:WEEKLY;BYDAY=MO,TU,WE,TH,FR,SA"],["sunday",state.settings.schedules.sunday,"FREQ:WEEKLY;BYDAY=SU"]].forEach(([prefix,schedule,rrule]) => {
      if (prefix === "sunday" && !state.settings.sundayLight) return;
      schedule.forEach((slot) => addEvent(`${prefix}-${slot.id}`,`BoardTopper · ${slot.title}`,`${slot.slot || "Study block"}. Phone away. Follow the fixed schedule.`,slot.start,slot.end,rrule,[10,0]));
    });
    const reminderEnd = (time) => { const minutes = timeToMinutes(time) + 5; return `${pad(Math.floor(minutes/60)%24)}:${pad(minutes%60)}`; };
    Object.entries(state.settings.notificationTimes).forEach(([name,time]) => addEvent(`reminder-${name}`,`BoardTopper reminder · ${name}`,state.settings.notificationTemplates[name],time,reminderEnd(time),"FREQ:DAILY",[0]));
    lines.push("END:VCALENDAR");
    const folded = lines.map((line) => line.length <= 73 ? line : line.match(/.{1,73}/g).join("\r\n ")).join("\r\n");
    downloadBlob("boardtopper-reminders.ics",folded,"text/calendar;charset=utf-8"); toast("Calendar exported. Import it and verify alarms + time zone on your phone.");
  }

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]"); if (!button) return;
    const action = button.dataset.action;
    try {
      if (action === "nav") {
        if (snapshotMode) { snapshotMode = false; currentSnapshot = null; history.replaceState(null,"",location.href.split("#")[0]); }
        closeFocus(); route = button.dataset.route || "today"; ui.confirmReset = false; render(); window.scrollTo(0,0);
      } else if (action === "toggle-theme") { state.settings.theme = state.settings.theme === "dark" ? "light" : "dark"; save(); applyPreferences(); updateHeader(); }
      else if (action === "install") {
        if (deferredInstall) { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; updateHeader(); }
        else toast(/iPhone|iPad/.test(navigator.userAgent) ? "Safari → Share → Add to Home Screen. Offline works after one load." : "Use your browser menu → Install app / Add to Home Screen. On iOS use Safari Share → Add to Home Screen.");
      }
      else if (action === "start-timer") startTimer(button.dataset.slot,button.dataset.date);
      else if (action === "toggle-pause") togglePause();
      else if (action === "complete-slot") completeSlot(button.dataset.slot,button.dataset.date);
      else if (action === "cutshort") cutShort(button.dataset.slot,button.dataset.date);
      else if (action === "open-focus") openFocus();
      else if (action === "close-focus") closeFocus();
      else if (action === "open-audit") { closeFocus(); winddownScreen.hidden = true; route = "audit"; render(); window.scrollTo(0,0); }
      else if (action === "dismiss-winddown") { const daily = ensureDaily(localDateKey()); daily.winddownDismissed = true; save(); winddownScreen.hidden = true; document.body.classList.add("winddown-dim"); setTimeout(() => document.body.classList.remove("winddown-dim"),60000); toast("Screen dimmed for 60 seconds. Hard rest; sleep by " + state.settings.sleep); }
      else if (action === "progress-tab") { progressTab = button.dataset.tab; render(); }
      else if (action === "analytics-range") { ui.analyticsRange = button.dataset.range; render(); }
      else if (action === "open-subject") { ui.chapterSubject = button.dataset.subject; progressTab = "chapters"; route = "progress"; render(); }
      else if (action === "open-priorities") { ui.prioritySubject = button.dataset.subject; ui.openPriorityChapter = null; route = "settings"; render(); document.getElementById("priority-editor")?.scrollIntoView({block:"start"}); }
      else if (action === "inspect-priority") { ui.openPriorityChapter = ui.openPriorityChapter === button.dataset.chapter ? null : button.dataset.chapter; render(); }
      else if (action === "rebuild-plan") {
        const before = ensureDaily(localDateKey(),false).tasks, preserved = before.filter((task) => task.done || task.custom || task.backlog || task.mistakeId).length;
        rebuildDailyPlan(localDateKey()); render(); toast(`Today’s unfinished generated tasks were rebuilt. ${preserved} completed/custom/backlog/mistake items were preserved.`);
      }
      else if (action === "target") { const daily = ensureDaily(localDateKey()), target = daily.targets[button.dataset.key]; if (target) { target.current = clamp(Number(target.current) + Number(button.dataset.delta),0,9999); save(); render(); } }
      else if (action === "move-task") { const tasks = ensureDaily(localDateKey()).tasks,index = tasks.findIndex((task) => task.id === button.dataset.id),next = index + Number(button.dataset.dir); if (index >= 0 && next >= 0 && next < tasks.length) { [tasks[index],tasks[next]] = [tasks[next],tasks[index]]; save(); render(); } }
      else if (action === "delete-task") { const daily = ensureDaily(localDateKey()),task = daily.tasks.find((item) => item.id === button.dataset.id); if (task && (task.custom || task.backlog)) { daily.tasks = daily.tasks.filter((item) => item.id !== task.id); save(); render(); } }
      else if (action === "show-catchup") { ui.catchup = !ui.catchup; render(); document.getElementById("todo")?.scrollIntoView({block:"start"}); }
      else if (action === "derivation-mark") { const saved = state.chapters[button.dataset.chapter],index = button.dataset.index,can = button.dataset.value === "yes"; saved.derivations[index] = {can,last:localDateKey()}; const daily = ensureDaily(localDateKey()); daily.derivationCredits = daily.derivationCredits || []; const credit = `${button.dataset.chapter}:${index}`; if (can && !daily.derivationCredits.includes(credit)) { daily.derivationCredits.push(credit); daily.targets.derivations.current += 1; } save(); render(); }
      else if (action === "flash-prev") { ui.flashIndex = Math.max(0,ui.flashIndex - 1); ui.flashShow = false; render(); }
      else if (action === "flash-next") { ui.flashIndex = Math.min(state.formulas.length - 1,ui.flashIndex + 1); ui.flashShow = false; render(); }
      else if (action === "flash-show") { ui.flashShow = !ui.flashShow; render(); }
      else if (action === "flash-know") { const card = state.formulas[ui.flashIndex]; if (card) { card.known = true; card.lastReviewed = localDateKey(); ui.flashIndex = Math.min(state.formulas.length - 1,ui.flashIndex + 1); ui.flashShow = false; save(); render(); } }
      else if (action === "edit-formula") { ui.editFormulaId = button.dataset.id; render(); window.scrollTo(0,0); }
      else if (action === "cancel-formula-edit") { ui.editFormulaId = null; render(); }
      else if (action === "delete-formula") { state.formulas = state.formulas.filter((formula) => formula.id !== button.dataset.id); ui.flashIndex = 0; ui.editFormulaId = null; save(); render(); toast("Flashcard deleted."); }
      else if (action === "mistake-filter") { ui.mistakeFilter = button.dataset.filter; render(); }
      else if (action === "review-mistake") { const mistake = state.mistakes.find((item) => item.id === button.dataset.id),reviewKey = button.dataset.key; if (mistake && mistakeResurfaces(mistake,localDateKey()).some((review) => review.key === reviewKey)) { mistake.reviews = mistake.reviews || {}; mistake.reviews[reviewKey] = localDateKey(); const task = ensureDaily(localDateKey()).tasks.find((item) => item.mistakeId === mistake.id && item.reviewKey === reviewKey); if (task) task.done = true; save(); render(); toast("Review logged. The next interval is now scheduled."); } }
      else if (action === "enable-notifications") {
        if (!("Notification" in window)) toast("This browser does not support notifications. Use the .ics export.","error");
        else { const permission = await Notification.requestPermission(); state.settings.notificationsEnabled = permission === "granted"; save(); render(); toast(permission === "granted" ? "Notifications enabled while the app is open. Export .ics for closed-app reliability." : "Permission not granted. Use the .ics calendar fallback.","warning"); }
      }
      else if (action === "export-ics") exportICS();
      else if (action === "start-mock") {
        if (state.mockTimer?.running) toast("A mock timer is already running.","warning");
        else if (state.timer?.running && !state.timer.completed) toast("Finish the active study timer before starting a mock.","error");
        else if (!SUBJECTS.includes(ui.mockSubject)) toast("Choose a subject from the active track before starting a mock.","error");
        else { const now = Date.now(),subject = ui.mockSubject; state.mockTimer = {id:uid("mock"),subject,date:localDateKey(),startedAt:new Date(now).toISOString(),endsAt:now + 10800000,remaining:10800,running:true,completed:false,lastSaveAt:now}; ui.mockFinishing = false; save(); render(); toast("3-hour mock started. No notes, phone or unrelated tabs."); }
      }
      else if (action === "end-mock") { const timer = state.mockTimer; if (timer?.running) { mockTick(); if (timer.running) { timer.running = false; timer.endedAt = new Date().toISOString(); timer.endedEarly = true; save(); render(); } } }
      else if (action === "share-image") await shareProgressImage();
      else if (action === "share-url") await createShareUrl();
      else if (action === "copy-share-url") { if (await copyText(ui.shareUrl)) toast("Read-only snapshot URL copied."); }
      else if (action === "copy-summary") { if (await copyText(dailySummaryText())) toast("Daily summary copied. Send it manually after study hours."); }
      else if (action === "share-app") {
        const shareData = {title:"BoardTopper OS",text:"A private, offline-first CBSE Class 12 focus and accountability app.",url:location.href.split("#")[0]};
        if (navigator.share) { try { await navigator.share(shareData); } catch (error) { if (error.name !== "AbortError") await copyText(shareData.url); } }
        else if (await copyText(shareData.url)) toast("App link copied.");
      }
      else if (action === "export-json") { downloadBlob(`boardtopper-backup-${localDateKey()}.json`,JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2),"application/json"); toast("JSON backup exported. Store it somewhere safe."); }
      else if (action === "import-json") importFile.click();
      else if (action === "reset-request") { ui.confirmReset = true; route = "profile"; render(); }
      else if (action === "reset-cancel") { ui.confirmReset = false; render(); }
      else if (action === "reset-confirm") { state = defaultState(); syncSubjectTrack(); ui.confirmReset = false; ui.shareUrl = ""; route = "today"; activeDate = localDateKey(); try { localStorage.removeItem(STORAGE_KEY); } catch { /* no-op */ } save(); render(); toast("Local data reset. Onboarding is ready."); }
      else if (action === "print-review") window.print();
      else if (action === "toggle-audit-answers") { ui.showAuditAnswers = !ui.showAuditAnswers; render(); }
    } catch (error) { console.error(error); toast("That action could not complete. Your local data is still saved; try again.","error"); }
  });

  function updateWordCounter() {
    const input = document.getElementById("wordInput"), formatSelect = document.getElementById("writingFormat");
    if (!input || !formatSelect) return;
    const format = DATA.writingFormats.find((item) => item.name === formatSelect.value) || DATA.writingFormats[0], count = wordCount(input.value);
    document.getElementById("wordCount").textContent = `${count} word${count === 1 ? "" : "s"}`;
    document.getElementById("wordLimitHint").textContent = ` · ${format.name} limit: ${format.words} · ${count <= format.words ? `${format.words - count} remaining` : `${count - format.words} over`}`;
    document.getElementById("wordLimitHint").style.color = count > format.words ? "var(--red)" : "var(--muted)";
  }
  document.addEventListener("input", (event) => {
    if (event.target.id === "wordInput") updateWordCounter();
    if (event.target.dataset.auditIndex !== undefined) {
      const index = Number(event.target.dataset.auditIndex),count = wordCount(event.target.value),hint = document.getElementById(`audit-hint-${index}`);
      if (hint) { hint.textContent = `${count} words · 15 minimum`; hint.style.color = count >= 15 ? "var(--green)" : "var(--red)"; }
      event.target.setAttribute("aria-invalid",count < 15 ? "true" : "false");
    }
  });
  document.addEventListener("change", async (event) => {
    const element = event.target;
    if (element === importFile) { const file = element.files?.[0]; if (file) await importBackup(file); element.value = ""; return; }
    const type = element.dataset.change; if (!type) return;
    try {
      if (type === "toggle-task") {
        const daily = ensureDaily(localDateKey()),task = daily.tasks.find((item) => item.id === element.dataset.id);
        if (task) { task.done = element.checked; task.completedAt = task.done ? new Date().toISOString() : null; if (task.done && task.mistakeId && task.reviewKey) { const mistake = state.mistakes.find((item) => item.id === task.mistakeId); if (mistake) { mistake.reviews = mistake.reviews || {}; mistake.reviews[task.reviewKey] = localDateKey(); } } save(); render(); }
      }
      else if (type === "restriction") { const daily = ensureDaily(localDateKey()); daily.restrictions[element.dataset.slot] = element.checked; save(); render(); }
      else if (type === "stage") { state.chapters[element.dataset.chapter][element.dataset.stage] = element.checked; save(); render(); }
      else if (type === "chapter-status") { setChapterStatus(element.dataset.chapter,element.value); save(); render(); }
      else if (type === "weak-chapter") { state.chapters[element.dataset.chapter].weak = element.checked; save(); render(); toast(element.checked ? "Weak flag saved: 1.5× weighting applies to future plan generation." : "Weak flag removed."); }
      else if (type === "ncert-exercise") { state.chapters[element.dataset.chapter].ncertChecks[element.dataset.index] = element.checked; save(); render(); }
      else if (type === "science-track") {
        const form = element.form;
        if (form?.dataset.form === "onboarding") {
          const data = new FormData(form);
          state.profile.name = String(data.get("name") || ""); state.profile.examDate = String(data.get("examDate") || state.profile.examDate);
          state.settings.wake = String(data.get("wake") || state.settings.wake); state.settings.sleep = String(data.get("sleep") || state.settings.sleep);
          scienceSubjects().flatMap(subjectChapters).forEach((chapter) => { const status = data.get(`status-${chapter.id}`); if (status) setChapterStatus(chapter.id,String(status)); });
          const weak = new Set(data.getAll("weak")); activeChapters().forEach((chapter) => { state.chapters[chapter.id].weak = weak.has(chapter.id); });
          ["android","ios","desktop","phoneAway"].forEach((key) => { state.lockdown[key] = data.get(`lockdown-${key}`) === "on"; });
        }
        const changed = setScienceTrack(element.value);
        if (changed) toast(`Switched to ${state.profile.scienceTrack}. Progress for both tracks is preserved.`);
        else if (form?.dataset.form === "onboarding") save();
        render();
      }
      else if (type === "chapter-subject") { ui.chapterSubject = SUBJECTS.includes(element.value) ? element.value : "Physics"; render(); }
      else if (type === "practice-subject") { ui.practiceSubject = element.value; render(); }
      else if (type === "derivation-chapter") { ui.derivationChapter = element.value; render(); }
      else if (type === "mistake-subject") { ui.mistakeSubject = element.value; render(); }
      else if (type === "mock-subject") { ui.mockSubject = element.value; render(); }
      else if (type === "schedule-day-type") { ui.scheduleDayType = element.value; render(); }
      else if (type === "priority-subject") { ui.prioritySubject = SUBJECTS.includes(element.value) ? element.value : "Physics"; ui.openPriorityChapter = null; render(); document.getElementById("priority-editor")?.scrollIntoView({block:"start"}); }
      else if (type === "literature") { const key = `${element.dataset.book}|${element.dataset.title}`; state.literature[key] = state.literature[key] || {}; state.literature[key][element.dataset.field] = element.checked; save(); render(); }
      else if (type === "pe-flowchart") {
        const chapterId = element.dataset.chapter,index = element.dataset.index; state.peFlowcharts[chapterId] = state.peFlowcharts[chapterId] || {};
        const previous = Boolean(state.peFlowcharts[chapterId][index]); state.peFlowcharts[chapterId][index] = element.checked;
        const daily = ensureDaily(localDateKey()); daily.peCredits = daily.peCredits || []; const credit = `${chapterId}:${index}`;
        if (element.checked && !previous && !daily.peCredits.includes(credit)) { daily.peCredits.push(credit); daily.targets.peFlowcharts.current += 1; }
        save(); render();
      }
      else if (type === "link-url") { const index = Number(element.dataset.index); if (state.links[index]) { const url = element.value.trim(), official = DATA.officialLinks.find((link) => link.label === state.links[index].label); state.links[index].url = url; state.links[index].verified = Boolean(official?.verified && official.url === url); save(); render(); } }
      else if (type === "writing-format") updateWordCounter();
    } catch (error) { console.error(error); toast("That change could not be saved.","error"); }
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("form[data-form]"); if (!form) return;
    event.preventDefault();
    const type = form.dataset.form,data = new FormData(form),value = (name) => String(data.get(name) || "").trim();
    try {
      if (type === "onboarding") {
        state.profile.name = value("name"); state.profile.examDate = value("examDate"); state.profile.startDate = localDateKey();
        state.settings.wake = value("wake"); state.settings.sleep = value("sleep");
        scienceSubjects().flatMap(subjectChapters).forEach((chapter) => setChapterStatus(chapter.id,value(`status-${chapter.id}`) || "Not started"));
        const weak = new Set(data.getAll("weak")); activeChapters().forEach((chapter) => { state.chapters[chapter.id].weak = weak.has(chapter.id); });
        ["android","ios","desktop","phoneAway"].forEach((key) => { state.lockdown[key] = data.get(`lockdown-${key}`) === "on"; });
        state.onboarded = true; route = "today"; activeDate = localDateKey(); ensureDaily(activeDate); save(); render(); window.scrollTo(0,0); toast("OS locked in. Tick the restriction, start the first timer, and show every step.");
      }
      else if (type === "add-task") {
        const text = value("text"); if (!text) return;
        ensureDaily(localDateKey()).tasks.push({id:uid("task"),slotId:"custom",text,done:false,custom:true,backlog:false,priority:value("priority") || "normal"}); save(); render(); toast("Custom task added to today.");
      }
      else if (type === "add-mistake") {
        const chapterId = value("chapterId"),chapter = getChapter(chapterId); if (!chapter || !SUBJECTS.includes(chapter.subject)) throw new Error("Invalid chapter for the active track");
        state.mistakes.push({id:uid("mistake"),date:localDateKey(),subject:chapter.subject,chapterId,question:value("question"),wrong:value("wrong"),correct:value("correct"),type:value("type"),priority:value("priority"),reviews:{}});
        syncMistakeTasks(localDateKey()); save(); render(); toast("Mistake saved. It is now in today’s Brain Dump and Day 1/3/7/14/30 reviews.");
      }
      else if (type === "log-practice") {
        const chapterId = value("chapterId"),chapter = getChapter(chapterId),attempted = Number(value("attempted")),correct = Number(value("correct")),minutes = Number(value("minutes")),date = value("date"),practiceType = value("practiceType");
        if (!chapter || !SUBJECTS.includes(chapter.subject) || !Number.isFinite(attempted) || !Number.isFinite(correct) || attempted < 1 || correct < 0 || correct > attempted || minutes < 0) { toast("Check the set: correct cannot exceed attempted, and attempted must be at least 1.","error"); return; }
        if (dayDiff(date,localDateKey()) > 0) { toast("Practice logs cannot be dated in the future.","error"); return; }
        const saved = state.chapters[chapterId]; saved.practice.attempted += attempted; saved.practice.correct += correct; saved.practice.seconds += minutes * 60;
        state.practiceLogs.push({id:uid("practice"),date,chapterId,subject:chapter.subject,attempted,correct,seconds:minutes*60,type:practiceType});
        if (practiceType === "PYQ") state.profile.pyqs = Number(state.profile.pyqs || 0) + attempted;
        const daily = ensureDaily(date); if (chapter.subject === "Physics" && practiceType === "Numerical") daily.targets.physicsNumericals.current += attempted; if (["Mathematics","Biology"].includes(chapter.subject) && practiceType === "PYQ") { const targetKey = chapter.subject === "Biology" ? "biologyPYQs" : "mathsPYQs"; daily.targets[targetKey] = daily.targets[targetKey] || {current:0,goal:state.settings.targets[targetKey]}; daily.targets[targetKey].current += attempted; }
        save(); render(); toast(`Practice logged: ${correct}/${attempted} correct · ${Math.round(correct/attempted*100)}% accuracy.`);
      }
      else if (type === "save-formula") {
        const record = {type:value("type"),subject:value("subject"),chapterId:value("chapterId"),title:value("title"),content:value("content")};
        if (ui.editFormulaId) { const card = state.formulas.find((formula) => formula.id === ui.editFormulaId); if (card) Object.assign(card,record,{updatedAt:new Date().toISOString()}); }
        else state.formulas.push({id:uid("card"),...record,known:false,createdAt:new Date().toISOString(),lastReviewed:null});
        ui.editFormulaId = null; save(); render(); toast("Sheet card saved for closed-book flashcard recall.");
      }
      else if (type === "save-writing") {
        const format = DATA.writingFormats.find((item) => item.name === value("format")),text = value("text"),minutes = Number(value("minutes")),words = wordCount(text);
        if (!format || !words || minutes < 1) { toast("Write the answer and enter a valid timed duration.","error"); return; }
        state.englishWritings.push({id:uid("writing"),date:localDateKey(),format:format.name,words,minutes,withinLimit:words <= format.words,text}); ensureDaily(localDateKey()).targets.writing.current += 1; save(); render(); toast(`Writing saved: ${words} words · ${words <= format.words ? "within" : "over"} the ${format.words}-word limit.`);
      }
      else if (type === "fixture") {
        const teams = Number(value("teams")),format = value("format"); if (!Number.isInteger(teams) || teams < 2 || teams > 1024) { toast("Enter a whole number of teams from 2 to 1024.","error"); return; }
        if (format === "knockout") { const nextPower = 2 ** Math.ceil(Math.log2(teams)),byes = nextPower - teams; ui.fixture = {format,byes,matches:teams-1,rounds:Math.log2(nextPower),explanation:`Next power of two = ${nextPower}. Byes = ${nextPower} − ${teams} = ${byes}; matches = n−1 = ${teams-1}; rounds = log₂(${nextPower}) = ${Math.log2(nextPower)}. Construct the bye bracket using your prescribed upper/lower-half convention.`}; }
        else { const odd = teams % 2 === 1; ui.fixture = {format,byes:odd?1:0,matches:teams*(teams-1)/2,rounds:odd?teams:teams-1,explanation:`Single round-robin matches = n(n−1)/2 = ${teams}×${teams-1}/2 = ${teams*(teams-1)/2}. ${odd ? `With an odd number of teams, each round has one bye and there are ${teams} rounds.` : `With an even number of teams, there are ${teams-1} rounds and no bye.`}`}; }
        render();
      }
      else if (type === "save-mock") {
        const timer = state.mockTimer; if (!timer || timer.running) { toast("End the 3-hour timer before entering final marks.","error"); return; }
        const sections = mockSections(timer.subject),scores = sections.map((section,index) => Number(value(`section_${index}`))),silly = Number(value("silly"));
        if (scores.some((score,index) => !Number.isFinite(score) || score < 0 || score > sections[index][1]) || silly < 0) { toast("Each section score must be within its maximum; silly marks cannot be negative.","error"); return; }
        const total = sum(scores),max = sum(sections.map((section) => section[1])),ended = timer.endedAt ? new Date(timer.endedAt) : new Date();
        state.mocks.push({id:timer.id,date:timer.date,subject:timer.subject,sections:scores.map((score,index) => ({name:sections[index][0],score,max:sections[index][1]})),total,max,silly,durationMinutes:Math.max(0,Math.round((ended-new Date(timer.startedAt))/60000)),endedEarly:Boolean(timer.endedEarly),createdAt:new Date().toISOString()});
        state.mockTimer = null; state.profile.xp = Number(state.profile.xp || 0) + 50; save(); render(); toast(`Mock saved: ${total}/${max} (${Math.round(total/max*100)}%). Now log the mistakes behind every lost mark.`);
      }
      else if (type === "audit-form") {
        const key = localDateKey(),daily = ensureDaily(key),answers = [0,1,2].map((index) => value(`answer-${index}`)),counts = answers.map(wordCount);
        if (counts.some((count) => count < 15)) { counts.forEach((count,index) => document.getElementById(`audit-${index}`)?.setAttribute("aria-invalid",count < 15 ? "true" : "false")); const first = counts.findIndex((count) => count < 15); document.getElementById(`audit-${first}`)?.focus(); toast("Each audit answer needs at least 15 specific words. Vague answers cannot close the day.","error"); return; }
        const canClose = nowMinutes() >= 1200 || state.settings.allowEarlyAudit;
        if (!canClose) { daily.auditDraft = {answers,updatedAt:new Date().toISOString()}; save(); render(); toast("Draft saved. Return after 20:00 for the final Day Score."); return; }
        const result = calculateDayScore(key,answers); daily.audit = {answers,...result,closedAt:new Date().toISOString()}; daily.closed = true; daily.winddownDismissed = true; daily.auditDraft = null; state.profile.xp = Number(state.profile.xp || 0) + Math.round(result.score / 10); save(); ui.showAuditAnswers = false; render(); window.scrollTo(0,0); toast(`Day closed with ${result.score}/100. Hard rest now.`);
      }
      else if (type === "log-distraction") { logManualDistraction(value("note")); }
      else if (type === "save-recovery") {
        const startDate = value("startDate"),examDate = value("examDate"),reExamDate = value("reExamDate"),label = value("reExamLabel"),enabled = data.get("reExamEnabled") === "on";
        const subjects = [...new Set(data.getAll("reExamSubject").filter((subject) => SUBJECTS.includes(subject)))];
        if (![startDate,examDate,reExamDate].every(validDateKey)) { toast("Enter valid planning, re-exam and final-board dates.","error"); return; }
        if (dayDiff(examDate,startDate) < 0) { toast("The final-board date cannot be before the planning start date.","error"); return; }
        if (!label) { toast("Add a short re-exam label.","error"); return; }
        if (enabled && !subjects.length) { toast("Select at least one re-exam subject, or disable recovery mode.","error"); return; }
        const priorities = {};
        for (const subject of SUBJECTS) {
          const priority = Number(value(`subjectPriority-${subject}`));
          if (!Number.isInteger(priority) || priority < 1 || priority > 999) { toast(`Enter a whole-number subject priority from 1 to 999 for ${subject}.`,"error"); return; }
          priorities[subject] = priority;
        }
        state.profile.startDate = startDate; state.profile.examDate = examDate;
        state.profile.reExam = {...state.profile.reExam,enabled,date:reExamDate,label,subjects};
        state.settings.plannerMode = value("plannerMode") === "weighted" ? "weighted" : "priority";
        state.settings.prerequisiteStage = ["theory","ncert","pyqs"].includes(value("prerequisiteStage")) ? value("prerequisiteStage") : "pyqs";
        state.settings.pauseNonReExam = data.get("pauseNonReExam") === "on";
        state.settings.subjectPriority = {...state.settings.subjectPriority,...priorities};
        save(); render(); toast("Exams, recovery subjects and planning behaviour saved. Use Apply to Today to rebuild unfinished generated tasks.");
      }
      else if (type === "save-chapter-meta") {
        const subject = value("subject");
        if (!SUBJECTS.includes(subject)) { toast("Unknown subject; no changes were saved.","error"); return; }
        const candidate = normalizeChapterMeta(state.chapterMeta);
        for (const chapter of subjectChapters(subject)) {
          const priority = Number(value(`priority-${chapter.id}`));
          if (!Number.isInteger(priority) || priority < 1 || priority > 999) { toast(`Enter a whole-number priority from 1 to 999 for ${chapter.name}.`,"error"); return; }
          const prerequisites = [...new Set(data.getAll(`required-${chapter.id}`))],recommended = [...new Set(data.getAll(`recommended-${chapter.id}`))];
          for (const dependency of [...prerequisites,...recommended]) {
            if (!getChapter(dependency)) { toast(`Unknown prerequisite ID ${dependency}; no changes were saved.`,"error"); return; }
            if (dependency === chapter.id) { toast(`${chapter.name} cannot depend on itself.`,"error"); return; }
          }
          candidate[chapter.id] = {priority,prerequisites,recommended:recommended.filter((id) => !prerequisites.includes(id))};
        }
        const problems = chapterMetaProblems(candidate);
        if (problems.length) { toast(`No changes saved. ${problems.slice(0,3).join(" ")}`,"error"); return; }
        state.chapterMeta = candidate; save(); render(); toast(`${subject} order and prerequisite rules saved. Use Apply to Today to rebuild unfinished generated tasks.`);
      }
      else if (type === "save-profile") { state.profile.name = value("name"); state.profile.examDate = value("examDate"); state.settings.wake = value("wake"); state.settings.sleep = value("sleep"); save(); render(); toast("Profile and day boundaries saved."); }
      else if (type === "save-preferences") {
        state.settings.theme = value("theme") === "light" ? "light" : "dark"; state.settings.fontSize = clamp(Number(value("fontSize")) || 100,85,125); state.settings.pomodoro = data.get("pomodoro") === "on"; state.settings.sundayLight = data.get("sundayLight") === "on"; state.settings.focusCheckRequired = data.get("focusCheckRequired") === "on"; state.settings.allowEarlyAudit = data.get("allowEarlyAudit") === "on"; state.settings.weeklyMockDay = Number(value("weeklyMockDay")); save(); applyPreferences(); render(); toast("Preferences saved.");
      }
      else if (type === "save-targets") {
        Object.keys(state.settings.targets).forEach((key) => { const goal = clamp(Math.round(Number(value(key)) || state.settings.targets[key]),1,500); state.settings.targets[key] = goal; const target = ensureDaily(localDateKey()).targets[key]; if (target) target.goal = goal; }); save(); render(); toast("Daily targets saved.");
      }
      else if (type === "save-subjects") {
        SUBJECTS.forEach((subject) => { state.settings.activeSubjects[subject] = data.get(`active-${subject}`) === "on"; state.settings.subjectWeights[subject] = clamp(Number(value(`weight-${subject}`)) || 1,0.2,3); }); save(); render(); toast("Subjects and planning weights saved.");
      }
      else if (type === "save-schedule") {
        const scheduleType = value("scheduleType"),current = state.settings.schedules[scheduleType],updated = current.map((slot,index) => ({...slot,title:value(`title-${index}`),subject:value(`subject-${index}`),start:value(`start-${index}`),end:value(`end-${index}`),kind:value(`kind-${index}`)}));
        if (updated.some((slot) => !slot.title || !slot.start || !slot.end || timeToMinutes(slot.end) <= timeToMinutes(slot.start))) { toast("Every slot needs a title and an end time after its start time. Overnight slots are not supported.","error"); return; }
        state.settings.schedules[scheduleType] = updated; save(); render(); toast(`${scheduleType === "sunday" ? "Sunday" : "Weekday"} schedule saved. Existing generated tasks were not rewritten.`);
      }
      else if (type === "save-notifications") { Object.keys(state.settings.notificationTimes).forEach((key) => { state.settings.notificationTimes[key] = value(`time-${key}`); state.settings.notificationTemplates[key] = value(`text-${key}`); }); save(); render(); toast("Reminder times and text saved. Export a fresh .ics file to update calendar alerts."); }
      else if (type === "save-lockdown") { ["android","ios","desktop","phoneAway"].forEach((key) => { state.lockdown[key] = data.get(key) === "on"; }); save(); render(); toast("Lockdown checklist saved. Verify the actual OS settings too."); }
    } catch (error) { console.error(error); toast("The form could not be saved. Check the fields and try again.","error"); }
  });

  function bytesToBase64Url(bytes) {
    let binary = ""; const array = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    for (let index = 0; index < array.length; index += 32768) binary += String.fromCharCode(...array.subarray(index,index + 32768));
    return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  }
  function base64UrlToBytes(text) {
    const base64 = text.replace(/-/g,"+").replace(/_/g,"/"),padded = base64 + "=".repeat((4 - base64.length % 4) % 4),binary = atob(padded);
    return Uint8Array.from(binary,(char) => char.charCodeAt(0));
  }
  async function packSnapshot(snapshot) {
    const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
    if ("CompressionStream" in window) {
      try { const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip")),compressed = await new Response(stream).arrayBuffer(); return `z${bytesToBase64Url(compressed)}`; }
      catch { /* Fall back to readable base64url JSON on older browsers. */ }
    }
    return `j${bytesToBase64Url(bytes)}`;
  }
  async function unpackSnapshot(packed) {
    const prefix = packed[0],bytes = base64UrlToBytes(packed.slice(1)); let jsonBytes = bytes;
    if (prefix === "z") { if (!("DecompressionStream" in window)) throw new Error("This browser cannot decompress the snapshot"); const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")); jsonBytes = new Uint8Array(await new Response(stream).arrayBuffer()); }
    else if (prefix !== "j") throw new Error("Unknown snapshot format");
    const snapshot = JSON.parse(new TextDecoder().decode(jsonBytes)); if (!snapshot || !Array.isArray(snapshot.subjects)) throw new Error("Invalid snapshot"); return snapshot;
  }
  function snapshotData() {
    const key = localDateKey(),dates = Array.from({length:7},(_,index) => addDays(key,index - 6)),stats = taskStats(key);
    return {v:1,name:state.profile.name,track:state.profile.scienceTrack,date:key,daysLeftLabel:daysLeftLabel(),streak:currentStreak(),mastered:activeChapters().filter((chapter) => fullyMastered(chapter.id)).length,totalChapters:activeChapters().length,weeklyHours:Math.round(sum(state.sessions.filter((session) => dates.includes(session.date)).map((session) => session.minutes))/60*10)/10,tasksDone:stats.done,tasksTotal:stats.total,distractions:distractionStats(key).count,subjects:SUBJECTS.map((subject) => { const data = subjectStats(subject); return {name:subject,percent:data.percent,securedMarks:data.securedMarks,totalMarks:data.totalMarks}; })};
  }
  async function createShareUrl() {
    toast("Compressing a read-only snapshot in your browser…"); const packed = await packSnapshot(snapshotData()),base = location.href.split("#")[0]; ui.shareUrl = `${base}#snapshot=${packed}`; route = "profile"; render(); toast("Snapshot URL created. Nothing was uploaded; share it only with your accountability partner.");
  }
  async function shareProgressImage() {
    const snapshot = snapshotData(),canvas = document.createElement("canvas"); canvas.width = 1200; canvas.height = 630;
    const context = canvas.getContext("2d"); context.fillStyle = "#0b1020"; context.fillRect(0,0,1200,630); context.fillStyle = "#172238"; context.fillRect(0,0,1200,92); context.fillStyle = "#8ca8ff"; context.beginPath(); context.arc(1100,40,180,0,Math.PI*2); context.fill();
    context.fillStyle = "#8ca8ff"; context.font = "700 24px system-ui"; context.fillText("BOARDTOPPER OS · READ-ONLY PROGRESS",64,58);
    context.fillStyle = "#f3f6fc"; context.font = "800 46px system-ui"; context.fillText(String(snapshot.name || "Student").slice(0,32),64,160); context.fillStyle = "#a9b5c9"; context.font = "22px system-ui"; context.fillText(`${snapshot.date} · ${snapshot.daysLeftLabel}`,64,202);
    const metrics = [[String(snapshot.streak),"DAY STREAK"],[`${snapshot.mastered}/${snapshot.totalChapters}`,"MASTERED"],[`${snapshot.weeklyHours}h`,"WEEK FOCUS"],[`${snapshot.tasksDone}/${snapshot.tasksTotal}`,"TASKS TODAY"]];
    metrics.forEach((metric,index) => { const x = 64 + index * 275; context.fillStyle = "#111b2e"; context.fillRect(x,240,250,120); context.fillStyle = "#63d7b5"; context.font = "800 42px system-ui"; context.fillText(metric[0],x+20,292); context.fillStyle = "#a9b5c9"; context.font = "18px system-ui"; context.fillText(metric[1],x+20,332); });
    snapshot.subjects.forEach((subject,index) => { const y = 410 + index * 38; context.fillStyle = "#f3f6fc"; context.font = "20px system-ui"; context.fillText(subject.name,64,y); context.fillStyle = "#28364e"; context.fillRect(360,y-17,650,16); context.fillStyle = "#6f8ff5"; context.fillRect(360,y-17,650*clamp(subject.percent,0,100)/100,16); context.fillStyle = "#a9b5c9"; context.fillText(`${subject.percent}%`,1030,y); });
    const blob = await new Promise((resolve) => canvas.toBlob(resolve,"image/png")); if (!blob) throw new Error("Canvas export failed"); downloadBlob(`boardtopper-progress-${localDateKey()}.png`,blob,"image/png"); toast("Progress image downloaded. Review it before sharing.");
  }
  async function importBackup(file) {
    if (file.size > 15 * 1024 * 1024) { toast("Backup is too large for this offline app (15 MB maximum).","error"); return; }
    try {
      const candidate = JSON.parse(await file.text()); if (!candidate || candidate.version !== 1 || !candidate.profile || !candidate.chapters) throw new Error("Invalid backup");
      const metaProblems = chapterMetaProblems(candidate.chapterMeta);
      if (metaProblems.length) throw new Error(`Chapter metadata: ${metaProblems.slice(0,4).join(" ")}`);
      state = normalizeState(candidate); syncSubjectTrack(); state.onboarded = Boolean(candidate.onboarded); activeDate = localDateKey(); route = state.onboarded ? "today" : "onboarding"; save(); applyPreferences(); render(); toast("Backup imported and validated. Review your chapter matrix and settings.");
    } catch (error) { console.warn("Import rejected; previous local data was preserved.",error); toast(`Import failed: ${error.message || "this is not a valid BoardTopper OS version-1 JSON backup."} Your previous local data was not replaced.`,"error"); }
  }
  async function openSharedSnapshot() {
    if (!location.hash.startsWith("#snapshot=")) { if (snapshotMode) { snapshotMode = false; currentSnapshot = null; render(); } return; }
    snapshotMode = true; currentSnapshot = null; closeFocus(); render();
    try { currentSnapshot = await unpackSnapshot(location.hash.slice("#snapshot=".length)); render(); }
    catch (error) { console.error(error); app.innerHTML = `<section class="card danger"><h1>Snapshot could not be opened</h1><p>The link may be incomplete or this browser may not support its compression format. Ask the student for a new link or a progress image.</p><a class="button primary" href="${esc(location.href.split("#")[0])}">Open BoardTopper OS</a></section>`; updateNav(); }
  }
  document.addEventListener("visibilitychange", () => {
    const timer = state?.timer; if (!timer?.running || timer.paused || timer.completed) { if (!document.hidden) requestWakeLock(); return; }
    const now = Date.now();
    if (document.hidden) { if (!timer.hiddenAt) timer.hiddenAt = now; releaseWakeLock(); return; }
    if (timer.hiddenAt) {
      const away = Math.max(0,Math.round((now - Number(timer.hiddenAt)) / 1000)),hiddenAt = timer.hiddenAt; timer.hiddenAt = 0; timer.lastTickAt = now; timer.distractions = Number(timer.distractions || 0) + 1;
      const daily = ensureDaily(timer.date); daily.distractions.push({at:new Date(hiddenAt).toISOString(),seconds:away,slotId:timer.slotId,auto:true}); save();
      const minutes = Math.floor(away/60),seconds = away%60; render(); if (!focusScreen.hidden) renderFocus(); toast(`You left for ${minutes ? `${minutes}m` : ""}${seconds}s. Distraction #${daily.distractions.length} today. Return to the exact step.`,"warning");
    }
    timerTick(); requestWakeLock();
  });
  window.addEventListener("hashchange",openSharedSnapshot);
  window.addEventListener("pagehide",() => { if (state) save(); });
  window.addEventListener("online",() => { updateHeader(); toast("Back online. Core app features still work offline."); });
  window.addEventListener("offline",() => { updateHeader(); toast("Offline mode. Your planner, timers and logs remain available.","warning"); });
  window.addEventListener("beforeinstallprompt",(event) => { event.preventDefault(); deferredInstall = event; updateHeader(); });
  window.addEventListener("appinstalled",() => { deferredInstall = null; updateHeader(); toast("BoardTopper OS installed."); });

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
    navigator.serviceWorker.register("./sw.js").then(() => { swReady = true; updateHeader(); }).catch((error) => console.warn("Service worker registration failed",error));
  }
  function init() {
    loadState(); applyPreferences(); activeDate = localDateKey();
    if (state.onboarded) { ensureDaily(activeDate); syncMistakeTasks(activeDate); }
    render(); if (location.hash.startsWith("#snapshot=")) openSharedSnapshot();
    if (document.readyState === "complete") registerServiceWorker(); else window.addEventListener("load",registerServiceWorker,{once:true});
    setInterval(() => {
      const today = localDateKey();
      if (today !== activeDate) { activeDate = today; lastCurrentSlot = ""; if (state.onboarded) { ensureDaily(today); syncMistakeTasks(today); } render(); }
      timerTick(); mockTick(); updateLiveUI();
      const now = Date.now(); if (now - lastNotificationCheck > 30000) { lastNotificationCheck = now; checkNotifications(); }
      maybeWindDown();
    },1000);
  }

  init();
})();
