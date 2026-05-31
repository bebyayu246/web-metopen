// ============================================================
// FIREBASE CONFIGURATION & INITIALIZATION
// ============================================================
// Catatan untuk Beby: Ganti nilai-nilai di bawah ini dengan kode konfigurasi dari Firebase Console Anda!
const firebaseConfig = {
  apiKey: "AIzaSyDdSoq_dysvQRNbBDENO-OOaGosRdK84Ig",
  authDomain: "cyberaware-e0ebf.firebaseapp.com",
  projectId: "cyberaware-e0ebf",
  storageBucket: "cyberaware-e0ebf.firebasestorage.app",
  messagingSenderId: "196721578506",
  appId: "1:196721578506:web:6a8db70b6334287d88c5f3",
  measurementId: "G-QCB71W512Q"
};

// Inisialisasi Firebase jika library sudah termuat
let db = null;
try {
  if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    console.log("Firebase & Firestore berhasil diinisialisasi.");
  } else {
    console.warn("Library Firebase SDK tidak terdeteksi. Berjalan dalam mode Local fallback.");
  }
} catch (e) {
  console.error("Error saat inisialisasi Firebase:", e);
}

const STORAGE_KEY = 'cyberaware_responses';
let cachedResponses = [];

// Fungsi sinkronisasi data dari Firebase ke cache lokal
async function loadResponsesFromServer() {
  if (db) {
    try {
      const snapshot = await db.collection("responses").orderBy("id", "desc").get();
      cachedResponses = [];
      snapshot.forEach(doc => {
        cachedResponses.push(doc.data());
      });
      console.log(`Berhasil memuat ${cachedResponses.length} data dari Firebase!`);
      // Update local storage backup juga
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedResponses));
      return cachedResponses;
    } catch (err) {
      console.error('Gagal mengambil data dari Firebase Firestore, menggunakan data lokal:', err);
    }
  }
  // Fallback jika Firebase gagal atau tidak terinisialisasi
  try {
    cachedResponses = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    cachedResponses = [];
  }
  return cachedResponses;
}

function getResponses() {
  return cachedResponses;
}

