import Link from "next/link";

const PROBLEMS = [
  {
    icon: "📱",
    bg: "rgba(248,113,113,0.18)",
    title: "Screen time berlebihan",
    body: "Distraksi media sosial menurunkan fokus belajar",
  },
  {
    icon: "😴",
    bg: "rgba(251,191,36,0.15)",
    title: "Kurang tidur",
    body: "Begadang menjelang ujian merusak retensi memori",
  },
  {
    icon: "😰",
    bg: "rgba(167,139,250,0.15)",
    title: "Stres akademik tinggi",
    body: "Exam anxiety menurunkan performa saat ujian",
  },
  {
    icon: "📖",
    bg: "rgba(96,165,250,0.15)",
    title: "Jam belajar tidak konsisten",
    body: "Tanpa pola belajar teratur, nilai sulit stabil",
  },
];

const STATS = [
  ["60%+", "Mahasiswa alami stres akademik selama kuliah"],
  ["70%+", "Kesulitan mengatur waktu belajar efektif"],
  ["80%+", "Nilai dipengaruhi faktor non-akademik"],
  ["100%", "Butuh evaluasi belajar yang lebih personal"],
];

const IMPACTS = [
  {
    icon: "📉",
    bg: "rgba(248,113,113,0.15)",
    title: "Performa Akademik",
    items: ["Nilai ujian menurun", "Sulit memahami materi", "Risiko gagal mata kuliah"],
  },
  {
    icon: "🧠",
    bg: "rgba(167,139,250,0.15)",
    title: "Kesehatan Mental",
    items: ["Burnout & kelelahan", "Overthinking berlebih", "Academic anxiety"],
  },
  {
    icon: "⏰",
    bg: "rgba(251,191,36,0.15)",
    title: "Manajemen Waktu",
    items: ["Belajar tidak efektif", "Distraksi media sosial", "Produktivitas rendah"],
  },
];

const SOLUTIONS = [
  "Memprediksi nilai akhir mahasiswa",
  "Mengidentifikasi kekuatan akademik",
  "Menemukan kelemahan yang perlu diperbaiki",
  "Memberikan rekomendasi personal",
  "Simulasi peningkatan nilai",
  "Analisis berbasis data perilaku belajar",
];

const STEPS = [
  "Student Profile",
  "Feature Engineering",
  "XGBoost Model",
  "Score Prediction",
  "Behavior Analysis",
  "Recommendations",
];

const FEATURES = [
  {
    icon: "🎯",
    bg: "rgba(96,165,250,0.18)",
    title: "Score Prediction",
    body: "Prediksi nilai akhir berdasarkan profil belajar",
  },
  {
    icon: "💪",
    bg: "rgba(52,211,153,0.16)",
    title: "Strength Analysis",
    body: "Kenali faktor pendukung performa kamu",
  },
  {
    icon: "📈",
    bg: "rgba(251,191,36,0.15)",
    title: "Improvement Plan",
    body: "Simulasi kenaikan nilai dari perubahan perilaku",
  },
  {
    icon: "🤖",
    bg: "rgba(167,139,250,0.15)",
    title: "ML Powered",
    body: "XGBoost dilatih pada data mahasiswa nyata",
  },
];

