(function() {

// ===================================================================
// ============ STATE ===============================================
// ===================================================================

let questions = [], userAnswers = [], currentQuestionIndex = 0, startTime;
let quizMode = 'practice', quizTopics = ['Sawal Jawab'], questionCount = 10;
let myChart = null, quizTimerInterval, audioCtx = null;

// User profile (one-time login)
let userProfile = null; // { name, city, countryCode, phone }

// Proctoring
let proctor = {
mediaStream: null,
audioCtx: null, audioAnalyser: null, audioDataArr: null, audioRaf: null,
warnings: 0, disqualified: false,
camGranted: false, micGranted: false, fsReady: false,
active: false,
loudCount: 0,
// Head-gesture tracking
faceDetector: null,
faceTrackingActive: false,
faceTrackingRaf: null,
faceLastSeenAt: 0,
faceMissingFrames: 0,
faceAwayFrames: 0,
gestureBaseline: null, // baseline center X,Y of face
gestureViolationCount: 0,
};

// ===================================================================
// ============ UI REFERENCES =======================================
// ===================================================================

const ui = {
appContainer: document.getElementById('app-container'),
introAnimation: document.getElementById('intro-animation'),
startScreen: document.getElementById('start-screen'),
quizScreen: document.getElementById('quiz-screen'),
resultScreen: document.getElementById('result-screen'),
startBtn: document.getElementById('start-btn'),
restartBtn: document.getElementById('restart-btn'),
fullscreenBtn: document.getElementById('fullscreen-btn'),
fullscreenReview: document.getElementById('fullscreen-review'),
fullscreenContent: document.getElementById('fullscreen-content'),
closeFullscreenBtn: document.getElementById('close-fullscreen-btn'),
questionCounter: document.getElementById('question-counter'),
quizTimer: document.getElementById('quiz-timer'),
questionText: document.getElementById('question-text'),
optionsContainer: document.getElementById('options-container'),
backBtn: document.getElementById('back-btn'),
nextBtn: document.getElementById('next-btn'),
progressBar: document.getElementById('progress-bar'),
finalScore: document.getElementById('final-score'),
finalPercentage: document.getElementById('final-percentage'),
finalTime: document.getElementById('final-time'),
resultMessage: document.getElementById('result-message'),
answersList: document.getElementById('answers-list'),
quizModeSelector: document.getElementById('quiz-mode-selector'),
modePracticeBtn: document.getElementById('mode-practice'),
modeExamBtn: document.getElementById('mode-exam'),
quizTopicSelector: document.getElementById('quiz-topic-selector'),
sawalJawabRangeSection: document.getElementById('sawal-jawab-range-section'),
startQuestionInput: document.getElementById('start-question'),
endQuestionInput: document.getElementById('end-question'),
questionCountInput: document.getElementById('question-count-input'),
resultChart: document.getElementById('resultChart'),
formError: document.getElementById('form-error'),
examModeHint: document.getElementById('exam-mode-hint'),
// Login
loginModal: document.getElementById('login-modal-overlay'),
loginTitle: document.getElementById('login-title'),
loginSubtitle: document.getElementById('login-subtitle'),
loginSavedNote: document.getElementById('login-saved-note'),
loginName: document.getElementById('login-name'),
loginCity: document.getElementById('login-city'),
loginPhone: document.getElementById('login-phone'),
countryCode: document.getElementById('country-code'),
loginSaveBtn: document.getElementById('login-save-btn'),
loginCancelBtn: document.getElementById('login-cancel-btn'),
nameError: document.getElementById('name-error'),
cityError: document.getElementById('city-error'),
phoneError: document.getElementById('phone-error'),
// Profile chip
userProfileChip: document.getElementById('user-profile-chip'),
profileAvatar: document.getElementById('profile-avatar'),
profileName: document.getElementById('profile-name'),
profileMeta: document.getElementById('profile-meta'),
profileEditBtn: document.getElementById('profile-edit-btn'),
// Proctor
permScreen: document.getElementById('exam-permission-screen'),
camChip: document.getElementById('cam-chip'),
micChip: document.getElementById('mic-chip'),
fsChip: document.getElementById('fs-chip'),
faceChip: document.getElementById('face-chip'),
consentCheck: document.getElementById('consent-check'),
grantPermsBtn: document.getElementById('grant-permissions-btn'),
beginExamBtn: document.getElementById('begin-exam-btn'),
cancelExamBtn: document.getElementById('cancel-exam-btn'),
proctorPanel: document.getElementById('proctor-panel'),
proctorVideo: document.getElementById('proctor-video'),
faceOverlay: document.getElementById('face-overlay-canvas'),
audioMeterBar: document.getElementById('audio-meter-bar'),
warningCount: document.getElementById('warning-count'),
proctorStatus: document.getElementById('proctor-status'),
gestureStatus: document.getElementById('gesture-status'),
// Modals
warningModal: document.getElementById('warning-modal'),
warningReason: document.getElementById('warning-reason'),
ackWarningBtn: document.getElementById('acknowledge-warning-btn'),
disqualifyModal: document.getElementById('disqualify-modal'),
disqualifyReason: document.getElementById('disqualify-reason'),
disqualifyOkBtn: document.getElementById('disqualify-ok-btn'),
// Exam header
examCandidate: document.getElementById('exam-candidate'),
examWarnings: document.getElementById('exam-warnings'),
violationBanner: document.getElementById('violation-banner'),
disqualifiedBanner: document.getElementById('disqualified-banner')
};

// ===================================================================
// ============ QUESTIONS ===========================================
// ===================================================================

const allQuestions = [
{ id: 1, question: "Q.1: આપણા ઈષ્ટદેવ કોણ છે?", options: ["શ્રીકૃષ્ણ", "શ્રી રામ", "શ્રી સ્વામિનારાયણ ભગવાન", "શ્રીજી મહારાજ"], correctAnswer: 2, topic: 'Sawal Jawab' },
{ id: 8, question: "Q.8: આપણો મત કયો છે?", options: ["અદ્વૈત", "દ્વૈત", "વિશિષ્ટાદ્વૈત", "શુદ્ધાદ્વૈત"], correctAnswer: 2, topic: 'Sawal Jawab' },
{ id: 356, question: "ગઢડા પ્રથમ-૧ મુજબ, ભગવાનનો ભક્ત દેહ મૂકીને કેવા દેહને પામે છે?", options: ["માયિક દેહ", "બ્રહ્મમય દેહ", "પંચભૂતનો દેહ", "તેજોમય દેહ"], correctAnswer: 1, topic: 'Vachnamrutam' },
{ id: 361, question: "શિક્ષાપત્રીના પ્રથમ શ્લોકમાં કોનું ધ્યાન ધરવામાં આવ્યું છે?", options: ["શ્રી રાધાજીનું", "શ્રી લક્ષ્મીજીનું", "શ્રીકૃષ્ણ ભગવાનનું (રાધા અને લક્ષ્મી સહિત)", "શ્રી સહજાનંદ સ્વામીનું"], correctAnswer: 2, topic: 'Shikshapatri' },
{ id: 366, question: "'વંદુ સહજાનંદ રસરૂપ' પદના રચયિતા કોણ છે?", options: ["પ્રેમસખી (સદ્. પ્રેમાનંદ સ્વામી)", "મુક્તાનંદ સ્વામી", "ભૂમાનંદ સ્વામી", "બ્રહ્માનંદ સ્વામી"], correctAnswer: 0, topic: 'Vandu' },
{ id: 371, question: "ઓરડાના ૧ પદમાં, આજ મારે ઓરડે રે, કોણ આવ્યા?", options: ["અવિનાશી અલબેલ", "નટવર નાગર", "સુંદર શ્યામ", "મદન મોહન"], correctAnswer: 0, topic: 'Orada' },
{ id: 376, question: "આરતી 'જય સદગુરુ સ્વામી' કોણે રચી છે?", options: ["સદ્. મુક્તાનંદ સ્વામી", "સદ્. પ્રેમાનંદ સ્વામી", "સદ્. નિષ્કુળાનંદ સ્વામી"], correctAnswer: 0, topic: 'Aarti' },
{ id: 381, question: "થાળ 'જમો થાળ જીવન જાઉં વારી' કોણે રચ્યો છે?", options: ["સદ્. ભૂમાનંદ સ્વામી", "સદ્. પ્રેમાનંદ સ્વામી", "સદ્. બ્રહ્માનંદ સ્વામી"], correctAnswer: 1, topic: 'Thal' },
{ id: 386, question: "પ્રાર્થનામાં ભક્ત કોને નમન કરે છે?", options: ["વિશ્વપાળને", "માતા-પિતાને", "રાજાને"], correctAnswer: 0, topic: 'Prathana' },
{ id: 357, question: "ગઢડા પ્રથમ-૪ વચનામૃત ક્યારે કહેવાયું હતું?", options: ["સંવત ૧૮૭૬, માગશર સુદિ ૪", "સંવત ૧૮૭૬, માગશર સુદિ ૭", "સંવત ૧૮૭૬, પોષ સુદિ ૪", "સંવત ૧૮૭૬, માગશર વદિ ૫"], correctAnswer: 1, topic: 'Vachnamrutam' }
];

// ===================================================================
// ============ ONE-TIME LOGIN ======================================
// ===================================================================

const STORAGE_KEY = 'satsangQuiz_userProfile_v1';

function loadProfile() {
try {
const raw = localStorage.getItem(STORAGE_KEY);
if (!raw) return null;
const data = JSON.parse(raw);
if (data && data.name && data.city && data.phone && data.countryCode) {
return data;
}
} catch(e) { console.warn('Profile load failed', e); }
return null;
}

function saveProfile(p) {
try {
localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
return true;
} catch(e) {
console.warn('Profile save failed', e);
return false;
}
}

function showProfileChip() {
if (!userProfile) { ui.userProfileChip.classList.add('hidden'); return; }
ui.userProfileChip.classList.remove('hidden');
const initials = userProfile.name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
ui.profileAvatar.textContent = initials || '?';
ui.profileName.textContent = userProfile.name;
ui.profileMeta.textContent = `${userProfile.city} • ${userProfile.countryCode} ${userProfile.phone}`;
}

function openLoginModal(isEdit = false) {
ui.nameError.textContent = '';
ui.cityError.textContent = '';
ui.phoneError.textContent = '';
ui.loginName.classList.remove('invalid');
ui.loginCity.classList.remove('invalid');
ui.loginPhone.classList.remove('invalid');

if (isEdit && userProfile) {
ui.loginTitle.textContent = '|| તમારી માહિતી અપડેટ કરો ||';
ui.loginSubtitle.textContent = 'જરૂરી હોય તે ફેરફાર કરો.';
ui.loginSavedNote.classList.remove('hidden');
ui.loginCancelBtn.classList.remove('hidden');
ui.loginName.value = userProfile.name;
ui.loginCity.value = userProfile.city;
ui.loginPhone.value = userProfile.phone;
ui.countryCode.value = userProfile.countryCode;
} else {
ui.loginTitle.textContent = '|| જય શ્રી સ્વામિનારાયણ ||';
ui.loginSubtitle.textContent = 'પ્રથમ વખત આવ્યા છો? કૃપા કરીને તમારી માહિતી ભરો.';
ui.loginSavedNote.classList.remove('hidden');
ui.loginCancelBtn.classList.add('hidden');
ui.loginName.value = '';
ui.loginCity.value = '';
ui.loginPhone.value = '';
ui.countryCode.value = '+91';
}
updatePhoneMaxLength();
ui.loginModal.classList.add('active');
setTimeout(() => ui.loginName.focus(), 200);
}

function closeLoginModal() {
ui.loginModal.classList.remove('active');
}

// --- Validation helpers ---
function validateName(name) {
const trimmed = name.trim();
if (!trimmed) return 'નામ આવશ્યક છે';
if (trimmed.length < 2) return 'નામ ઓછામાં ઓછા 2 અક્ષરનું હોવું જોઈએ';
// Letters (English + Gujarati + Hindi/Devanagari) + spaces + dots only
const letterRegex = /^[A-Za-z\u0A80-\u0AFF\u0900-\u097F\s.'-]+$/;
if (!letterRegex.test(trimmed)) return 'નામમાં માત્ર અક્ષરો જ હોવા જોઈએ (કોઈ આંકડા નહીં)';
return null;
}

function validateCity(city) {
const trimmed = city.trim();
if (!trimmed) return 'શહેર / ગામ આવશ્યક છે';
if (trimmed.length < 2) return 'ઓછામાં ઓછા 2 અક્ષર જરૂરી';
// Allow letters + spaces + commas/dots/hyphens
const cityRegex = /^[A-Za-z\u0A80-\u0AFF\u0900-\u097F\s.,'-]+$/;
if (!cityRegex.test(trimmed)) return 'માત્ર અક્ષરો જ માન્ય છે';
return null;
}

function validatePhone(phone, expectedLen) {
if (!phone) return 'મોબાઈલ નંબર આવશ્યક છે';
if (!/^\d+$/.test(phone)) return 'માત્ર આંકડા (0-9) જ માન્ય છે';
if (phone.length !== expectedLen) return `નંબર ${expectedLen} અંકનો હોવો જોઈએ`;
// First digit can't be 0 in most cases (but allow for some countries)
if (expectedLen === 10 && /^[01]/.test(phone)) return 'પ્રથમ આંકડો 0 અથવા 1 ન હોઈ શકે';
return null;
}

function getExpectedPhoneLen() {
const opt = ui.countryCode.options[ui.countryCode.selectedIndex];
return parseInt(opt.dataset.len || '10', 10);
}

function updatePhoneMaxLength() {
const len = getExpectedPhoneLen();
ui.loginPhone.setAttribute('maxlength', len);
ui.loginPhone.setAttribute('placeholder', `${len} અંકનો નંબર`);
}

// Live filtering: name = strip digits/symbols-not-allowed, phone = strip non-digits
ui.loginName.addEventListener('input', (e) => {
let v = e.target.value;
v = v.replace(/[^A-Za-z\u0A80-\u0AFF\u0900-\u097F\s.'-]/g, '');
e.target.value = v;
ui.nameError.textContent = '';
ui.loginName.classList.remove('invalid');
});
ui.loginCity.addEventListener('input', (e) => {
let v = e.target.value;
v = v.replace(/[^A-Za-z\u0A80-\u0AFF\u0900-\u097F\s.,'-]/g, '');
e.target.value = v;
ui.cityError.textContent = '';
ui.loginCity.classList.remove('invalid');
});
ui.loginPhone.addEventListener('input', (e) => {
let v = e.target.value.replace(/\D/g, '');
const max = getExpectedPhoneLen();
if (v.length > max) v = v.slice(0, max);
e.target.value = v;
ui.phoneError.textContent = '';
ui.loginPhone.classList.remove('invalid');
});
ui.countryCode.addEventListener('change', () => {
updatePhoneMaxLength();
// Trim if too long for new country
const max = getExpectedPhoneLen();
if (ui.loginPhone.value.length > max) {
ui.loginPhone.value = ui.loginPhone.value.slice(0, max);
}
});

ui.loginSaveBtn.addEventListener('click', () => {
const name = ui.loginName.value.trim();
const city = ui.loginCity.value.trim();
const countryCode = ui.countryCode.value;
const phone = ui.loginPhone.value.trim();
const expectedLen = getExpectedPhoneLen();

let valid = true;
const nameErr = validateName(name);
const cityErr = validateCity(city);
const phoneErr = validatePhone(phone, expectedLen);

if (nameErr) { ui.nameError.textContent = nameErr; ui.loginName.classList.add('invalid'); valid = false; }
if (cityErr) { ui.cityError.textContent = cityErr; ui.loginCity.classList.add('invalid'); valid = false; }
if (phoneErr) { ui.phoneError.textContent = phoneErr; ui.loginPhone.classList.add('invalid'); valid = false; }

if (!valid) return;

userProfile = { name, city, countryCode, phone, savedAt: Date.now() };
const ok = saveProfile(userProfile);
if (!ok) {
alert('Could not save your info to this device. Please ensure cookies/storage are enabled.');
return;
}
showProfileChip();
closeLoginModal();
});

ui.loginCancelBtn.addEventListener('click', closeLoginModal);
ui.profileEditBtn.addEventListener('click', () => openLoginModal(true));

// ===================================================================
// ============ AUDIO FEEDBACK ======================================
// ===================================================================

function initAudio() {
if (!audioCtx) {
try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
catch(e) { console.error("Web Audio API is not supported."); }
}
}
function playSound(isCorrect) {
if (!audioCtx) return;
const oscillator = audioCtx.createOscillator();
const gainNode = audioCtx.createGain();
oscillator.connect(gainNode);
gainNode.connect(audioCtx.destination);
gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
oscillator.type = isCorrect ? 'sine' : 'square';
oscillator.frequency.setValueAtTime(isCorrect ? 800 : 200, audioCtx.currentTime);
oscillator.start(audioCtx.currentTime);
gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.3);
oscillator.stop(audioCtx.currentTime + 0.3);
}
function triggerHapticFeedback(isCorrect) {
if ('vibrate' in navigator) navigator.vibrate(isCorrect ? 50 : [100, 50, 100]);
}

// ===================================================================
// ============ PROCTORING (camera/mic + head gestures) ============
// ===================================================================

function createWatermark(text) {
const wm = document.createElement('div');
wm.id = 'exam-watermark';
for (let i = 0; i < 150; i++) {
const span = document.createElement('span');
span.textContent = text + '  ';
wm.appendChild(span);
}
document.body.appendChild(wm);
}
function removeWatermark() {
const wm = document.getElementById('exam-watermark');
if (wm) wm.remove();
}

function openProctorSetup() {
ui.formError.textContent = '';
if (!userProfile) { openLoginModal(false); return; }
if (quizTopics.length === 0) { ui.formError.textContent = 'કૃપા કરીને ઓછામાં ઓછો એક વિષય પસંદ કરો.'; return; }

proctor.warnings = 0;
proctor.disqualified = false;
proctor.camGranted = false;
proctor.micGranted = false;
proctor.fsReady = false;
proctor.loudCount = 0;
proctor.faceMissingFrames = 0;
proctor.faceAwayFrames = 0;
proctor.gestureBaseline = null;
proctor.gestureViolationCount = 0;

updatePermChip(ui.camChip, 'fa-video', 'Camera', 'pending');
updatePermChip(ui.micChip, 'fa-microphone', 'Microphone', 'pending');
updatePermChip(ui.fsChip, 'fa-expand', 'Fullscreen', 'pending');
updatePermChip(ui.faceChip, 'fa-user-shield', 'Face tracker', 'pending');
ui.consentCheck.checked = false;
ui.beginExamBtn.disabled = true;
ui.permScreen.classList.add('active');
}

function updatePermChip(chip, icon, label, state) {
chip.classList.remove('granted', 'denied');
let statusText = 'pending';
if (state === 'granted') { chip.classList.add('granted'); statusText = 'ready'; }
else if (state === 'denied') { chip.classList.add('denied'); statusText = 'denied'; }
chip.innerHTML = `<i class="fas ${icon}"></i><span>${label}: ${statusText}</span>`;
}

async function requestProctorPermissions() {
try {
const stream = await navigator.mediaDevices.getUserMedia({
video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: 'user' },
audio: true
});
proctor.mediaStream = stream;
proctor.camGranted = true;
proctor.micGranted = true;
updatePermChip(ui.camChip, 'fa-video', 'Camera', 'granted');
updatePermChip(ui.micChip, 'fa-microphone', 'Microphone', 'granted');
ui.proctorVideo.srcObject = stream;

// Try to initialize FaceDetector (Chrome/Edge support)
try {
if ('FaceDetector' in window) {
proctor.faceDetector = new window.FaceDetector({ maxDetectedFaces: 2, fastMode: true });
updatePermChip(ui.faceChip, 'fa-user-shield', 'Face tracker', 'granted');
} else {
// Fallback: use brightness-based motion detection
proctor.faceDetector = null;
updatePermChip(ui.faceChip, 'fa-user-shield', 'Face tracker (basic)', 'granted');
}
} catch (e) {
console.warn('FaceDetector init failed, using fallback', e);
proctor.faceDetector = null;
updatePermChip(ui.faceChip, 'fa-user-shield', 'Face tracker (basic)', 'granted');
}

await requestFullscreenSafe();
checkReady();
} catch (err) {
proctor.camGranted = false;
proctor.micGranted = false;
updatePermChip(ui.camChip, 'fa-video', 'Camera', 'denied');
updatePermChip(ui.micChip, 'fa-microphone', 'Microphone', 'denied');
alert('Camera & microphone access is required to take the proctored exam.\n\nError: ' + err.message);
}
}

async function requestFullscreenSafe() {
try {
const el = document.documentElement;
if (el.requestFullscreen) await el.requestFullscreen();
else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
proctor.fsReady = true;
updatePermChip(ui.fsChip, 'fa-expand', 'Fullscreen', 'granted');
} catch (e) {
console.warn('Fullscreen request failed:', e);
}
}

function checkReady() {
const ok = proctor.camGranted && proctor.micGranted && ui.consentCheck.checked;
ui.beginExamBtn.disabled = !ok;
}

function setupAudioMonitor() {
if (!proctor.mediaStream) return;
try {
proctor.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const source = proctor.audioCtx.createMediaStreamSource(proctor.mediaStream);
proctor.audioAnalyser = proctor.audioCtx.createAnalyser();
proctor.audioAnalyser.fftSize = 512;
source.connect(proctor.audioAnalyser);
proctor.audioDataArr = new Uint8Array(proctor.audioAnalyser.frequencyBinCount);
tickAudioMeter();
} catch(e) { console.warn('Audio monitor failed:', e); }
}

function tickAudioMeter() {
if (!proctor.active || !proctor.audioAnalyser) return;
proctor.audioAnalyser.getByteTimeDomainData(proctor.audioDataArr);
let sum = 0;
for (let i = 0; i < proctor.audioDataArr.length; i++) {
const v = (proctor.audioDataArr[i] - 128) / 128;
sum += v * v;
}
const rms = Math.sqrt(sum / proctor.audioDataArr.length);
const level = Math.min(100, Math.round(rms * 1200));
ui.audioMeterBar.style.width = level + '%';
ui.proctorStatus.textContent = level > 18 ? "🎤 Voice Detected" : "🎤 Silent";
if (level > 25) {
proctor.loudCount++;
ui.proctorStatus.textContent = "🎤 Voice Detected";
if (proctor.loudCount > 15) {
proctor.loudCount = 0;
recordViolation("Continuous talking detected.");
}
} else {
proctor.loudCount = Math.max(0, proctor.loudCount - 1);
ui.proctorStatus.textContent = "🎤 Silent";
}
proctor.audioRaf = requestAnimationFrame(tickAudioMeter);
}

// ---- HEAD GESTURE / FACE TRACKING ----
async function startFaceTracking() {
proctor.faceTrackingActive = true;

const video = ui.proctorVideo;
const canvas = ui.faceOverlay;
const ctx = canvas.getContext('2d');

// Wait for video metadata
await new Promise(resolve => {
if (video.readyState >= 2) return resolve();
video.addEventListener('loadeddata', resolve, { once: true });
});

// Create offscreen canvas for fallback motion detection
const offCanvas = document.createElement('canvas');
offCanvas.width = 160;
offCanvas.height = 120;
const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
let prevFrame = null;
let baselineSamples = [];
let baselineDone = false;

const setStatus = (text, level) => {
ui.gestureStatus.textContent = text;
ui.gestureStatus.classList.remove('warn', 'alert');
if (level === 'warn') ui.gestureStatus.classList.add('warn');
if (level === 'alert') ui.gestureStatus.classList.add('alert');
};

const updateOverlay = () => {
canvas.width = video.clientWidth;
canvas.height = video.clientHeight;
};
updateOverlay();
window.addEventListener('resize', updateOverlay);

async function tick() {
if (!proctor.faceTrackingActive) return;

try {
if (proctor.faceDetector) {
// Real face detection
const faces = await proctor.faceDetector.detect(video);
ctx.clearRect(0, 0, canvas.width, canvas.height);

if (faces.length === 0) {
// No face
proctor.faceMissingFrames++;
if (proctor.faceMissingFrames > 20) { // ~3-4 seconds @ 15-20fps
proctor.faceMissingFrames = 0;
recordViolation('Your face was not visible to the camera.');
}
setStatus('⚠ No face detected', 'alert');
} else if (faces.length > 1) {
proctor.faceMissingFrames = 0;
recordViolation('Multiple people detected in front of the camera.');
setStatus(`⚠ ${faces.length} faces detected`, 'alert');
} else {
proctor.faceMissingFrames = 0;
const face = faces[0];
const bb = face.boundingBox;
const cx = bb.x + bb.width / 2;
const cy = bb.y + bb.height / 2;

// Set baseline (first 30 frames worth)
if (!baselineDone) {
baselineSamples.push({ cx, cy, w: bb.width, h: bb.height });
if (baselineSamples.length >= 20) {
const avg = baselineSamples.reduce((a, b) => ({
cx: a.cx + b.cx, cy: a.cy + b.cy, w: a.w + b.w, h: a.h + b.h
}), { cx:0, cy:0, w:0, h:0 });
proctor.gestureBaseline = {
cx: avg.cx / baselineSamples.length,
cy: avg.cy / baselineSamples.length,
w: avg.w / baselineSamples.length,
h: avg.h / baselineSamples.length,
videoW: video.videoWidth, videoH: video.videoHeight
};
baselineDone = true;
setStatus('✓ Calibration complete');
} else {
setStatus(`Calibrating... ${baselineSamples.length}/20`);
}
} else {
const b = proctor.gestureBaseline;
const dx = (cx - b.cx) / b.w; // proportion of head-width
const dy = (cy - b.cy) / b.h;

// Draw bounding box scaled to canvas
const scaleX = canvas.width / video.videoWidth;
const scaleY = canvas.height / video.videoHeight;
ctx.strokeStyle = '#22c55e';
ctx.lineWidth = 3;
ctx.strokeRect(bb.x * scaleX, bb.y * scaleY, bb.width * scaleX, bb.height * scaleY);

// Detect gesture: head turned away
const turnedAway = Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35;
const slightlyOff = Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3;

if (turnedAway) {
proctor.faceAwayFrames++;
ctx.strokeStyle = '#ef4444';
ctx.strokeRect(bb.x * scaleX, bb.y * scaleY, bb.width * scaleX, bb.height * scaleY);
let dir = '';
if (dx > 0.55) dir = 'left'; // mirrored
else if (dx < -0.55) dir = 'right';
else if (dy > 0.55) dir = 'down';
else if (dy < -0.55) dir = 'up';
setStatus(`⚠ Looking ${dir}`, 'alert');
if (proctor.faceAwayFrames > 15) { // ~2-3 seconds
proctor.faceAwayFrames = 0;
recordViolation(`You looked away from the screen (head turned ${dir}). Keep your eyes on the test.`);
}
} else if (slightlyOff) {
proctor.faceAwayFrames = Math.max(0, proctor.faceAwayFrames - 1);
setStatus('⚠ Slight head movement', 'warn');
} else {
proctor.faceAwayFrames = Math.max(0, proctor.faceAwayFrames - 2);
setStatus('👁 Looking forward');
}
}
}
} else {
// FALLBACK: brightness-region motion detection (rough — for browsers without FaceDetector)
offCtx.drawImage(video, 0, 0, offCanvas.width, offCanvas.height);
const frame = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);

if (prevFrame) {
// Compare brightness center-of-mass
const cx_now = brightnessCenter(frame);
if (!baselineDone) {
baselineSamples.push(cx_now);
if (baselineSamples.length >= 20) {
const avg = {
x: baselineSamples.reduce((a,b)=>a+b.x,0)/baselineSamples.length,
y: baselineSamples.reduce((a,b)=>a+b.y,0)/baselineSamples.length
};
proctor.gestureBaseline = avg;
baselineDone = true;
setStatus('✓ Calibration complete');
} else {
setStatus(`Calibrating... ${baselineSamples.length}/20`);
}
} else {
const b = proctor.gestureBaseline;
const dx = (cx_now.x - b.x) / offCanvas.width;
const dy = (cx_now.y - b.y) / offCanvas.height;

if (Math.abs(dx) > 0.18 || Math.abs(dy) > 0.18) {
proctor.faceAwayFrames++;
let dir = dx > 0.18 ? 'left' : (dx < -0.18 ? 'right' : (dy > 0.18 ? 'down' : 'up'));
setStatus(`⚠ Looking ${dir}`, 'alert');
if (proctor.faceAwayFrames > 60) {
proctor.faceAwayFrames = 0;
recordViolation(`Suspicious head movement detected (${dir}).`);
}
} else if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
setStatus('⚠ Slight movement', 'warn');
} else {
proctor.faceAwayFrames = Math.max(0, proctor.faceAwayFrames - 2);
setStatus('👁 Looking forward');
}
}
}
prevFrame = frame;
}
} catch (e) {
console.warn('Face tick error', e);
}

// Schedule next tick — ~6-10 fps is plenty
proctor.faceTrackingRaf = setTimeout(() => {
if (proctor.faceTrackingActive) requestAnimationFrame(tick);
}, 150);
}

tick();
}

function brightnessCenter(imgData) {
let sx = 0, sy = 0, total = 0;
const data = imgData.data;
const w = imgData.width, h = imgData.height;
for (let y = 0; y < h; y += 2) {
for (let x = 0; x < w; x += 2) {
const i = (y * w + x) * 4;
const lum = data[i] * 0.3 + data[i+1] * 0.59 + data[i+2] * 0.11;
sx += x * lum;
sy += y * lum;
total += lum;
}
}
return { x: total ? sx / total : w/2, y: total ? sy / total : h/2 };
}

function stopFaceTracking() {
proctor.faceTrackingActive = false;
if (proctor.faceTrackingRaf) clearTimeout(proctor.faceTrackingRaf);
const ctx = ui.faceOverlay.getContext('2d');
ctx.clearRect(0, 0, ui.faceOverlay.width, ui.faceOverlay.height);
}

function startProctoring() {
proctor.active = true;
ui.proctorPanel.classList.add('active');
document.body.classList.add('exam-mode-active');
ui.examCandidate.textContent = userProfile.name || '—';
ui.examWarnings.textContent = proctor.warnings;
ui.warningCount.textContent = proctor.warnings;

const watermarkData = `${userProfile.name} • ${userProfile.countryCode} ${userProfile.phone}`;
createWatermark(watermarkData);

setupAudioMonitor();
attachAntiCheatListeners();
startFaceTracking();
}

function stopProctoring() {
proctor.active = false;
ui.proctorPanel.classList.remove('active');
document.body.classList.remove('exam-mode-active');
removeWatermark();
stopFaceTracking();

if (proctor.audioRaf) cancelAnimationFrame(proctor.audioRaf);
if (proctor.mediaStream) {
proctor.mediaStream.getTracks().forEach(t => t.stop());
proctor.mediaStream = null;
}
if (proctor.audioCtx) {
try { proctor.audioCtx.close(); } catch(e) {}
proctor.audioCtx = null;
}
detachAntiCheatListeners();
if (document.fullscreenElement && document.exitFullscreen) {
document.exitFullscreen().catch(()=>{});
}
}

function recordViolation(reason) {
if (!proctor.active || proctor.disqualified) return;
proctor.warnings++;
ui.warningCount.textContent = proctor.warnings;
ui.examWarnings.textContent = proctor.warnings;
ui.violationBanner.textContent = `⚠ Violation: ${reason}`;
ui.violationBanner.classList.add('active');
setTimeout(() => ui.violationBanner.classList.remove('active'), 5000);

if (proctor.warnings === 1) {
ui.warningReason.textContent = reason;
ui.warningModal.classList.add('active');
} else if (proctor.warnings >= 2) {
proctor.disqualified = true;
ui.disqualifyReason.textContent = reason;
ui.disqualifyModal.classList.add('active');
}
}

// ---- Anti-cheat listeners ----
function onVisibilityChange() {
if (document.visibilityState === 'hidden') recordViolation('You switched tabs or minimized the window.');
}
function onWindowBlur() { recordViolation('Window lost focus — another app or window was opened.'); }
function onContextMenu(e) { e.preventDefault(); recordViolation('Right-click is disabled during the exam.'); }
function onCopy(e) { e.preventDefault(); recordViolation('Copying is disabled during the exam.'); }
function onPaste(e) { e.preventDefault(); recordViolation('Pasting is disabled during the exam.'); }
function onCut(e) { e.preventDefault(); recordViolation('Cutting is disabled during the exam.'); }
function onSelectStart(e) {
if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
e.preventDefault();
}
function onKeyDown(e) {
const k = e.key.toLowerCase();
const blocked =
e.ctrlKey || e.metaKey || e.altKey ||
k === 'f12' || k === 'f11' ||
(e.shiftKey && (k === 'i' || k === 'j' || k === 'c'));
if (blocked) {
e.preventDefault();
recordViolation(`Blocked keyboard shortcut detected (${(e.ctrlKey?'Ctrl+':'')}${(e.metaKey?'Cmd+':'')}${(e.altKey?'Alt+':'')}${(e.shiftKey?'Shift+':'')}${e.key.toUpperCase()}).`);
}
}
function onFullscreenChange() {
if (!document.fullscreenElement && proctor.active && !proctor.disqualified) {
recordViolation('You exited fullscreen mode.');
setTimeout(() => {
const el = document.documentElement;
if (el.requestFullscreen) el.requestFullscreen().catch(()=>{});
}, 200);
}
}
function onBeforeUnload(e) {
if (proctor.active) { e.preventDefault(); e.returnValue = ''; return ''; }
}
function attachAntiCheatListeners() {
document.addEventListener('visibilitychange', onVisibilityChange);
window.addEventListener('blur', onWindowBlur);
document.addEventListener('contextmenu', onContextMenu);
document.addEventListener('copy', onCopy);
document.addEventListener('paste', onPaste);
document.addEventListener('cut', onCut);
document.addEventListener('selectstart', onSelectStart);
document.addEventListener('keydown', onKeyDown);
document.addEventListener('fullscreenchange', onFullscreenChange);
window.addEventListener('beforeunload', onBeforeUnload);
}
function detachAntiCheatListeners() {
document.removeEventListener('visibilitychange', onVisibilityChange);
window.removeEventListener('blur', onWindowBlur);
document.removeEventListener('contextmenu', onContextMenu);
document.removeEventListener('copy', onCopy);
document.removeEventListener('paste', onPaste);
document.removeEventListener('cut', onCut);
document.removeEventListener('selectstart', onSelectStart);
document.removeEventListener('keydown', onKeyDown);
document.removeEventListener('fullscreenchange', onFullscreenChange);
window.removeEventListener('beforeunload', onBeforeUnload);
}

// ===================================================================
// ============ QUIZ CORE ===========================================
// ===================================================================

function updateQuizState() {
const progressPercentage = ((currentQuestionIndex + 1) / questions.length) * 100;
ui.progressBar.style.width = `${progressPercentage}%`;
ui.questionCounter.innerText = `પ્રશ્ન ${currentQuestionIndex + 1} / ${questions.length}`;
ui.backBtn.disabled = currentQuestionIndex === 0;
ui.nextBtn.innerText = currentQuestionIndex === questions.length - 1 ? 'પરિણામ જુઓ' : 'આગળનો પ્રશ્ન';
ui.nextBtn.disabled = true;
ui.backBtn.style.visibility = (quizMode === 'exam') ? 'hidden' : 'visible';
}

function displayQuestion() {
updateQuizState();
const q = questions[currentQuestionIndex];
ui.questionText.classList.remove('question-pop-in');
void ui.questionText.offsetWidth;
ui.questionText.classList.add('question-pop-in');
ui.questionText.innerText = q.question;
ui.optionsContainer.innerHTML = '';
const prefixes = ['A.', 'B.', 'C.', 'D.'];
q.options.forEach((option, index) => {
const button = document.createElement('button');
button.className = 'btn option-btn w-full p-4 rounded-lg text-lg';
button.style.animationDelay = `${index * 100}ms`;
const userAnswer = userAnswers[currentQuestionIndex];
if (userAnswer !== null && userAnswer.includes(index)) {
button.classList.add('selected');
ui.nextBtn.disabled = false;
}
button.innerHTML = `<span class="option-prefix">${prefixes[index]}</span> <span>${option}</span>`;
button.onclick = () => selectAnswer(index);
ui.optionsContainer.appendChild(button);
});
if (quizMode === 'practice' && userAnswers[currentQuestionIndex] !== null) {
showPracticeResultForCurrentQuestion();
}
}

function showPracticeResultForCurrentQuestion() {
const q = questions[currentQuestionIndex];
const userAnswer = userAnswers[currentQuestionIndex];
if (userAnswer === null) return;
const isCorrect = userAnswer.length === 1 && userAnswer[0] === q.correctAnswer;
Array.from(ui.optionsContainer.children).forEach(btn => {
btn.disabled = true;
btn.classList.remove('selected');
});
if (isCorrect) {
ui.optionsContainer.children[q.correctAnswer].classList.add('correct');
} else {
userAnswer.forEach(ansIndex => ui.optionsContainer.children[ansIndex].classList.add('incorrect'));
ui.optionsContainer.children[q.correctAnswer].classList.add('correct');
}
}

function selectAnswer(selectedIndex) {
if (quizMode === 'practice') {
if (userAnswers[currentQuestionIndex] !== null) return;
const q = questions[currentQuestionIndex];
const isCorrect = selectedIndex === q.correctAnswer;
playSound(isCorrect);
triggerHapticFeedback(isCorrect);
userAnswers[currentQuestionIndex] = [selectedIndex];
showPracticeResultForCurrentQuestion();
} else {
userAnswers[currentQuestionIndex] = [selectedIndex];
const options = Array.from(ui.optionsContainer.children);
options.forEach(btn => btn.classList.remove('selected'));
options[selectedIndex].classList.add('selected');
}
ui.nextBtn.disabled = false;
}

function submitQuiz(opts = {}) {
if (quizMode === 'exam') clearInterval(quizTimerInterval);
let score = 0;
userAnswers.forEach((answer, index) => {
const q = questions[index];
if (answer && answer.length === 1 && answer[0] === q.correctAnswer) score++;
});
if (quizMode === 'exam') stopProctoring();
showResult(score, opts.disqualified || false);
}

function showResult(score, disqualified) {
const endTime = new Date();
const timeTakenInSeconds = Math.round((endTime - startTime) / 1000);
const minutes = Math.floor(timeTakenInSeconds / 60);
const seconds = timeTakenInSeconds % 60;
const formattedTime = `${minutes} મિનિટ ${seconds} સેકન્ડ`;
ui.quizScreen.classList.add('hidden');
ui.resultScreen.classList.remove('hidden');
ui.disqualifiedBanner.classList.toggle('hidden', !disqualified);
ui.finalScore.innerText = `તમારો સ્કોર: ${score} / ${questions.length}`;
if (quizMode === 'exam') {
ui.finalTime.innerText = `સમય લીધો: ${formattedTime}`;
ui.finalTime.classList.remove('hidden');
} else {
ui.finalTime.classList.add('hidden');
}
const percentage = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
ui.finalPercentage.innerText = `ટકાવારી: ${percentage}%`;
let message = "";
if (disqualified) message = "તમને નિયમભંગને કારણે ગેરલાયક ઠેરવવામાં આવ્યા છે. 🚫";
else if (percentage >= 90) message = "અદ્ભુત! તમારું જ્ઞાન પ્રશંસનીય છે. 🙏";
else if (percentage >= 70) message = "ખૂબ સરસ! સારો પ્રયાસ છે. 👍";
else if (percentage >= 50) message = "સારો પ્રયાસ! થોડી વધુ મહેનતની જરૂર છે. 😊";
else message = "ફરી પ્રયાસ કરો. જ્ઞાન વધારતા રહો. 📚";
ui.resultMessage.innerText = message;
displayAnswers();
const correctAnswers = score;
const incorrectAnswers = questions.length - score;
if (myChart) myChart.destroy();
myChart = new Chart(ui.resultChart, {
type: 'doughnut',
data: {
labels: ['સાચા જવાબ', 'ખોટા જવાબ'],
datasets: [{
data: [correctAnswers, incorrectAnswers],
backgroundColor: ['rgba(34, 197, 94, 0.8)', 'rgba(239, 68, 68, 0.8)'],
borderColor: ['rgba(255, 255, 255, 1)', 'rgba(255, 255, 255, 1)'],
borderWidth: 2, hoverOffset: 4
}]
},
options: { responsive: true, maintainAspectRatio: true, cutout: '70%', plugins: { legend: { position: 'bottom', labels: { font: { family: "'Poppins', sans-serif" } } } } }
});
}

function shuffle(array) {
let i = array.length, r;
while (i !== 0) {
r = Math.floor(Math.random() * i); i--;
[array[i], array[r]] = [array[r], array[i]];
}
return array;
}

function startTimer(durationInSeconds) {
let timer = durationInSeconds;
quizTimerInterval = setInterval(() => {
if (--timer < 0) {
clearInterval(quizTimerInterval);
submitQuiz();
return;
}
let m = parseInt(timer / 60, 10);
let s = parseInt(timer % 60, 10);
m = m < 10 ? "0" + m : m;
s = s < 10 ? "0" + s : s;
ui.quizTimer.textContent = `સમય: ${m}:${s}`;
}, 1000);
}

function launchQuiz() {
initAudio();

// Read question count from input — accept any positive integer
const rawCount = parseInt(ui.questionCountInput.value, 10);
if (isNaN(rawCount) || rawCount < 1) {
ui.formError.textContent = 'કૃપા કરીને માન્ય સંખ્યા દાખલ કરો (1 અથવા વધુ).';
return false;
}
questionCount = rawCount;

let filteredQuestions = [];
if (quizTopics.includes('Sawal Jawab')) {
const startId = parseInt(ui.startQuestionInput.value);
const endId = parseInt(ui.endQuestionInput.value);
if (isNaN(startId) || isNaN(endId) || startId < 1 || endId > 390 || startId > endId) {
ui.formError.textContent = 'કૃપા કરીને પ્રશ્નોની માન્ય રેન્જ દાખલ કરો (1 થી 390).';
return false;
}
filteredQuestions.push(...allQuestions.filter(q => q.topic === 'Sawal Jawab' && q.id >= startId && q.id <= endId));
}
const otherTopics = quizTopics.filter(t => t !== 'Sawal Jawab');
otherTopics.forEach(topic => {
filteredQuestions.push(...allQuestions.filter(q => q.topic === topic));
});

if (filteredQuestions.length === 0) {
ui.formError.textContent = 'આ પસંદગી માટે કોઈ પ્રશ્નો ઉપલબ્ધ નથી.';
return false;
}
if (filteredQuestions.length < questionCount) {
ui.formError.textContent = `આ પસંદગી માટે માત્ર ${filteredQuestions.length} પ્રશ્નો ઉપલબ્ધ છે. કૃપા કરીને ${filteredQuestions.length} અથવા ઓછા પ્રશ્નો પસંદ કરો.`;
return false;
}

questions = shuffle(filteredQuestions).slice(0, questionCount);
userAnswers = new Array(questions.length).fill(null);
currentQuestionIndex = 0;
ui.startScreen.classList.add('hidden');
ui.quizScreen.classList.remove('hidden');
if (quizMode === 'exam') {
ui.quizTimer.classList.remove('hidden');
const timeInSeconds = questionCount * 60;
startTimer(timeInSeconds);
} else {
ui.quizTimer.classList.add('hidden');
}
startTime = new Date();
displayQuestion();
return true;
}

function startQuiz() {
ui.formError.textContent = '';
if (!userProfile) {
openLoginModal(false);
return;
}
if (quizTopics.length === 0) { ui.formError.textContent = 'કૃપા કરીને ઓછામાં ઓછો એક વિષય પસંદ કરો.'; return; }
if (quizMode === 'exam') openProctorSetup();
else launchQuiz();
}

function handleNext() {
if (currentQuestionIndex < questions.length - 1) { currentQuestionIndex++; displayQuestion(); }
else submitQuiz();
}
function handleBack() {
if (quizMode === 'exam') return;
if (currentQuestionIndex > 0) { currentQuestionIndex--; displayQuestion(); }
}

function displayAnswers() {
ui.answersList.innerHTML = '';
questions.forEach((q, index) => {
const userAnswer = userAnswers[index];
const isCorrect = userAnswer && userAnswer.length === 1 && userAnswer[0] === q.correctAnswer;
const item = document.createElement('div');
item.classList.add('review-item');
let html = `<div class="review-question">${index + 1}. ${q.question}</div>`;
const userAnswerText = userAnswer !== null ? q.options[userAnswer[0]] : "જવાબ નથી આપ્યો";
if (isCorrect) {
html += `<div class="review-answer correct-answer">તમારો જવાબ: ${userAnswerText}</div>`;
} else {
html += `<div class="review-answer user-answer incorrect">તમારો જવાબ: ${userAnswerText}</div>`;
html += `<div class="review-answer correct-answer">સાચો જવાબ: ${q.options[q.correctAnswer]}</div>`;
}
item.innerHTML = html;
ui.answersList.appendChild(item);
});
}

function restartQuiz() {
if (quizMode === 'exam') { clearInterval(quizTimerInterval); stopProctoring(); }
ui.resultScreen.classList.add('hidden');
ui.startScreen.classList.remove('hidden');
ui.formError.textContent = '';
ui.disqualifiedBanner.classList.add('hidden');
quizTopics = ['Sawal Jawab'];
setMode('practice');
document.querySelectorAll('.topic-checkbox-input').forEach(cb => {
cb.checked = cb.value === 'Sawal Jawab';
});
ui.sawalJawabRangeSection.classList.remove('hidden');
setQuestionCount(10);
}

function setMode(newMode) {
quizMode = newMode;
ui.modePracticeBtn.classList.toggle('active', newMode === 'practice');
ui.modeExamBtn.classList.toggle('active', newMode === 'exam');
ui.quizModeSelector.classList.toggle('exam-active', newMode === 'exam');
ui.examModeHint.classList.toggle('hidden', newMode !== 'exam');
}

function setQuestionCount(value) {
const n = parseInt(value, 10);
if (isNaN(n) || n < 1) return;
questionCount = n;
ui.questionCountInput.value = n;
document.querySelectorAll('.quick-pick-btn').forEach(btn => {
btn.classList.toggle('active', parseInt(btn.dataset.value, 10) === n);
});
}

// Question count input — restrict to integers
ui.questionCountInput.addEventListener('input', (e) => {
let v = e.target.value.replace(/\D/g, '');
if (v.length > 3) v = v.slice(0, 3);
e.target.value = v;
const n = parseInt(v, 10);
if (!isNaN(n)) setQuestionCount(n);
});

// ===================================================================
// ============ EVENT WIRING ========================================
// ===================================================================

ui.modePracticeBtn.addEventListener('click', () => setMode('practice'));
ui.modeExamBtn.addEventListener('click', () => setMode('exam'));
ui.quizTopicSelector.addEventListener('change', (e) => {
if(e.target.matches('.topic-checkbox-input')) {
const topic = e.target.value;
if(e.target.checked) { if(!quizTopics.includes(topic)) quizTopics.push(topic); }
else { quizTopics = quizTopics.filter(t => t !== topic); }
ui.sawalJawabRangeSection.classList.toggle('hidden', !quizTopics.includes('Sawal Jawab'));
}
});

document.querySelectorAll('.quick-pick-btn').forEach(btn => {
btn.addEventListener('click', () => setQuestionCount(btn.dataset.value));
});

ui.startBtn.addEventListener('click', startQuiz);
ui.restartBtn.addEventListener('click', restartQuiz);
ui.nextBtn.addEventListener('click', handleNext);
ui.backBtn.addEventListener('click', handleBack);
ui.fullscreenBtn.addEventListener('click', () => {
ui.fullscreenContent.innerHTML = ui.answersList.innerHTML;
ui.fullscreenReview.style.display = 'flex';
});
ui.closeFullscreenBtn.addEventListener('click', () => {
ui.fullscreenReview.style.display = 'none';
});

// Proctor flow
ui.grantPermsBtn.addEventListener('click', requestProctorPermissions);
ui.consentCheck.addEventListener('change', checkReady);
ui.cancelExamBtn.addEventListener('click', () => {
if (proctor.mediaStream) {
proctor.mediaStream.getTracks().forEach(t => t.stop());
proctor.mediaStream = null;
}
ui.permScreen.classList.remove('active');
});
ui.beginExamBtn.addEventListener('click', async () => {
if (!proctor.camGranted || !proctor.micGranted || !ui.consentCheck.checked) return;

if (!document.fullscreenElement) await requestFullscreenSafe();

ui.permScreen.classList.remove('active');

startProctoring();

const ok = launchQuiz();

if (!ok) stopProctoring();
});

ui.ackWarningBtn.addEventListener('click', () => {
ui.warningModal.classList.remove('active');
if (!document.fullscreenElement && proctor.active) {
const el = document.documentElement;
if (el.requestFullscreen) el.requestFullscreen().catch(()=>{});
}
});
ui.disqualifyOkBtn.addEventListener('click', () => {
ui.disqualifyModal.classList.remove('active');
submitQuiz({ disqualified: true });
});

// ===================================================================
// ============ INIT ================================================
// ===================================================================

document.addEventListener('DOMContentLoaded', () => {
ui.introAnimation.addEventListener('animationend', () => {
ui.appContainer.classList.remove('hidden');
document.body.style.overflow = 'auto';

// Check stored profile — show login if first time
userProfile = loadProfile();
if (!userProfile) {
openLoginModal(false);
} else {
showProfileChip();
}
});

const topicNames = {
"Sawal Jawab": "સવાલ-જવાબ", "Vachnamrutam": "વચનામૃત", "Shikshapatri": "શિક્ષાપત્રી",
"Vandu": "વંદુ", "Orada": "ઓરડા", "Aarti": "આરતી", "Thal": "થાળ", "Prathana": "પ્રાર્થના"
};
const uniqueTopics = [...new Set(allQuestions.map(q => q.topic))];
ui.quizTopicSelector.innerHTML = uniqueTopics.map(topic => `
<div>
<input type="checkbox" id="topic-${topic}" value="${topic}" class="topic-checkbox-input" ${topic === 'Sawal Jawab' ? 'checked' : ''}>
<label for="topic-${topic}" class="topic-checkbox-label">
<span class="custom-checkbox"></span>
<span class="topic-name">${topicNames[topic] || topic}</span>
</label>
</div>
`).join('');
setMode('practice');
setQuestionCount(10);
});
async function startFaceTracking(){

const video = ui.proctorVideo;

const faceMesh = new FaceMesh({
locateFile: (file) =>
`https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
});

faceMesh.setOptions({
maxNumFaces: 2,
refineLandmarks: true,
minDetectionConfidence: 0.5,
minTrackingConfidence: 0.5
});

faceMesh.onResults((results) => {

if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
recordViolation("Face not visible");
ui.gestureStatus.textContent = "❌ No Face";
return;
}

if (results.multiFaceLandmarks.length > 1) {
recordViolation("Multiple persons detected");
ui.gestureStatus.textContent = "⚠ Multiple Face";
return;
}

ui.gestureStatus.textContent = "👁 Face Detected";

const nose = results.multiFaceLandmarks[0][1];

if (nose.x < 0.35 || nose.x > 0.65) {
recordViolation("Looking away from screen");
ui.gestureStatus.textContent = "⚠ Looking Away";
}

});

const camera = new Camera(video, {
onFrame: async () => {
await faceMesh.send({ image: video });
},
width: 320,
height: 240
});

camera.start();

}
})();