async function saveResponse(resp) {
  if (db) {
    try {
      // Simpan ke Firestore dengan ID unik (timestamp) sebagai nama dokumen
      await db.collection("responses").doc(String(resp.id)).set(resp);
      console.log("Data berhasil disimpan ke Firebase Firestore.");
      return;
    } catch (err) {
      console.error("Gagal menyimpan ke Firebase, mencoba menyimpan ke penyimpanan lokal browser:", err);
    }
  }
  // Fallback lokal jika Firebase tidak siap/offline
  const all = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  all.push(resp);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

// ============================================================
// QUESTIONS LIST
// ============================================================
const QUESTIONS = [
  // Demografis
  { id: 'nama', section: 'demo', sectionLabel: 'Data Demografis', secClass: 'sec-demo', type: 'text', q: 'Nama Lengkap (atau inisial)', req: true },
  { id: 'usia', section: 'demo', sectionLabel: 'Data Demografis', secClass: 'sec-demo', type: 'radio', q: 'Rentang Usia Anda saat ini', opts: ['Di bawah 18 tahun','18 – 24 tahun','25 – 34 tahun','35 – 44 tahun','45 tahun ke atas'], req: true },
  { id: 'platform', section: 'demo', sectionLabel: 'Data Demografis', secClass: 'sec-demo', type: 'checkbox', q: 'Platform e-commerce yang sering Anda gunakan (pilih semua yang sesuai)', opts: ['Shopee','Tokopedia','Lazada','Bukalapak','TikTok Shop'], req: true },
  { id: 'frekuensi', section: 'demo', sectionLabel: 'Data Demografis', secClass: 'sec-demo', type: 'radio', q: 'Frekuensi transaksi online per bulan', opts: ['1 – 3 kali','4 – 7 kali','8 – 15 kali','Lebih dari 15 kali'], req: true },
  { id: 'lama', section: 'demo', sectionLabel: 'Data Demografis', secClass: 'sec-demo', type: 'radio', q: 'Sudah berapa lama Anda menggunakan e-commerce?', opts: ['Kurang dari 1 tahun','1 – 3 tahun','3 – 5 tahun','Lebih dari 5 tahun'], req: true },
  // Knowledge
  { id: 'K1', section: 'K', sectionLabel: 'Knowledge — Pengetahuan', secClass: 'sec-K', type: 'likert', q: 'Saya mengetahui apa yang dimaksud dengan serangan phishing (situs web atau pesan palsu yang menjebak).', lo: 'Sangat tidak tahu', hi: 'Sangat tahu', req: true },
  { id: 'K2', section: 'K', sectionLabel: 'Knowledge — Pengetahuan', secClass: 'sec-K', type: 'likert', q: 'Saya tahu cara membedakan tautan (link) asli dan tautan palsu dari platform e-commerce.', lo: 'Sangat tidak tahu', hi: 'Sangat tahu', req: true },
  { id: 'K3', section: 'K', sectionLabel: 'Knowledge — Pengetahuan', secClass: 'sec-K', type: 'likert', q: 'Saya memahami fungsi kode OTP (One-Time Password) dan risiko besar jika dibagikan kepada orang lain.', lo: 'Sangat tidak paham', hi: 'Sangat paham', req: true },
  // Attitude
  { id: 'A1', section: 'A', sectionLabel: 'Attitude — Sikap', secClass: 'sec-A', type: 'likert', q: 'Saya merasa penting untuk selalu memverifikasi identitas pengirim pesan sebelum mengklik tautan.', lo: 'Sangat tidak setuju', hi: 'Sangat setuju', req: true },
  { id: 'A2', section: 'A', sectionLabel: 'Attitude — Sikap', secClass: 'sec-A', type: 'likert', q: 'Saya khawatir terhadap risiko kebocoran data pribadi saat bertransaksi online.', lo: 'Sangat tidak setuju', hi: 'Sangat setuju', req: true },
  { id: 'A3', section: 'A', sectionLabel: 'Attitude — Sikap', secClass: 'sec-A', type: 'likert', q: 'Saya merasa fitur keamanan tambahan (seperti autentikasi dua faktor/2FA, PIN transaksi, dan sidik jari) sangat perlu diaktifkan.', lo: 'Sangat tidak setuju', hi: 'Sangat setuju', req: true },
  // Behavior
  { id: 'B1', section: 'B', sectionLabel: 'Behavior — Perilaku', secClass: 'sec-B', type: 'likert', q: 'Saya pernah membagikan kode OTP kepada pihak lain yang mengaku sebagai customer service e-commerce.', lo: 'Tidak pernah', hi: 'Sering sekali', reverse: true, req: true },
  { id: 'B2', section: 'B', sectionLabel: 'Behavior — Perilaku', secClass: 'sec-B', type: 'likert', q: 'Saya selalu mengaktifkan fitur autentikasi dua faktor (2FA) di akun e-commerce saya.', lo: 'Tidak pernah', hi: 'Selalu', req: true },
  { id: 'B3', section: 'B', sectionLabel: 'Behavior — Perilaku', secClass: 'sec-B', type: 'likert', q: 'Saya selalu memeriksa keaslian URL/alamat web sebelum memasukkan data login/sandi.', lo: 'Tidak pernah', hi: 'Selalu', req: true },
  // Insiden
  { id: 'I1', section: 'inc', sectionLabel: 'Pengalaman Insiden Nyata', secClass: 'sec-inc', type: 'radio', q: 'Apakah Anda pernah menerima tautan (link) palsu/phishing yang mengatasnamakan platform e-commerce?', opts: ['Ya, pernah','Tidak pernah','Tidak yakin / tidak ingat'], req: true },
  { id: 'I2', section: 'inc', sectionLabel: 'Pengalaman Insiden Nyata', secClass: 'sec-inc', type: 'radio', q: 'Apakah Anda pernah diminta memberikan kode OTP oleh seseorang yang mengaku sebagai pihak e-commerce?', opts: ['Ya, dan saya berikan','Ya, tapi saya tidak berikan','Tidak pernah'], req: true },
  { id: 'I3', section: 'inc', sectionLabel: 'Pengalaman Insiden Nyata', secClass: 'sec-inc', type: 'radio', q: 'Apakah Anda pernah mengalami pencurian akun, pengambilalihan saldo, atau transaksi tidak sah?', opts: ['Ya','Tidak','Tidak yakin'], req: true },
  { id: 'I4', section: 'inc', sectionLabel: 'Pengalaman Insiden Nyata', secClass: 'sec-inc', type: 'text', q: 'Jika Anda pernah mengalami insiden keamanan siber, tindakan apa yang Anda lakukan saat itu? (Opsional)', req: false },
];

// ============================================================
// SURVEY STATE & NAVIGATION
// ============================================================
let currentQ = 0;
let answers = {};
let isAdminAuthenticated = false;

function startSurvey() {
  currentQ = 0;
  answers = {};
  goTo('survey');
  renderQ();
}

function renderQ() {
  const q = QUESTIONS[currentQ];
  const total = QUESTIONS.length;
  const pct = Math.round((currentQ / total) * 100);

  document.getElementById('section-label').textContent = q.sectionLabel;
  document.getElementById('section-label').className = 'section-badge ' + q.secClass;
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-text').textContent = currentQ + ' / ' + total;

  document.getElementById('btn-back').style.visibility = currentQ === 0 ? 'hidden' : 'visible';

  const isLast = currentQ === total - 1;
  const btn = document.getElementById('btn-next');
  btn.textContent = isLast ? 'Submit Survei ✓' : 'Lanjut →';
  btn.className = isLast ? 'btn-nav btn-submit' : 'btn-nav btn-next';

  const container = document.getElementById('question-container');
  container.innerHTML = renderCard(q, currentQ + 1);
  attachListeners(q);
  updateNextBtn(q);
}

function renderCard(q, num) {
  let body = '';
  const val = answers[q.id];

  if (q.type === 'text') {
    body = `<textarea class="text-input" id="ans-${q.id}" placeholder="Ketikkan jawaban Anda di sini...">${val || ''}</textarea>`;
  } else if (q.type === 'radio') {
    body = `<div class="options-list">` + q.opts.map((o, i) => {
      const sel = val === o ? ' selected' : '';
      return `<label class="option-item${sel}" onclick="selectRadio('${q.id}', '${o.replace(/'/g,"\\'")}', this)">
        <div class="option-dot"></div>
        <span class="option-label">${o}</span>
      </label>`;
    }).join('') + `</div>`;
  } else if (q.type === 'checkbox') {
    const arr = val || [];
    body = `<div class="options-list">` + q.opts.map(o => {
      const sel = arr.includes(o) ? ' selected' : '';
      return `<label class="option-item${sel}" onclick="toggleCheck('${q.id}', '${o.replace(/'/g,"\\'")}', this)">
        <div class="option-check"></div>
        <span class="option-label">${o}</span>
      </label>`;
    }).join('') + `</div>`;
  } else if (q.type === 'likert') {
    const btns = [1,2,3,4,5].map(n => {
      const sel = val === n ? ' selected' : '';
      return `<button class="likert-btn${sel}" onclick="selectLikert('${q.id}', ${n}, this)">${n}</button>`;
    }).join('');
    body = `<div class="likert-wrap">
      <div class="likert-labels"><span>${q.lo}</span><span>${q.hi}</span></div>
      <div class="likert-scale">${btns}</div>
    </div>`;
  }

  return `<div class="question-card">
    <div class="q-number">Pertanyaan ${num} ${q.req ? '' : '(Opsional)'}</div>
    <div class="q-text">${q.q}</div>
    ${body}
  </div>`;
}

function attachListeners(q) {
  if (q.type === 'text') {
    const el = document.getElementById('ans-' + q.id);
    if (el) el.addEventListener('input', () => {
      answers[q.id] = el.value;
      updateNextBtn(q);
    });
  }
}

function selectRadio(id, val, el) {
  answers[id] = val;
  el.closest('.options-list').querySelectorAll('.option-item').forEach(x => x.classList.remove('selected'));
  el.classList.add('selected');
  updateNextBtn(QUESTIONS[currentQ]);
}

function toggleCheck(id, val, el) {
  if (!answers[id]) answers[id] = [];
  const arr = answers[id];
  const idx = arr.indexOf(val);
  if (idx === -1) arr.push(val); else arr.splice(idx, 1);
  el.classList.toggle('selected');
  updateNextBtn(QUESTIONS[currentQ]);
}

function selectLikert(id, val, el) {
  answers[id] = val;
  el.closest('.likert-scale').querySelectorAll('.likert-btn').forEach(x => x.classList.remove('selected'));
  el.classList.add('selected');
  updateNextBtn(QUESTIONS[currentQ]);
}

function updateNextBtn(q) {
  const btn = document.getElementById('btn-next');
  const val = answers[q.id];
  let ok = !q.req;
  if (q.req) {
    if (q.type === 'text') ok = val && val.trim().length > 0;
    else if (q.type === 'checkbox') ok = val && val.length > 0;
    else ok = val !== undefined && val !== null;
  }
  btn.disabled = !ok;
}

function nextQ() {
  const q = QUESTIONS[currentQ];
  if (q.type === 'text') answers[q.id] = (document.getElementById('ans-' + q.id) || {}).value || '';
  if (currentQ < QUESTIONS.length - 1) {
    currentQ++;
    renderQ();
  } else {
    submitSurvey();
  }
}

function prevQ() {
  if (currentQ > 0) { currentQ--; renderQ(); }
}

// ============================================================
// SCORING
// ============================================================
function calcScores(ans) {
  const K = ['K1','K2','K3'];
  const A = ['A1','A2','A3'];
  const B = ['B1','B2','B3'];
  const raw = (keys, reverse) => keys.map(k => {
    let v = ans[k] || 3;
    if (reverse && k === 'B1') v = 6 - v; // reverse scoring
    return v;
  });
  const pct = arr => Math.round((arr.reduce((a,b)=>a+b,0) / (arr.length * 5)) * 100);
  const Ks = pct(raw(K));
  const As = pct(raw(A));
  const Bs = pct(raw(B, true));
  const overall = Math.round((Ks + As + Bs) / 3);
  return { K: Ks, A: As, B: Bs, overall };
}

// ============================================================
// AUXILIARY UTILITIES
// ============================================================
function getCategory(score) {
  if (score < 60) return { label: 'Rendah', cls: 'cat-rendah', tag: 'rendah' };
  if (score < 80) return { label: 'Cukup', cls: 'cat-cukup', tag: 'cukup' };
  return { label: 'Baik', cls: 'cat-baik', tag: 'baik' };
}

function overallDesc(score) {
  if (score < 60) return 'Tingkat kesadaran keamanan siber Anda tergolong rendah. Anda sangat rentan terhadap penipuan phishing dan eksploitasi data pribadi di e-commerce. Disarankan untuk segera menaruh perhatian serius pada tips keamanan dan memperketat pengaturan akun Anda.';
  if (score < 80) return 'Tingkat kesadaran keamanan siber Anda cukup memadai, namun masih terdapat celah yang berisiko. Anda paham dasar-dasarnya, tetapi sikap waspada atau perilaku bertransaksi sehari-hari Anda masih membutuhkan konsistensi dan perbaikan.';
  return 'Luar biasa! Tingkat kesadaran keamanan siber Anda sudah baik. Anda memiliki pengetahuan yang solid, sikap yang bijak, serta perilaku yang sangat aman dalam menggunakan e-commerce. Pertahankan kebiasaan ini!';
}

// ============================================================
// SUBMIT SURVEY
// ============================================================
async function submitSurvey() {
  const q = QUESTIONS[currentQ];
  if (q.type === 'text') answers[q.id] = (document.getElementById('ans-' + q.id) || {}).value || '';

  const scores = calcScores(answers);
  const record = {
    id: Date.now(),
    ts: new Date().toLocaleString('id-ID'),
    nama: answers.nama || 'Anonim',
    usia: answers.usia || '-',
    platform: Array.isArray(answers.platform) ? answers.platform.join(', ') : '-',
    frekuensi: answers.frekuensi || '-',
    lama: answers.lama || '-',
    K: scores.K, A: scores.A, B: scores.B, overall: scores.overall,
    I1: answers.I1, I2: answers.I2, I3: answers.I3, I4: answers.I4 || '-',
    answers: { ...answers }
  };

  const overlay = document.getElementById('success-overlay');
  overlay.classList.add('show');

  try {
    await saveResponse(record);
    await loadResponsesFromServer(); // Refresh local cache with newest data
  } catch (err) {
    console.error("Gagal sinkronisasi data:", err);
  }

  setTimeout(() => {
    overlay.classList.remove('show');
    showResults(scores, answers);
  }, 2000);
}

// ============================================================
// RESPONDENT RESULTS SCREEN & PERSONAL ALERTS
// ============================================================
function showResults(scores, userAnswers) {
  goTo('results');
  updateStatCounter();

  const alertContainer = document.getElementById('personal-incident-alert');
  alertContainer.innerHTML = '';

  const isOTPLeak = userAnswers.I2 === 'Ya, dan saya berikan';
  const isLossAccount = userAnswers.I3 === 'Ya';
  const isPhishedLink = userAnswers.I1 === 'Ya, pernah';

  if (isOTPLeak || isLossAccount || isPhishedLink) {
    let warningTitle = 'Peringatan Keamanan Kritis!';
    let warningDesc = '';
    let steps = [];

    if (isLossAccount) {
      warningTitle = '🚨 Peringatan: Akun/Saldo Anda Pernah Dibobol!';
      warningDesc = 'Sistem mendeteksi bahwa Anda pernah menjadi korban pencurian akun atau kehilangan saldo di e-commerce. Ini menunjukkan kerentanan aktif yang sangat tinggi dan memerlukan tindakan hukum serta teknis segera.';
      steps = [
        'Segera hubungi Customer Service resmi bank & e-commerce terkait untuk memblokir rekening tujuan penipuan.',
        'Aktifkan fitur autentikasi dua faktor (2FA), ganti PIN saldo/e-wallet, serta ganti kata sandi akun Anda secara menyeluruh.',
        'Laporkan kejadian tersebut ke portal Kepolisian Republik Indonesia di <strong>patrolisiber.id</strong> untuk penanganan hukum.'
      ];
    } else if (isOTPLeak) {
      warningTitle = '🚨 Bahaya: Kebocoran Kode Rahasia (OTP)!';
      warningDesc = 'Anda terdeteksi pernah memberikan kode OTP kepada pihak lain. <strong>INGAT! Pihak e-commerce resmi TIDAK PERNAH meminta kode OTP Anda untuk alasan apa pun.</strong> Tindakan ini membuat akun Anda rentan diambil alih seketika.';
      steps = [
        'Segera periksa "Daftar Perangkat Terhubung" di aplikasi e-commerce Anda, lalu pilih <strong>"Logout dari Semua Perangkat"</strong>.',
        'Ganti password akun dan PIN transaksi dompet digital Anda (ShopeePay, GoPay, OVO, dll) sekarang juga.',
        'Jangan pernah membagikan kode 6 digit OTP kepada siapa pun, meskipun mereka mengaku dari pihak e-commerce atau menawarkan hadiah.'
      ];
    } else if (isPhishedLink) {
      warningTitle = '⚠️ Waspada: Anda Pernah Menjadi Target Phishing!';
      warningDesc = 'Anda pernah menerima tautan (link) palsu. Phishing adalah umpan digital paling mematikan yang meniru website asli untuk mencuri data kata sandi dan OTP Anda.';
      steps = [
        'Selalu periksa URL website. Pastikan alamatnya resmi (contoh: <code>shopee.co.id</code>, bukan <code>promo-shopeepay.xyz</code>).',
        'Jangan pernah tergiur oleh hadiah besar atau ancaman pemblokiran akun dari nomor WhatsApp/SMS yang tidak resmi.',
        'Pasang aplikasi keamanan atau verifikasi tautan mencurigakan ke CS resmi sebelum mengkliknya.'
      ];
    }

    alertContainer.innerHTML = `
      <div class="incident-warning-card">
        <div class="warning-header">
          <span class="warning-badge">Notes Korban</span>
          <h3 class="warning-title">${warningTitle}</h3>
        </div>
        <p class="warning-desc">${warningDesc}</p>
        <div class="warning-steps">
          <div class="warning-steps-title">Langkah Darurat yang Wajib Dilakukan:</div>
          ${steps.map((st, idx) => `<div class="warning-step-item"><span>${idx+1}.</span> <p>${st}</p></div>`).join('')}
        </div>
      </div>
    `;
  }

  const dims = [
    { key: 'K', label: 'Knowledge (Pengetahuan)', emoji: '📘' },
    { key: 'A', label: 'Attitude (Sikap)', emoji: '💚' },
    { key: 'B', label: 'Behavior (Perilaku)', emoji: '🎯' },
  ];

  const grid = document.getElementById('scores-grid');
  grid.innerHTML = dims.map(d => {
    const s = scores[d.key];
    const cat = getCategory(s);
    return `<div class="score-card ${d.key}">
      <div class="score-dim ${d.key}">${d.emoji} ${d.label}</div>
      <div class="score-number ${d.key}">${s}</div>
      <div class="score-max">dari 100 poin</div>
      <span class="score-cat ${cat.cls}">${cat.label}</span>
    </div>`;
  }).join('');

  const oCat = getCategory(scores.overall);
  document.getElementById('overall-card').innerHTML = `
    <div class="overall-score-wrap">
      <div class="overall-num">${scores.overall}</div>
      <div class="overall-label">Skor Keseluruhan</div>
      <span class="score-cat ${oCat.cls}" style="margin-top:10px;display:inline-block">${oCat.label}</span>
    </div>
    <div class="overall-info">
      <h3>Tingkat Kesadaran: ${oCat.label}</h3>
      <p>${overallDesc(scores.overall)}</p>
    </div>`;

  const rekoms = [];
  if (scores.K < 80) {
    rekoms.push({ icon: '📖', type: 'warn', title: 'Tingkatkan Pengetahuan Phishing', desc: 'Pelajari modus operandi phishing secara rutin. Kenali bahwa platform e-commerce resmi tidak pernah mengirim tautan berdomain aneh atau mencurigakan.' });
  }
  if (scores.A < 80) {
    rekoms.push({ icon: '🧠', type: 'warn', title: 'Tumbuhkan Rasa Skeptis/Waspada', desc: 'Jangan langsung bertindak saat mendapat pesan panik (misal: akun akan diblokir). Biasakan berasumsi bahwa penawaran hadiah atau peringatan mendesak adalah phishing sampai terbukti sebaliknya.' });
  }
  if (scores.B < 80) {
    rekoms.push({ icon: '🔐', type: 'info', title: 'Perketat Proteksi Akun Sekarang', desc: 'Segera masuk ke pengaturan e-commerce Anda dan aktifkan verifikasi dua langkah (2FA) via SMS/Aplikasi Otentikator, serta gunakan PIN pembayaran.' });
  }
  rekoms.push({ icon: '🚫', type: 'warn', title: 'Rahasiakan Kode OTP Anda!', desc: 'OTP adalah kunci gerbang akun Anda. Pihak mana pun (termasuk kurir, CS, atau direktur e-commerce sekalipun) tidak boleh meminta OTP.' });
  if (scores.overall >= 80) {
    rekoms.push({ icon: '✅', type: 'ok', title: 'Jadilah Duta Keamanan Siber!', desc: 'Skor kesadaran Anda sangat baik. Bagikan kebiasaan aman ini kepada keluarga atau teman dekat Anda agar ekosistem transaksi online kita semakin aman.' });
  }

  document.getElementById('rekom-list').innerHTML = rekoms.map(r =>
    `<div class="rekom-item">
      <div class="rekom-icon ${r.type}">${r.icon}</div>
      <div class="rekom-text"><h4>${r.title}</h4><p>${r.desc}</p></div>
    </div>`
  ).join('');
}

// ============================================================
// ADMIN LOGIN GATE LOGIC (PRIVACY ENFORCEMENT)
// ============================================================
function clickAdminNav() {
  if (isAdminAuthenticated) {
    goTo('admin');
  } else {
    goTo('admin-login');
  }
}

async function verifyAdminPin() {
  const pin = document.getElementById('admin-pin-field').value;
  const errorEl = document.getElementById('login-error');
  
  if (pin === 'admin098' || pin === '123456') {
    isAdminAuthenticated = true;
    errorEl.style.display = 'none';
    document.getElementById('admin-pin-field').value = '';
    
    // Ambil data terbaru sebelum menampilkan dashboard
    try {
      await loadResponsesFromServer();
    } catch (e) {
      console.error(e);
    }
    
    goTo('admin');
  } else {
    errorEl.style.display = 'block';
    const card = document.querySelector('.login-card');
    card.style.transform = 'translateX(10px)';
    setTimeout(() => card.style.transform = 'translateX(-10px)', 70);
    setTimeout(() => card.style.transform = 'translateX(5px)', 140);
    setTimeout(() => card.style.transform = 'translateX(-5px)', 210);
    setTimeout(() => card.style.transform = 'translateX(0)', 280);
  }
}

// ============================================================
// ADMIN DASHBOARD & TABS NAV
// ============================================================
async function switchAdminTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`tab-btn-${tabName}`).classList.add('active');

  document.querySelectorAll('.tab-content').forEach(p => p.classList.remove('active'));
  document.getElementById(`panel-${tabName}`).classList.add('active');

  // Ambil data terbaru dari Firebase agar data real-time di tiap tab
  try {
    await loadResponsesFromServer();
  } catch (e) {
    console.error(e);
  }

  if (tabName === 'ringkasan') {
    renderSummaryTab();
  } else if (tabName === 'pertanyaan') {
    renderQuestionAnalysis();
  } else if (tabName === 'laporan') {
    generateResearchReport();
  }
}