export default function HomePage() {
  return (
    <>
      <div style={{ marginBottom: 8 }}>
        <span className="pill">Machine Learning · XGBoost</span>
      </div>

      <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 12 }}>
        Predict Your Academic
        <br />
        Performance with <span style={{ color: "var(--accent)" }}>AI</span>
      </h1>

      <p style={{ fontSize: 14, color: "var(--text-2)", maxWidth: 600, marginBottom: 8 }}>
        GradeOwl menganalisis kebiasaan belajar, pola tidur, dan faktor perilaku untuk memprediksi
        nilai akhir kamu — dan memberikan rekomendasi personal untuk meningkatkannya.
      </p>

      <hr className="rule" />

      <p className="eyebrow">Tantangan yang dihadapi mahasiswa</p>
      <div className="grid grid-2">
        {PROBLEMS.map((p) => (
          <div key={p.title} className="card-soft" style={{ display: "flex", gap: 10 }}>
            <span className="icon-tile" style={{ background: p.bg, width: 32, height: 32, fontSize: 16 }}>
              {p.icon}
            </span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text)", marginBottom: 2 }}>
                {p.title}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-3)" }}>{p.body}</div>
            </div>
          </div>
        ))}
      </div>

      <hr className="rule" />

      <p className="eyebrow">Fakta yang perlu diketahui</p>
      <div className="grid grid-4">
        {STATS.map(([num, desc]) => (
          <div key={num} className="card stat">
            <div className="stat-value">{num}</div>
            <div className="stat-label">{desc}</div>
          </div>
        ))}
      </div>

      <hr className="rule" />

      <p className="eyebrow">Dampak pada mahasiswa</p>
      <div className="grid grid-3">
        {IMPACTS.map((impact) => (
          <div key={impact.title} className="card-soft">
            <div className="row" style={{ marginBottom: 10 }}>
              <span
                className="icon-tile"
                style={{ background: impact.bg, width: 30, height: 30, fontSize: 15 }}
              >
                {impact.icon}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>
                {impact.title}
              </span>
            </div>
            {impact.items.map((item) => (
              <div
                key={item}
                className="row"
                style={{ fontSize: 12, color: "var(--text-2)", padding: "3px 0", gap: 6 }}
              >
                <span
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.25)",
                    flexShrink: 0,
                  }}
                />
                {item}
              </div>
            ))}
          </div>
        ))}
      </div>

      <hr className="rule" />

      <p className="eyebrow">Solusi GradeOwl</p>
      <div className="grid grid-2">
        {SOLUTIONS.map((sol) => (
          <div
            key={sol}
            className="row"
            style={{
              background: "rgba(52,211,153,0.08)",
              border: "1px solid rgba(52,211,153,0.18)",
              borderRadius: 10,
              padding: "11px 14px",
            }}
          >
            <span
              style={{
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: "rgba(52,211,153,0.2)",
                color: "#6ee7b7",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                fontSize: 12,
              }}
              aria-hidden="true"
            >
              ✓
            </span>
            <span style={{ fontSize: 13, color: "var(--text-1)" }}>{sol}</span>
          </div>
        ))}
      </div>

      <hr className="rule" />

      <p className="eyebrow">Cara kerja sistem</p>
      <div className="flex-wrap">
        {STEPS.map((step, i) => (
          <span key={step} className="flex-wrap">
            <span className="chip">{step}</span>
            {i < STEPS.length - 1 && (
              <span style={{ color: "var(--text-3)" }} aria-hidden="true">
                →
              </span>
            )}
          </span>
        ))}
      </div>

      <hr className="rule" />

      <p className="eyebrow">Fitur utama</p>
      <div className="grid grid-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="card">
            <span className="icon-tile" style={{ background: f.bg, marginBottom: 10 }}>
              {f.icon}
            </span>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>
              {f.title}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-3)", lineHeight: 1.5 }}>{f.body}</div>
          </div>
        ))}
      </div>

      <hr className="rule" />

      <div
        style={{
          textAlign: "center",
          background: "rgba(33,150,243,0.12)",
          border: "1px solid rgba(33,150,243,0.25)",
          borderRadius: 16,
          padding: "36px 24px",
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text)", marginBottom: 8 }}>
          Siap cek performa akademikmu?
        </div>
        <p style={{ fontSize: 13, color: "var(--text-2)", marginBottom: 18 }}>
          Buka halaman <b style={{ color: "var(--text-1)" }}>Prediction</b> untuk mulai.
        </p>
        <Link href="/predict" className="btn" style={{ width: "auto", display: "inline-flex" }}>
          🔮 Mulai Prediksi
        </Link>
      </div>
    </>
  );
}
