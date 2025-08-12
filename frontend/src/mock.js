/* Frontend-only mock data and localStorage helpers for FixitFast */

// Keys
const LS_KEYS = {
  JOBS: "ff_jobs",
  SAVED: "ff_saved_jobs",
  APPLIED: "ff_applied_jobs",
  NOTIFS: "ff_notifications",
  MESSAGES: "ff_messages"
};

// Seed data
const seedCategories = [
  "Elektrikal",
  "Plumbing",
  "Tukang Bangunan",
  "AC & Refrigerasi",
  "Kebersihan",
  "IT & Networking",
  "Pindahan",
  "Lainnya"
];

const seedJobs = [
  {
    id: "J-1001",
    title: "Perbaikan AC tidak dingin",
    category: "AC & Refrigerasi",
    budget: 350000,
    urgency: "Tinggi",
    distanceKm: 3.2,
    rating: 4.7,
    poster: {
      name: "Budi Santoso",
      avatar: "https://i.pravatar.cc/100?img=12"
    },
    provider: {
      name: "Adi Service",
      phone: "+6281234567890",
      avatar: "https://i.pravatar.cc/100?img=32"
    },
    location: "Kemang, Jakarta Selatan",
    createdAt: Date.now() - 1000 * 60 * 60 * 2
  },
  {
    id: "J-1002",
    title: "Saluran air mampet",
    category: "Plumbing",
    budget: 250000,
    urgency: "Sedang",
    distanceKm: 6.1,
    rating: 4.2,
    poster: {
      name: "Sari Dewi",
      avatar: "https://i.pravatar.cc/100?img=21"
    },
    provider: {
      name: "Mitra Karya Air",
      phone: "+6285212345678",
      avatar: "https://i.pravatar.cc/100?img=49"
    },
    location: "BSD, Tangerang",
    createdAt: Date.now() - 1000 * 60 * 60 * 8
  },
  {
    id: "J-1003",
    title: "Instalasi jaringan Wi‑Fi kantor",
    category: "IT & Networking",
    budget: 1250000,
    urgency: "Rendah",
    distanceKm: 11.4,
    rating: 4.9,
    poster: {
      name: "PT Maju Lancar",
      avatar: "https://i.pravatar.cc/100?img=7"
    },
    provider: {
      name: "NetPro ID",
      phone: "+6281311122233",
      avatar: "https://i.pravatar.cc/100?img=15"
    },
    location: "Kuningan, Jakarta Selatan",
    createdAt: Date.now() - 1000 * 60 * 60 * 24
  }
];

// Init localStorage once
(function init() {
  if (!localStorage.getItem(LS_KEYS.JOBS)) {
    localStorage.setItem(LS_KEYS.JOBS, JSON.stringify(seedJobs));
  }
  if (!localStorage.getItem(LS_KEYS.SAVED)) {
    localStorage.setItem(LS_KEYS.SAVED, JSON.stringify([]));
  }
  if (!localStorage.getItem(LS_KEYS.APPLIED)) {
    localStorage.setItem(LS_KEYS.APPLIED, JSON.stringify([]));
  }
  if (!localStorage.getItem(LS_KEYS.NOTIFS)) {
    localStorage.setItem(LS_KEYS.NOTIFS, JSON.stringify([]));
  }
  if (!localStorage.getItem(LS_KEYS.MESSAGES)) {
    localStorage.setItem(LS_KEYS.MESSAGES, JSON.stringify({}));
  }
})();

// Helpers
const uid = (prefix = "ID") => `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString().slice(-3)}`;
const currency = n => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n || 0);

function getJobs() {
  return JSON.parse(localStorage.getItem(LS_KEYS.JOBS) || "[]");
}

function addJob(jobInput) {
  const data = getJobs();
  const newJob = {
    id: uid("J"),
    title: jobInput.title,
    category: jobInput.category,
    budget: Number(jobInput.budget || 0),
    urgency: jobInput.urgency || "Sedang",
    distanceKm: Math.max(0.5, Math.round((Math.random() * 12 + 1) * 10) / 10),
    rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    poster: jobInput.poster || { name: "Anda", avatar: "https://i.pravatar.cc/100?img=68" },
    provider: jobInput.provider || { name: "Belum ditetapkan", phone: jobInput.whatsapp || "+6280000000000", avatar: "https://i.pravatar.cc/100?img=5" },
    location: jobInput.location || "Lokasi tidak ditentukan",
    createdAt: Date.now()
  };
  data.unshift(newJob);
  localStorage.setItem(LS_KEYS.JOBS, JSON.stringify(data));
  pushNotif({
    title: "Job diposting",
    body: `“${newJob.title}” berhasil dipublikasikan`,
    type: "success",
    meta: { jobId: newJob.id }
  });
  return newJob;
}

function toggleSave(jobId) {
  const saved = new Set(JSON.parse(localStorage.getItem(LS_KEYS.SAVED) || "[]"));
  if (saved.has(jobId)) saved.delete(jobId); else saved.add(jobId);
  const arr = Array.from(saved);
  localStorage.setItem(LS_KEYS.SAVED, JSON.stringify(arr));
  pushNotif({
    title: saved.has(jobId) ? "Disimpan" : "Dihapus",
    body: saved.has(jobId) ? "Pekerjaan ditambahkan ke tersimpan" : "Pekerjaan dihapus dari tersimpan",
    type: "info",
    meta: { jobId }
  });
  return arr;
}

function getSaved() {
  return JSON.parse(localStorage.getItem(LS_KEYS.SAVED) || "[]");
}

function applyToJob(jobId) {
  const applied = new Set(JSON.parse(localStorage.getItem(LS_KEYS.APPLIED) || "[]"));
  applied.add(jobId);
  const arr = Array.from(applied);
  localStorage.setItem(LS_KEYS.APPLIED, JSON.stringify(arr));
  pushNotif({ title: "Lamaran terkirim", body: "Pemberi kerja akan menghubungi Anda", type: "success", meta: { jobId } });
  return arr;
}

function getApplied() {
  return JSON.parse(localStorage.getItem(LS_KEYS.APPLIED) || "[]");
}

function pushNotif(n) {
  const list = JSON.parse(localStorage.getItem(LS_KEYS.NOTIFS) || "[]");
  const item = { id: uid("N"), time: Date.now(), ...n };
  list.unshift(item);
  localStorage.setItem(LS_KEYS.NOTIFS, JSON.stringify(list));
  return item;
}

function getNotifs() {
  return JSON.parse(localStorage.getItem(LS_KEYS.NOTIFS) || "[]");
}

function getMessages(threadId) {
  const map = JSON.parse(localStorage.getItem(LS_KEYS.MESSAGES) || "{}");
  return map[threadId] || [
    { id: uid("M"), from: "provider", text: "Halo! Ada yang bisa dibantu?", time: Date.now() - 1000 * 60 * 3 },
    { id: uid("M"), from: "you", text: "Halo, saya butuh bantuan segera.", time: Date.now() - 1000 * 60 * 2 }
  ];
}

function sendMessage(threadId, msg) {
  const map = JSON.parse(localStorage.getItem(LS_KEYS.MESSAGES) || "{}");
  const arr = map[threadId] || [];
  const m = { id: uid("M"), from: "you", text: msg, time: Date.now() };
  arr.push(m);
  map[threadId] = arr;
  localStorage.setItem(LS_KEYS.MESSAGES, JSON.stringify(map));
  return m;
}

export const Mock = {
  currency,
  categories: seedCategories,
  getJobs,
  addJob,
  toggleSave,
  getSaved,
  applyToJob,
  getApplied,
  getNotifs,
  getMessages,
  sendMessage
};