function renderAdmin() {
  switchAdminTab('ringkasan');
}

// ============================================================
// ADMIN TAB 1: SUMMARY & CHARTS
// ============================================================
function renderSummaryTab() {
  const all = getResponses();
  const n = all.length;

  const avgO = n ? Math.round(all.reduce((a,r)=>a+r.overall,0)/n) : 0;
  const totalVictims = all.filter(r => r.I2 === 'Ya, dan saya berikan' || r.I3 === 'Ya').length;
  const victimPct = n ? Math.round((totalVictims / n) * 100) : 0;

  document.getElementById('admin-stats').innerHTML = [
    { label: 'Total Responden', val: n, sub: 'Data kuesioner terkumpul' },
    { label: 'Rata-rata KAB', val: avgO + '%', sub: 'Skor kesadaran keseluruhan' },
    { label: 'Pernah Terkena Penipuan', val: totalVictims + ' Org', sub: `${victimPct}% dari total responden` },
    { label: 'Skor Terendah', val: n ? Math.min(...all.map(r=>r.overall)) + '%' : '—', sub: 'Kerentanan maksimum' },
  ].map(s => `<div class="stat-card">
    <div class="stat-card-label">${s.label}</div>
    <div class="stat-card-value">${s.val}</div>
    <div class="stat-card-sub">${s.sub}</div>
  </div>`).join('');

  const avgK = n ? Math.round(all.reduce((a,r)=>a+r.K,0)/n) : 0;
  const avgA = n ? Math.round(all.reduce((a,r)=>a+r.A,0)/n) : 0;
  const avgB = n ? Math.round(all.reduce((a,r)=>a+r.B,0)/n) : 0;

  document.getElementById('kab-bars').innerHTML = [
    { key: 'K', label: 'Knowledge (📘)', val: avgK },
    { key: 'A', label: 'Attitude (💚)', val: avgA },
    { key: 'B', label: 'Behavior (🎯)', val: avgB },
  ].map(d => `<div class="bar-row">
    <div class="bar-label">${d.label}</div>
    <div class="bar-track">
      <div class="bar-fill ${d.key}" style="width:${d.val}%">${d.val > 10 ? d.val+'%' : ''}</div>
    </div>
  </div>`).join('');

  if (n === 0) {
    document.getElementById('donut-wrap').innerHTML = `<div style="color:var(--muted);font-size:13px;width:100%;text-align:center">Belum ada data responden</div>`;
  } else {
    const cats = { Rendah: 0, Cukup: 0, Baik: 0 };
    all.forEach(r => { cats[getCategory(r.overall).label]++; });
    const colors = { Rendah: '#ef4444', Cukup: '#f59e0b', Baik: '#10b981' };
    let offset = 0;
    const R = 50, cx = 60, cy = 60, stroke = 20;
    const circ = 2 * Math.PI * R;
    let paths = '';
    
    Object.entries(cats).forEach(([k, v]) => {
      const pct = v / n;
      const dash = pct * circ;
      paths += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${colors[k]}" stroke-width="${stroke}" stroke-dasharray="${dash} ${circ}" stroke-dashoffset="${-offset * circ}" transform="rotate(-90 ${cx} ${cy})" opacity="0.85"/>`;
      offset += pct;
    });

    document.getElementById('donut-wrap').innerHTML = `
      <svg class="donut-svg" width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border)" stroke-width="20"/>
        ${paths}
        <text x="60" y="65" text-anchor="middle" fill="var(--text)" font-family="Syne" font-size="16" font-weight="800">${n}</text>
      </svg>
      <div class="donut-legend">${Object.entries(cats).map(([k,v]) =>
        `<div class="legend-item"><div class="legend-dot" style="background:${colors[k]}"></div>${k}: ${v} (${n ? Math.round(v/n*100) : 0}%)</div>`
      ).join('')}</div>`;
  }

  filterResponses();
}

