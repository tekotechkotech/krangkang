# Krangkang — Architecture & Development Roadmap

Library wireframe UI berbasis arsitektur dua lapis (**Token-Efficient JSON/DSL** + **Framework-Agnostic Web Components Renderer**) yang dirancang khusus agar AI dapat memvisualisasikan purwarupa desain dengan cepat dan akurat sebelum tahap implementasi kode produksi.

---

## Tahap 1: Desain Spesifikasi Bahasa (The AI Protocol)
Fokus merancang skema paling hemat token yang mudah dipahami oleh LLM tanpa halusinasi.

- **Format Hybrid (JSON + Shorthand Props):** Menggunakan JSON sebagai struktur utama agar kompatibel 100% dengan *Structured Outputs* pada API LLM (OpenAI, Anthropic, Gemini).
- **12–15 Primitif Inti:**
  - **Layout:** `Page`, `Grid`, `Stack` (horizontal/vertical), `Sidebar`, `Modal`
  - **Navigasi:** `Navbar`, `Tabs`, `Breadcrumb`
  - **Konten & Data:** `Card`, `Table`, `List`, `ChartPlaceholder`, `MediaPlaceholder`
  - **Input & Aksi:** `Form`, `Input`, `Button`
- **Token-Saving Shorthands:** Mendukung properti seperti `"repeat": 3` atau `"rows": 5` untuk menghindari pengulangan objek panjang oleh AI.

### Contoh Struktur Skema Ideal
```json
{
  "view": "Dashboard",
  "layout": "Sidebar",
  "nodes": [
    { "type": "Grid", "cols": 3, "repeat": 3, "child": { "type": "Card", "metric": true } },
    { "type": "Table", "cols": ["Nama", "Status", "Aksi"], "rows": 5 }
  ]
}
```

---

## Tahap 2: Core Engine & Primitif (Web Components)

Dibangun menggunakan **Native Web Components** (atau Lit) agar berjalan *framework-agnostic* (Laravel/Blade, Next.js, Vue, maupun HTML statis).

- **Auto-Greeking & Smart Defaults:** Komponen tanpa properti isi otomatis merender *skeleton bars* untuk teks dan kotak silang (`X`) untuk media.
- **Dual-Mode CSS Themes:**
  - `theme="wireframe"`: Monokrom, *border* tegas, font monospace.
  - `theme="sketch"`: Gaya sketsa tangan (*hand-drawn*) berbasis SVG filter.
- **Interactive State Ringan:** Dukungan interaksi dasar otomatis seperti `Button` memicu `Modal` atau perpindahan `Tabs` via `targetId`.

---

## Tahap 3: AI Integration Layer (Prompt & Validator)

- **`llms.txt` / System Prompt Resmi:** Dokumentasi ringkas (< 1.000 token) berisi spesifikasi komponen dan contoh skema untuk disisipkan ke AI agent.
- **Zod Schema & JSON Schema:** Skema tervalidasi siap pakai untuk SDK AI.
- **Error-Resilient Parser:** Komponen tak dikenal dari halusinasi AI tidak menyebabkan *crash*, melainkan otomatis dirender sebagai kotak *placeholder* `[ComponentName]`.

---

## Tahap 4: Tooling & Ekosistem Pendukung

- **Live Playground:** Tampilan *split-screen* (JSON/Prompt di kiri, *preview* interaktif di kanan) dengan fitur **Export to HTML/Tailwind**.
- **MCP Server (Model Context Protocol):** Integrasi langsung untuk AI IDE/assistant agar bisa memanggil tool `render_wireframe(json)` secara lokal.

---

## Target Eksekusi MVP (2 Minggu)

- [ ] **Hari 1–2:** Finalisasi spesifikasi JSON untuk 10 komponen inti & uji akurasi prompt di LLM.
- [ ] **Hari 3–6:** Implementasi `<krangkang-renderer>` menggunakan Web Components + CSS Variables.
- [ ] **Hari 7–10:** Penambahan generator *auto-mock data* dan *fallback parser*.
- [ ] **Hari 11–14:** Rilis paket NPM + CDN dan bangun halaman demo *playground* statis.
