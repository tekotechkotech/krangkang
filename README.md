# Krangkang

Library wireframe UI berbasis arsitektur dua lapis (**Token-Efficient JSON/DSL** + **Framework-Agnostic Web Components Renderer**) yang dirancang agar AI dapat memvisualisasikan purwarupa desain dengan cepat, hemat token, dan akurat sebelum tahap implementasi kode produksi.

## Arsitektur Singkat

1. **The AI Protocol (JSON + Shorthand Props):** Skema JSON ringkas dengan 12–15 primitif inti (`Page`, `Grid`, `Stack`, `Sidebar`, `Modal`, `Navbar`, `Tabs`, `Breadcrumb`, `Card`, `Table`, `List`, `ChartPlaceholder`, `MediaPlaceholder`, `Form`, `Input`, `Button`) serta properti shorthand seperti `"repeat"` dan `"rows"`.
2. **Core Engine (Web Components):** Renderer berbasis `<krangkang-renderer>` yang *framework-agnostic* (Laravel/Blade, Next.js, Vue, HTML statis) dengan *auto-greeking*, tema ganda (`wireframe` & `sketch`), dan interaksi state ringan (`targetId`).
3. **AI Integration Layer:** `llms.txt` (< 1.000 token), validasi Zod/JSON Schema, serta *error-resilient parser* untuk komponen tak dikenal.
4. **Tooling & Ekosistem:** Live Playground (*split-screen* + *Export to HTML/Tailwind*) dan MCP Server (`render_wireframe(json)`).

## Roadmap

Lihat rencana arsitektur lengkap dan target eksekusi MVP 2 minggu pada [ROADMAP.md](./ROADMAP.md).