// ============================================================
// SEARCH, FILTER, AND TABLE RENDER (ADMIN PRIVACY VIEW)
// ============================================================
function filterResponses() {
  const all = getResponses();
  const searchVal = document.getElementById('admin-search').value.toLowerCase();
  const ageVal = document.getElementById('filter-usia').value;
  const platformVal = document.getElementById('filter-platform').value;
  const catVal = document.getElementById('filter-kategori').value;

  const filtered = all.filter(r => {
    const matchSearch = r.nama.toLowerCase().includes(searchVal);
    const matchAge = ageVal === '' || r.usia === ageVal;
    const matchPlatform = platformVal === '' || r.platform.includes(platformVal);
    const matchCat = catVal === '' || getCategory(r.overall).label === catVal;
    return matchSearch && matchAge && matchPlatform && matchCat;
  });

  const tableContainer = document.getElementById('resp-table');

  if (filtered.length === 0) {
    tableContainer.innerHTML = `<div class="empty-state">
      <span style="font-size:32px">🔍</span>
      <p>Tidak ada data responden yang cocok dengan kriteria filter.</p>
    </div>`;
    return;
  }

  tableContainer.innerHTML = `<table>
    <thead><tr>
      <th>#</th>
      <th>Nama Responden</th>
      <th>Usia</th>
      <th>Platform Teraktif</th>
      <th>K (Pengetahuan)</th>
      <th>A (Sikap)</th>
      <th>B (Perilaku)</th>
      <th>Overall</th>
      <th>Kategori</th>
      <th>Aksi</th>
      <th></th>
    </tr></thead>
    <tbody>${filtered.map((r, i) => {
      const cat = getCategory(r.overall);
      return `<tr>
        <td style="color:var(--muted)">${i+1}</td>
        <td style="font-weight:600; color:var(--white)">${r.nama}</td>
        <td style="color:var(--muted);font-size:12.5px">${r.usia}</td>
        <td style="color:var(--muted);font-size:12.5px">${r.platform}</td>
        <td style="color:var(--K);font-weight:600">${r.K}%</td>
        <td style="color:var(--A);font-weight:600">${r.A}%</td>
        <td style="color:var(--B);font-weight:600">${r.B}%</td>
        <td style="font-family:Syne;font-weight:700;color:var(--accent)">${r.overall}%</td>
        <td><span class="tag-${cat.tag}">${cat.label}</span></td>
        <td>
          <button class="btn-detail" onclick="openDetailModal(${r.id})">Detail Jawaban</button>
        </td>
        <td>
          <button class="btn-trash" onclick="triggerDelete(${r.id})" title="Hapus Data">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
          </button>
        </td>
      </tr>`;
    }).join('')}</tbody>
  </table>`;
}

