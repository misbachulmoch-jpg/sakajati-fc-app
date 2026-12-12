const { useState, useEffect, useMemo } = React;

const STORAGE_KEY = "sakajati_fc_v3_data";
const ADMIN_PIN_KEY = "sakajati_fc_admin_pin";
const DEFAULT_PIN = "1945";

const formatRupiah = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(num) || 0);

function compressImageFile(file, maxSize = 320, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Pilih file gambar yang valid (JPG, PNG, WebP)."));
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(ev.target?.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Gagal memuat gambar."));
      img.src = String(ev.target?.result || "");
    };
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsDataURL(file);
  });
}

function SakajatiCrest({ className = "w-11 h-11" }) {
  return (
    <svg viewBox="0 0 120 140" className={className} aria-label="Logo SAKAJATI FC">
      <defs>
        <linearGradient id="sjGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F0D48A" />
          <stop offset="50%" stopColor="#D9B36C" />
          <stop offset="100%" stopColor="#9D7634" />
        </linearGradient>
        <linearGradient id="sjField" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1D6640" />
          <stop offset="100%" stopColor="#0E3822" />
        </linearGradient>
      </defs>
      <path
        d="M12 10 L108 10 L102 82 C98 112 60 132 60 132 C60 132 22 112 18 82 Z"
        fill="url(#sjGold)"
        stroke="#141916"
        strokeWidth="3"
      />
      <path
        d="M18 16 L102 16 L97 80 C93 105 60 124 60 124 C60 124 27 105 23 80 Z"
        fill="#0F1713"
      />
      <path d="M22 20 L98 20 L96 43 L24 43 Z" fill="#165032" />
      <rect x="24" y="43" width="72" height="19" fill="#7A4B2A" />
      <line x1="36" y1="43" x2="36" y2="62" stroke="#533018" strokeWidth="1.5" />
      <line x1="48" y1="43" x2="48" y2="62" stroke="#533018" strokeWidth="1.5" />
      <line x1="60" y1="43" x2="60" y2="62" stroke="#533018" strokeWidth="1.5" />
      <line x1="72" y1="43" x2="72" y2="62" stroke="#533018" strokeWidth="1.5" />
      <line x1="84" y1="43" x2="84" y2="62" stroke="#533018" strokeWidth="1.5" />
      <path d="M57 44 L63 44 L65 62 L55 62 Z" fill="#4B2B15" />
      <path d="M46 62 Q60 56 74 62" fill="none" stroke="#4B2B15" strokeWidth="2" />
      <circle cx="60" cy="34" r="11" fill="#237A4B" stroke="#10291B" strokeWidth="1.5" />
      <circle cx="49" cy="37" r="8" fill="#1D6640" stroke="#10291B" strokeWidth="1.5" />
      <circle cx="71" cy="37" r="8" fill="#1D6640" stroke="#10291B" strokeWidth="1.5" />
      <circle cx="60" cy="30" r="8" fill="#2E965E" stroke="#10291B" strokeWidth="1.5" />
      <text
        x="60"
        y="21"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.2"
        fontWeight="900"
        letterSpacing="0.5"
        fontFamily="sans-serif"
      >
        SAKA JATI FC
      </text>
      <path
        d="M24 62 L96 62 L92 81 C88 102 60 119 60 119 C60 119 32 102 28 81 Z"
        fill="url(#sjField)"
      />
      <path
        d="M24 62 Q60 55 96 62"
        fill="none"
        stroke="#D9B36C"
        strokeWidth="2.5"
      />
      <circle cx="60" cy="80" r="13" fill="#F8FAFC" stroke="#111827" strokeWidth="1.8" />
      <polygon points="60,74 65,78 63,84 57,84 55,78" fill="#111827" />
      <polygon points="52,101 60,97 68,101 68,110 60,114 52,110" fill="#F5F0E1" stroke="#1F2937" strokeWidth="1.3" />
      <circle cx="56" cy="103" r="1.1" fill="#1F2937" />
      <circle cx="60" cy="106" r="1.1" fill="#1F2937" />
      <circle cx="64" cy="103" r="1.1" fill="#1F2937" />
    </svg>
  );
}