// ============================================================
// ADMIN TAB 2: DETAILED QUESTION-BY-QUESTION ANALYSIS
// ============================================================
function renderQuestionAnalysis() {
  const all = getResponses();
  const n = all.length;
  const grid = document.getElementById('questions-analysis-grid');

  if (n === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column: span 2;">
      <span style="font-size:36px">📊</span>
      <p>Belum ada data responden untuk melakukan analisis butir pertanyaan.</p>
    </div>`;
    return;
  }

  const analysisQuestions = QUESTIONS.filter(q => q.section !== 'demo');

  grid.innerHTML = analysisQuestions.map(q => {
    let statsHTML = '';
    let avgBadgeHTML = '';

    if (q.type === 'likert') {
      let sum = 0;
      const counts = { 1:0, 2:0, 3:0, 4:0, 5:0 };
      
      all.forEach(r => {
        let val = r.answers[q.id] || 3;
        sum += val;
        counts[val]++;
      });
      
      const mean = (sum / n).toFixed(2);
      avgBadgeHTML = `<span class="qs-avg">Mean: ${mean} / 5.0</span>`;

      statsHTML = `<div class="mini-chart">` + [1, 2, 3, 4, 5].map(score => {
        const count = counts[score];
        const pct = Math.round((count / n) * 100);
        
        let scoreLabel = score;
        if (score === 1) scoreLabel = `1 (${q.lo})`;
        if (score === 5) scoreLabel = `5 (${q.hi})`;

        return `<div class="mini-row">
          <div class="mini-label" title="${scoreLabel}">${scoreLabel}</div>
          <div class="mini-track">
            <div class="mini-fill ${q.section}" style="width: ${pct}%"></div>
          </div>
          <div class="mini-val">${pct}%</div>
        </div>`;
      }).join('') + `</div>`;

    } else if (q.type === 'radio') {
      const counts = {};
      q.opts.forEach(o => counts[o] = 0);

      all.forEach(r => {
        const val = r.answers[q.id];
        if (counts[val] !== undefined) counts[val]++;
      });

      statsHTML = `<div class="mini-chart">` + q.opts.map(opt => {
        const count = counts[opt] || 0;
        const pct = Math.round((count / n) * 100);
        return `<div class="mini-row">
          <div class="mini-label" title="${opt}">${opt}</div>
          <div class="mini-track">
            <div class="mini-fill inc" style="width: ${pct}%"></div>
          </div>
          <div class="mini-val">${pct}%</div>
        </div>`;
      }).join('') + `</div>`;
    } else if (q.type === 'text') {
      const nonNullText = all.filter(r => r.answers[q.id] && r.answers[q.id].trim().length > 0 && r.answers[q.id] !== '-');
      const textCount = nonNullText.length;
      
      statsHTML = `
        <div style="font-size:12px; color:var(--muted); line-height:1.5;">
          Mengumpulkan tanggapan tertulis. Sebanyak <strong>${textCount} dari ${n} responden</strong> (${Math.round(textCount/n*100)}%) mengisi tanggapan opsional ini.
          <ul style="margin: 10px 0 0 16px;">
            ${nonNullText.slice(0, 3).map(r => `<li style="margin-bottom:4px; font-style:italic">"${r.answers[q.id]}"</li>`).join('')}
          </ul>
          ${textCount > 3 ? `<p style="font-size:10px; margin-top:5px; color:var(--accent)">+ ${textCount - 3} tanggapan lainnya (lihat di detail responden)</p>` : ''}
        </div>
      `;
    }

    return `<div class="question-stat-card">
      <div class="qs-header">
        <span class="qs-badge ${q.section}">${q.sectionLabel}</span>
        ${avgBadgeHTML}
      </div>
      <div class="qs-text">${q.q}</div>
      ${statsHTML}
    </div>`;
  }).join('');
}

// ============================================================
// ADMIN TAB 3: AUTO GENERATED RESEARCH NARRATIVE REPORT
// ============================================================
function generateResearchReport() {
  const all = getResponses();
  const n = all.length;
  const container = document.getElementById('report-paper-content');
  
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('report-date-meta').textContent = new Date().toLocaleDateString('id-ID', options);

  if (n === 0) {
    container.innerHTML = `<div class="empty-state">
      <span style="font-size:36px">📄</span>
      <p>Belum ada data responden untuk menyusun draf laporan riset otomatis.</p>
    </div>`;
    return;
  }

  const ages = {};
  const platforms = {};
  let totalShopee = 0, totalTokopedia = 0, totalLazada = 0, totalTikTok = 0, totalBukalapak = 0;
  
  all.forEach(r => {
    ages[r.usia] = (ages[r.usia] || 0) + 1;
    if (r.platform.includes('Shopee')) totalShopee++;
    if (r.platform.includes('Tokopedia')) totalTokopedia++;
    if (r.platform.includes('Lazada')) totalLazada++;
    if (r.platform.includes('TikTok')) totalTikTok++;
    if (r.platform.includes('Bukalapak')) totalBukalapak++;
  });

  const getDominant = obj => Object.entries(obj).sort((a,b)=>b[1]-a[1])[0] || ['Tidak diketahui', 0];
  const domAge = getDominant(ages);
  
  const avgK = Math.round(all.reduce((a,r)=>a+r.K,0)/n);
  const avgA = Math.round(all.reduce((a,r)=>a+r.A,0)/n);
  const avgB = Math.round(all.reduce((a,r)=>a+r.B,0)/n);
  const avgO = Math.round(all.reduce((a,r)=>a+r.overall,0)/n);

  const phishTotal = all.filter(r => r.I1 === 'Ya, pernah').length;
  const phishPct = Math.round((phishTotal / n) * 100);
  
  const otpShareTotal = all.filter(r => r.I2 === 'Ya, dan saya berikan').length;
  const otpSharePct = Math.round((otpShareTotal / n) * 100);

  const accountStolenTotal = all.filter(r => r.I3 === 'Ya').length;
  const accountStolenPct = Math.round((accountStolenTotal / n) * 100);

  const overallCat = getCategory(avgO).label;

  container.innerHTML = `
    <h2 style="font-family:'Syne'; text-align:center; font-size:20px; font-weight:800; margin-bottom:4px; color:var(--white);">DRAF RINGKASAN HASIL PENELITIAN EMPIRIS</h2>
    <p style="text-align:center; font-size:12px; color:var(--muted); margin-bottom:32px;">Judul: Analisis Tingkat Kesadaran Keamanan Siber Pengguna E-commerce di Indonesia menggunakan Model KAB (Knowledge, Attitude, Behavior)</p>

    <div class="report-paper">
      <h3>1. Deskripsi Metodologis & Sampel</h3>
      <p>
        Penelitian ini berfokus pada pengujian empiris tingkat kesadaran keamanan siber (*cybersecurity awareness*) pengguna aktif platform e-commerce di Indonesia menggunakan instrumen kuesioner berbasis model <strong>KAB (Knowledge, Attitude, Behavior)</strong> dan <strong>HAIS-Q</strong>. Sampel data primer yang berhasil dihimpun untuk analisis ini berjumlah <strong>${n} responden</strong>.
      </p>
      <p>
        Berdasarkan data demografis yang dikumpulkan, kelompok usia yang paling mendominasi adalah kelompok usia <strong>${domAge[0]}</strong> dengan jumlah sebanyak <strong>${domAge[1]} responden</strong> (${Math.round(domAge[1]/n*100)}%). Dalam perilaku penggunaan platform transaksi, sebaran preferensi platform e-commerce utama responden meliputi: Shopee (${Math.round(totalShopee/n*100)}%), Tokopedia (${Math.round(totalTokopedia/n*100)}%), TikTok Shop (${Math.round(totalTikTok/n*100)}%), Lazada (${Math.round(totalLazada/n*100)}%), dan Bukalapak (${Math.round(totalBukalapak/n*100)}%).
      </p>

      <h3>2. Analisis Tingkat Kesadaran KAB</h3>
      <p>
        Skor kesadaran dihitung dari rata-rata tiga dimensi utama dengan bobot nilai yang dinormalisasi hingga skala 100. Skor rata-rata kumulatif untuk masing-masing dimensi adalah sebagai berikut:
      </p>
      <ul>
        <li><strong>Knowledge (📘 Pengetahuan Keamanan):</strong> Rata-rata skor sebesar <strong>${avgK}%</strong>. Dimensi ini merepresentasikan pemahaman teoritis responden tentang ancaman siber (phishing, OTP, dan 2FA).</li>
        <li><strong>Attitude (💚 Sikap Keamanan):</strong> Rata-rata skor sebesar <strong>${avgA}%</strong>. Dimensi ini mengukur tingkat kepedulian, kekhawatiran terhadap risiko kebocoran data, dan kesetujuan responden terhadap tindakan preventif.</li>
        <li><strong>Behavior (🎯 Tindakan/Perilaku):</strong> Rata-rata skor sebesar <strong>${avgB}%</strong>. Dimensi ini merefleksikan kepatuhan dan kebiasaan nyata responden saat berhadapan dengan transaksi sehari-hari di dunia digital.</li>
      </ul>
      <p>
        Dengan demikian, secara kumulatif, tingkat kesadaran keamanan siber (*cybersecurity awareness*) dari seluruh responden memiliki nilai rata-rata <strong>${avgO}%</strong>, yang menempatkan kesadaran siber kolektif pada kategori <strong>${overallCat}</strong>.
      </p>

      <h3>3. Analisis Kerentanan & Korelasi Kasus Insiden Nyata</h3>
      <p>
        Sebuah poin kebaruan dari instrumen kuesioner ini adalah pencantuman butir pertanyaan terkait pengalaman insiden nyata yang dialami responden di lapangan. Hasil rekapitulasi data menunjukkan korelasi yang sangat mengkhawatirkan:
      </p>
      <ul>
        <li><strong>Eksploitasi Link Phishing:</strong> Sebanyak <strong>${phishTotal} responden</strong> (${phishPct}%) menyatakan pernah menjadi sasaran penerimaan tautan phishing palsu.</li>
        <li><strong>Pembajakan Keamanan OTP:</strong> Sebanyak <strong>${otpShareTotal} responden</strong> (${otpSharePct}%) mengaku pernah secara tidak sadar membagikan kode OTP rahasia mereka kepada pihak penipu yang mengaku sebagai customer service resmi.</li>
        <li><strong>Pencurian Akun & Kerugian Finansial:</strong> Sebanyak <strong>${accountStolenTotal} responden</strong> (${accountStolenPct}%) mengaku pernah mengalami insiden pembobolan akun, penyalahgunaan dompet digital, atau kehilangan saldo secara riil.</li>
      </ul>
      <p>
        <strong>Korelasi Kesenjangan KAB:</strong> Secara statistik deskriptif, terlihat fenomena kesenjangan yang khas di mana skor <em>Knowledge</em> (${avgK}%) dan <em>Attitude</em> (${avgA}%) berada pada level yang relatif lebih tinggi, tetapi menurun drastis di dimensi <em>Behavior</em> (${avgB}%). Hal ini membuktikan kelemahan manusia sebagai celah keamanan utama (*the weakest link*); di mana pemahaman dan kekhawatiran saja tidak serta merta bertransformasi menjadi tindakan pencegahan yang aktif. Banyak responden yang memahami bahaya OTP bocor namun tetap menyerahkannya saat di bawah tekanan psikologis (*social engineering*).
      </p>

      <h3>4. Rekomendasi untuk Industri E-commerce & Masa Depan Riset</h3>
      <p>
        Berdasarkan temuan di atas, rekomendasi taktis bagi penyelenggara platform e-commerce mencakup pembaruan metode edukasi keamanan. Sosialisasi tidak boleh sekadar berupa pengiriman pamflet digital atau teks peringatan yang monoton. Perlu adanya sistem deteksi link phishing terintegrasi di platform dan mitigasi penipuan real-time berbasis peringatan otomatis.
      </p>
      <p>
        Bagi penelitian metodologi selanjutnya, disarankan untuk melakukan uji regresi inferensial terstruktur guna memetakan seberapa signifikan pengaruh Knowledge dan Attitude secara parsial terhadap Behavior pengguna e-commerce, serta memperluas stratifikasi sampel ke daerah urban-rural demi keakuratan generalisasi.
      </p>
    </div>
  `;
}

// ============================================================
// ADMIN MODAL: VIEW INDIVIDUAL RESPONDENT DETAILED ANSWERS
// ============================================================
function openDetailModal(id) {
  const all = getResponses();
  const r = all.find(x => x.id === id);
  if (!r) return;

  const modal = document.getElementById('detail-modal');
  const body = document.getElementById('modal-body-content');
  const cat = getCategory(r.overall);

  const qListHTML = QUESTIONS.map((q, idx) => {
    const val = r.answers[q.id];
    let ansHTML = '';

    if (q.type === 'likert') {
      const isReversed = q.reverse ? ' (Reversed Score)' : '';
      ansHTML = `
        <div class="modal-likert-scale">
          ${[1, 2, 3, 4, 5].map(n => {
            const isSel = val === n ? ` selected ${q.section}` : '';
            return `<div class="modal-likert-node${isSel}">${n}</div>`;
          }).join('')}
          <span style="font-size:11px; color:var(--muted); margin-left:10px;">Dipilih: ${val} ${isReversed}</span>
        </div>
      `;
    } else if (q.type === 'checkbox') {
      const arr = val || [];
      ansHTML = `<div style="display:flex; gap:6px; flex-wrap:wrap;">
        ${arr.map(x => `<span class="tag-pill info">${x}</span>`).join('')}
      </div>`;
    } else if (q.type === 'radio') {
      let pillClass = 'info';
      if (val === 'Ya' || val === 'Ya, dan saya berikan' || val === 'Ya, pernah') pillClass = 'danger';
      if (val === 'Tidak' || val === 'Tidak pernah') pillClass = 'success';
      ansHTML = `<span class="tag-pill ${pillClass}">${val}</span>`;
    } else if (q.type === 'text') {
      ansHTML = `<div class="modal-ans-text">${val || '—'}</div>`;
    }

    return `<div class="modal-qa-item">
      <div class="modal-qa-q"><span style="color:var(--muted); font-weight:700;">Q${idx+1}.</span> ${q.q}</div>
      ${ansHTML}
    </div>`;
  }).join('');

  body.innerHTML = `
    <div class="modal-grid-profile">
      <div class="profile-item"><strong>Nama Responden:</strong> ${r.nama}</div>
      <div class="profile-item"><strong>Rentang Usia:</strong> ${r.usia}</div>
      <div class="profile-item"><strong>Platform Dipakai:</strong> ${r.platform}</div>
      <div class="profile-item"><strong>Lama Penggunaan:</strong> ${r.lama}</div>
      <div class="profile-item"><strong>Frekuensi/Bulan:</strong> ${r.frekuensi}</div>
      <div class="profile-item"><strong>Waktu Mengisi:</strong> ${r.ts}</div>
    </div>

    <div class="modal-section-title">📊 Analisis Penilaian Dimensi KAB</div>
    <div class="modal-score-wrap">
      <div class="modal-score-box">
        <div class="modal-score-box-num K">${r.K}%</div>
        <div class="modal-score-box-lbl">Knowledge</div>
      </div>
      <div class="modal-score-box">
        <div class="modal-score-box-num A">${r.A}%</div>
        <div class="modal-score-box-lbl">Attitude</div>
      </div>
      <div class="modal-score-box">
        <div class="modal-score-box-num B">${r.B}%</div>
        <div class="modal-score-box-lbl">Behavior</div>
      </div>
      <div class="modal-score-box overall">
        <div class="modal-score-box-num O">${r.overall}%</div>
        <div class="modal-score-box-lbl">${cat.label}</div>
      </div>
    </div>

    <div class="modal-section-title">📋 Jawaban Lengkap Kuesioner (18 Butir)</div>
    <div class="modal-qa-list">
      ${qListHTML}
    </div>
  `;

  modal.classList.add('show');
}

function closeDetailModal() {
  document.getElementById('detail-modal').classList.remove('show');
}

// ============================================================
// DATA DELETION CONTROLS (ADMIN)
// ============================================================
async function triggerDelete(id) {
  if (confirm('Apakah Anda yakin ingin menghapus data responden ini? Tindakan ini tidak bisa dibatalkan.')) {
    if (db) {
      try {
        await db.collection("responses").doc(String(id)).delete();
        console.log("Data responden berhasil dihapus dari Firebase.");
      } catch (err) {
        console.error("Gagal menghapus data dari Firebase:", err);
        alert("Gagal menghapus data dari server Firebase. Mencoba menghapus secara lokal...");
      }
    }
    
    // Update local fallback
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    const filtered = all.filter(r => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    
    await loadResponsesFromServer();
    renderSummaryTab();
    updateStatCounter();
  }
}

async function triggerClearAll() {
  if (confirm('PERINGATAN! Apakah Anda yakin ingin mengosongkan seluruh database responden? Semua data yang tersimpan akan terhapus selamanya.')) {
    if (db) {
      try {
        const snapshot = await db.collection("responses").get();
        const batch = db.batch();
        snapshot.forEach(doc => {
          batch.delete(doc.ref);
        });
        await batch.commit();
        console.log("Seluruh data berhasil dihapus dari Firebase.");
      } catch (err) {
        console.error("Gagal mengosongkan database Firebase:", err);
        alert("Gagal mengosongkan database dari server Firebase.");
      }
    }
    
    // Kosongkan lokal fallback
    localStorage.removeItem(STORAGE_KEY);
    
    await loadResponsesFromServer();
    renderSummaryTab();
    updateStatCounter();
    alert('Database responden berhasil dikosongkan.');
  }
}

// ============================================================
// EXPORT CSV
// ============================================================
function exportCSV() {
  const all = getResponses();
  if (!all.length) { alert('Belum ada data untuk diekspor.'); return; }
  
  const headers = [
    'No', 'Nama Responden', 'Usia', 'Platform', 'Frekuensi Transaksi', 'Lama Penggunaan',
    'K_Score', 'A_Score', 'B_Score', 'Overall_Score', 'Kategori', 'Pernah Phishing (I1)', 
    'Pernah Diminta OTP (I2)', 'Pernah Stolen Akun (I3)', 'Tindakan (I4)', 'Waktu Mengisi'
  ];
  
  const rows = all.map((r, i) => [
    i+1, r.nama, r.usia, r.platform, r.frekuensi, r.lama,
    r.K, r.A, r.B, r.overall, getCategory(r.overall).label,
    r.I1, r.I2, r.I3, r.I4, r.ts
  ].map(v => `"${String(v).replace(/"/g,'""')}"`).join(','));
  
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'cyberaware_data_metopen.csv';
  a.click();
  URL.revokeObjectURL(url);
}

// ============================================================
// NAVIGATION & PAGE INITIALIZATION
// ============================================================
function goTo(screen) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  
  const activeScreen = document.getElementById('screen-' + screen);
  if (activeScreen) activeScreen.classList.add('active');
  
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  
  const map = { home: 0, survey: 1, admin: 2, 'admin-login': 2 };
  const targetIdx = map[screen];
  if (targetIdx !== undefined) {
    const navBtn = document.querySelectorAll('.nav-btn')[targetIdx];
    if (navBtn) navBtn.classList.add('active');
  }
  
  if (screen === 'admin') {
    renderAdmin();
  } else if (screen === 'admin-login') {
    document.getElementById('admin-pin-field').focus();
  }
  
  window.scrollTo(0, 0);
}

function updateStatCounter() {
  const n = getResponses().length;
  const el = document.getElementById('stat-responden');
  if (!el) return;
  
  let start = 0;
  const step = Math.ceil(n / 20) || 1;
  const timer = setInterval(() => {
    start = Math.min(start + step, n);
    el.textContent = start;
    if (start >= n) clearInterval(timer);
  }, 50);
}

// Initialize Statistics Counter & Load Data on load
loadResponsesFromServer().then(() => {
  updateStatCounter();
});