function ClubLogo({ logoUrl, className = "w-11 h-11" }) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt="Logo Klub"
        className={`${className} rounded-xl object-cover border border-[#D9B36C]/50 bg-[#0b0f0c] shrink-0`}
      />
    );
  }
  return <SakajatiCrest className={`${className} shrink-0`} />;
}

function JerseyArtwork({ jersey, view = "front" }) {
  const primary = jersey.primaryColor || "#1D4ED8";
  const secondary = jersey.secondaryColor || "#FFFFFF";
  const accent = jersey.accentColor || "#0F172A";
  const sponsor = jersey.sponsor || "PEMDES JATIMALANG";
  const isBack = view === "back";

  return (
    <div className="relative w-full h-44 rounded-xl bg-gradient-to-b from-[#17201b] to-[#0d120f] border border-white/10 flex items-center justify-center overflow-hidden p-2">
      {jersey.customImage ? (
        <img
          src={jersey.customImage}
          alt={jersey.name}
          className="w-full h-full object-contain rounded-lg"
        />
      ) : (
        <svg viewBox="0 0 220 150" className="w-full h-full max-w-[210px]">
          <path
            d="M62 22 L86 14 Q110 26 134 14 L158 22 L192 48 L172 74 L152 58 L152 136 L68 136 L68 58 L48 74 L28 48 Z"
            fill={primary}
            stroke={secondary}
            strokeWidth="2.5"
          />
          <path
            d="M86 14 Q110 28 134 14 L126 25 Q110 34 94 25 Z"
            fill={secondary}
          />
          {!isBack ? (
            <>
              <circle cx="132" cy="52" r="9" fill={secondary} stroke={accent} strokeWidth="1.5" />
              <circle cx="132" cy="52" r="4.5" fill="#165032" />
              <rect x="74" y="68" width="72" height="24" rx="3" fill={accent} fillOpacity="0.82" />
              <text
                x="110"
                y="83"
                textAnchor="middle"
                fill={secondary}
                fontSize="9.5"
                fontWeight="800"
                fontFamily="sans-serif"
              >
                {sponsor.slice(0, 18)}
              </text>
              <text
                x="110"
                y="104"
                textAnchor="middle"
                fill={secondary}
                fontSize="7"
                fontWeight="700"
                letterSpacing="1"
                fontFamily="sans-serif"
              >
                TARUNA JATI • PANCALODRA
              </text>
            </>
          ) : (
            <>
              <text
                x="110"
                y="45"
                textAnchor="middle"
                fill={secondary}
                fontSize="8"
                fontWeight="800"
                letterSpacing="1.2"
                fontFamily="sans-serif"
              >
                SAKAJATI FC
              </text>
              <text
                x="110"
                y="84"
                textAnchor="middle"
                fill={secondary}
                fontSize="34"
                fontWeight="900"
                stroke={accent}
                strokeWidth="1.5"
                fontFamily="sans-serif"
              >
                {jersey.number || "10"}
              </text>
              <rect x="78" y="96" width="64" height="16" rx="2" fill={accent} fillOpacity="0.85" />
              <text
                x="110"
                y="107"
                textAnchor="middle"
                fill={secondary}
                fontSize="6.5"
                fontWeight="800"
                fontFamily="sans-serif"
              >
                JATIMALANG FANS
              </text>
            </>
          )}
        </svg>
      )}
      <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/65 text-[#D9B36C] border border-[#D9B36C]/30">
        {isBack ? "Tampak Belakang" : "Tampak Depan"}
      </span>
    </div>
  );
}

const INITIAL_PLAYERS = [
  { id: 1, name: "Tyo", number: 1, position: "GK", role: "Penjaga Gawang", status: "Fit", goals: 0, assists: 1, phone: "0812-2600-0101", photo: "" },
  { id: 2, name: "Sunar", number: 4, position: "DEF", role: "Bek Tengah (VC)", status: "Fit", goals: 1, assists: 2, phone: "0812-2600-0104", photo: "" },
  { id: 3, name: "Wiji", number: 5, position: "DEF", role: "Bek Tengah", status: "Fit", goals: 0, assists: 1, phone: "0812-2600-0105", photo: "" },
  { id: 4, name: "Mashuri", number: 2, position: "DEF", role: "Bek Kanan / Wingback", status: "Fit", goals: 1, assists: 4, phone: "0812-2600-0102", photo: "" },
  { id: 5, name: "Agung", number: 3, position: "DEF", role: "Bek Kiri / Wingback", status: "Fit", goals: 0, assists: 3, phone: "0812-2600-0103", photo: "" },
  { id: 6, name: "Bekti", number: 6, position: "MID", role: "Gelandang Bertahan", status: "Fit", goals: 2, assists: 3, phone: "0812-2600-0106", photo: "" },
  { id: 7, name: "Yayan", number: 8, position: "MID", role: "Gelandang Tengah (C)", status: "Fit", goals: 4, assists: 6, phone: "0812-2600-0108", photo: "" },
  { id: 8, name: "Rokhi", number: 10, position: "MID", role: "Gelandang Serang", status: "Fit", goals: 5, assists: 5, phone: "0812-2600-0110", photo: "" },
  { id: 9, name: "Eko", number: 7, position: "FWD", role: "Sayap Kanan", status: "Fit", goals: 4, assists: 4, phone: "0812-2600-0107", photo: "" },
  { id: 10, name: "Ipul", number: 11, position: "FWD", role: "Sayap Kiri", status: "Cedera Ringan", goals: 3, assists: 3, phone: "0812-2600-0111", photo: "" },
  { id: 11, name: "Rio", number: 9, position: "FWD", role: "Penyerang Utama", status: "Fit", goals: 7, assists: 2, phone: "0812-2600-0109", photo: "" },
  { id: 12, name: "Riski", number: 13, position: "MID", role: "Rotasi Lini Tengah", status: "Fit", goals: 1, assists: 2, phone: "0812-2600-0113", photo: "" },
  { id: 13, name: "Yoni", number: 12, position: "GK", role: "Kiper Pelapis", status: "Fit", goals: 0, assists: 0, phone: "0812-2600-0112", photo: "" },
  { id: 14, name: "Mesbach", number: 17, position: "FWD", role: "Super Sub / Sayap", status: "Fit", goals: 2, assists: 2, phone: "0812-2600-0117", photo: "" },
];

const INITIAL_MATCHES = [
  {
    id: 101,
    opponent: "Persik Klirong United",
    date: "2026-12-20",
    time: "15:30 WIB",
    venue: "Lapangan Desa Jatimalang (Gunung Malang)",
    competition: "Laga Persahabatan / Trofeo",
    status: "upcoming",
    homeScore: null,
    awayScore: null,
    scorers: "",
  },
  {
    id: 102,
    opponent: "Putra Gebangsari FC",
    date: "2026-12-06",
    time: "15:15 WIB",
    venue: "Lapangan Desa Wotbuwono",
    competition: "Liga Antar Desa",
    status: "finished",
    homeScore: 3,
    awayScore: 1,
    scorers: "Rio (2), Rokhi",
  },
  {
    id: 103,
    opponent: "Bintang Timur Kebumen",
    date: "2026-11-29",
    time: "15:30 WIB",
    venue: "Lapangan Desa Jatimalang (Gunung Malang)",
    competition: "Laga Uji Coba",
    status: "finished",
    homeScore: 2,
    awayScore: 2,
    scorers: "Yayan, Eko",
  },
];

const INITIAL_JERSEYS = [
  {
    id: "j1",
    code: "SJ-01",
    name: "Royal Blue Stripe Edition",
    edition: "Home / Matchday",
    number: "10",
    price: 145000,
    primaryColor: "#1D4ED8",
    secondaryColor: "#FFFFFF",
    accentColor: "#0F172A",
    sponsor: "PEMDES JATIMALANG",
    customImage: "",
    notes: "Jersey biru-putih garis vertikal dengan aksen Taruna Jati & Laskar Pancalodra.",
  },
  {
    id: "j2",
    code: "SJ-02",
    name: "Navy Diamond Collar",
    edition: "Away / Classic",
    number: "13",
    price: 150000,
    primaryColor: "#1E293B",
    secondaryColor: "#F8FAFC",
    accentColor: "#1D4ED8",
    sponsor: "PEMDES JATIMALANG",
    customImage: "",
    notes: "Kerah polo putih klasik dengan motif geometris navy & biru.",
  },
  {
    id: "j3",
    code: "SJ-03",
    name: "Sapphire Laurel Crest",
    edition: "Third / Special",
    number: "8",
    price: 150000,
    primaryColor: "#1E3A8A",
    secondaryColor: "#FFFFFF",
    accentColor: "#172554",
    sponsor: "PEMDES JATIMALANG",
    customImage: "",
    notes: "Biru safir berkerah putih dengan detail lis samping.",
  },
  {
    id: "j4",
    code: "SJ-04",
    name: "Sky & Violet Vertical",
    edition: "Supporter Edition",
    number: "9",
    price: 140000,
    primaryColor: "#0284C7",
    secondaryColor: "#FFFFFF",
    accentColor: "#4C1D95",
    sponsor: "PEMDES JATIMALANG",
    customImage: "",
    notes: "Kombinasi biru muda dan ungu gelap untuk suporter Jatimalang.",
  },
  {
    id: "j5",
    code: "SJ-05",
    name: "Maroon & Charcoal Stripe",
    edition: "Alternatif / Street",
    number: "6",
    price: 145000,
    primaryColor: "#6B1D2F",
    secondaryColor: "#F8FAFC",
    accentColor: "#18181B",
    sponsor: "PEMDES JATIMALANG",
    customImage: "",
    notes: "Perpaduan merah marun dan hitam arang dengan kerah berkancing.",
  },
];

const INITIAL_ORDERS = [
  {
    id: 501,
    buyer: "Rokhi",
    jerseyId: "j1",
    jerseyName: "Royal Blue Stripe Edition",
    size: "L",
    customName: "ROKHI",
    customNumber: "10",
    qty: 1,
    totalPrice: 145000,
    status: "Lunas",
    recordedInFinance: true,
  },
];

const INITIAL_TRANSACTIONS = [
  {
    id: 201,
    type: "income",
    category: "Kas Rutin & Sponsor",
    title: "Dukungan Awal & Kas Tim Saka Jati",
    amount: 1500000,
    date: "2026-11-20",
  },
  {
    id: 202,
    type: "expense",
    category: "Perlengkapan Latihan",
    title: "Bola Latihan, Cone & Rompi Skuad",
    amount: 425000,
    date: "2026-11-25",
  },
  {
    id: 203,
    type: "income",
    category: "Merchandise & Jersey",
    title: "Pre-Order Jersey #501 - Rokhi (L)",
    amount: 145000,
    date: "2026-12-02",
  },
];

const INITIAL_ANNOUNCEMENTS = [
  {
    id: 301,
    title: "Kumpul Skuad & Latihan Taktik Menjelang Laga",
    body: "Seluruh pemain hadir 30 menit sebelum kick-off di Lapangan Gunung Malang. Bawa sepatu bola, kaos kaki panjang, dan konfirmasi kehadiran.",
    date: "2026-12-12",
    pinned: true,
  },
  {
    id: 302,
    title: "Pre-Order Merchandise Jersey SAKAJATI FC Dibuka",
    body: "Tersedia pilihan ukuran S sampai XXL. Bisa custom nama dan nomor punggung sesuai katalog resmi Jatimalang.",
    date: "2026-12-10",
    pinned: false,
  },
];

const FORMATIONS = {
  "3-5-2": [
    { slot: "GK", label: "GK", x: 50, y: 88 },
    { slot: "DEF1", label: "LCB", x: 24, y: 70 },
    { slot: "DEF2", label: "CB", x: 50, y: 73 },
    { slot: "DEF3", label: "RCB", x: 76, y: 70 },
    { slot: "MID1", label: "LWB", x: 14, y: 47 },
    { slot: "MID2", label: "LCM", x: 34, y: 52 },
    { slot: "MID3", label: "CDM", x: 50, y: 58 },
    { slot: "MID4", label: "RCM", x: 66, y: 52 },
    { slot: "MID5", label: "RWB", x: 86, y: 47 },
    { slot: "FWD1", label: "ST", x: 37, y: 24 },
    { slot: "FWD2", label: "ST", x: 63, y: 24 },
  ],
  "4-3-3": [
    { slot: "GK", label: "GK", x: 50, y: 88 },
    { slot: "DEF1", label: "LB", x: 18, y: 70 },
    { slot: "DEF2", label: "LCB", x: 39, y: 72 },
    { slot: "DEF3", label: "RCB", x: 61, y: 72 },
    { slot: "DEF4", label: "RB", x: 82, y: 70 },
    { slot: "MID1", label: "LCM", x: 30, y: 49 },
    { slot: "MID2", label: "CDM", x: 50, y: 55 },
    { slot: "MID3", label: "RCM", x: 70, y: 49 },
    { slot: "FWD1", label: "LW", x: 22, y: 25 },
    { slot: "FWD2", label: "ST", x: 50, y: 20 },
    { slot: "FWD3", label: "RW", x: 78, y: 25 },
  ],
  "4-4-2": [
    { slot: "GK", label: "GK", x: 50, y: 88 },
    { slot: "DEF1", label: "LB", x: 18, y: 70 },
    { slot: "DEF2", label: "LCB", x: 39, y: 72 },
    { slot: "DEF3", label: "RCB", x: 61, y: 72 },
    { slot: "DEF4", label: "RB", x: 82, y: 70 },
    { slot: "MID1", label: "LM", x: 18, y: 47 },
    { slot: "MID2", label: "LCM", x: 39, y: 50 },
    { slot: "MID3", label: "RCM", x: 61, y: 50 },
    { slot: "MID4", label: "RM", x: 82, y: 47 },
    { slot: "FWD1", label: "ST", x: 37, y: 23 },
    { slot: "FWD2", label: "ST", x: 63, y: 23 },
  ],
};

const DEFAULT_DATA = {
  club: {
    name: "SAKAJATI FC",
    tagline: "Laskar Pancalodra • Taruna Jati",
    location: "Desa Jatimalang • Lapangan Gunung Malang",
    coach: "Erwin Rosiandi",
    supporters: "Jatimalang Football Fans",
    whatsappAdmin: "6281226000100",
    logoUrl: "",
  },
  players: INITIAL_PLAYERS,
  matches: INITIAL_MATCHES,
  jerseys: INITIAL_JERSEYS,
  orders: INITIAL_ORDERS,
  transactions: INITIAL_TRANSACTIONS,
  announcements: INITIAL_ANNOUNCEMENTS,
  formation: "3-5-2",
  lineup: {
    GK: 1,
    DEF1: 3,
    DEF2: 2,
    DEF3: 5,
    MID1: 4,
    MID2: 7,
    MID3: 6,
    MID4: 8,
    MID5: 14,
    FWD1: 11,
    FWD2: 9,
  },
  rsvpIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14],
};

function loadInitialData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_DATA,
      ...parsed,
      club: { ...DEFAULT_DATA.club, ...(parsed.club || {}) },
      players: Array.isArray(parsed.players) && parsed.players.length ? parsed.players : DEFAULT_DATA.players,
      matches: Array.isArray(parsed.matches) ? parsed.matches : DEFAULT_DATA.matches,
      jerseys: Array.isArray(parsed.jerseys) && parsed.jerseys.length ? parsed.jerseys : DEFAULT_DATA.jerseys,
      orders: Array.isArray(parsed.orders) ? parsed.orders : DEFAULT_DATA.orders,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : DEFAULT_DATA.transactions,
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : DEFAULT_DATA.announcements,
      lineup: { ...DEFAULT_DATA.lineup, ...(parsed.lineup || {}) },
      rsvpIds: Array.isArray(parsed.rsvpIds) ? parsed.rsvpIds : DEFAULT_DATA.rsvpIds,
    };
  } catch {
    return DEFAULT_DATA;
  }
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Terjadi kesalahan tampilan." };
  }
  handleReset = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {}
    this.setState({ hasError: false, message: "" });
  };
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0b0f0c] text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#131a15] border border-[#D9B36C]/40 rounded-2xl p-5 space-y-3">
            <h2 className="text-lg font-bold text-[#D9B36C]">Pemulihan Aplikasi SAKAJATI FC</h2>
            <p className="text-sm text-zinc-300">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="w-full py-2.5 rounded-xl bg-[#165032] hover:bg-[#1e6b43] font-semibold text-sm"
            >
              Muat Ulang Data Default
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SakajatiFCApp() {
  const [data, setData] = useState(loadInitialData);
  const [activeTab, setActiveTab] = useState("home");
  const [isAdmin, setIsAdmin] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [adminPin, setAdminPin] = useState(() => {
    try {
      return window.localStorage.getItem(ADMIN_PIN_KEY) || DEFAULT_PIN;
    } catch {
      return DEFAULT_PIN;
    }
  });
  const [toast, setToast] = useState("");

  // State Skuad
  const [posFilter, s
