# Krangkang

Library wireframe UI berbasis arsitektur dua lapis (**Token-Efficient JSON/DSL** + **Framework-Agnostic Web Components Renderer**) yang dirancang agar AI dapat memvisualisasikan purwarupa desain dengan cepat, hemat token, dan akurat sebelum tahap implementasi kode produksi.

## Struktur Workspace

- `packages/core` (`@krangkang/core`): Zero-dependency `<krangkang-renderer>` Web Component, shorthand parser (`repeat`, `rows`), auto-greeking engine, dual themes (`wireframe` & `sketch`), dan exporter HTML/Tailwind (`@krangkang/core/exporter`).
- `packages/schema` (`@krangkang/schema`): Unified Zod schema, JSON Schema generator untuk *Structured Outputs* (OpenAI, Anthropic, Gemini), serta `llms.txt` (< 1.000 token).
- `apps/playground` (`@krangkang/playground`): Live Playground *split-screen* dengan preview interaktif, switcher tema, dan Copy/Download Export HTML + Tailwind.

## Quick Start

### 1. HTML Statis / Laravel Blade (via `<script>` / CDN)
```html
<script type="module" src="https://unpkg.com/@krangkang/core/dist/krangkang.es.js"></script>

<krangkang-renderer theme="sketch">
  <script type="application/json">
    {
      "view": "Dashboard",
      "layout": "Sidebar",
      "nodes": [
        { "type": "Grid", "cols": 3, "repeat": 3, "child": { "type": "Card", "metric": true } },
        { "type": "Table", "cols": ["Nama", "Status", "Aksi"], "rows": 5 }
      ]
    }
  </script>
</krangkang-renderer>
```

### 2. JavaScript / Next.js / Vue
```ts
import '@krangkang/core';
import { exportToHtmlTailwind } from '@krangkang/core/exporter';

const el = document.querySelector('krangkang-renderer');
el.spec = {
  view: 'Users',
  layout: 'Page',
  nodes: [{ type: 'Table', cols: ['Name', 'Role'], rows: 4 }],
};

const html = exportToHtmlTailwind(el.spec, { standalone: true });
```

### 3. Validasi AI Structured Outputs (`@krangkang/schema`)
```ts
import { krangkangDocumentSchema, getKrangkangJsonSchema } from '@krangkang/schema';
```

## Pengembangan Lokal

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
pnpm dev
```

Lihat dokumentasi lengkap API, referensi 16 primitif, dan contoh integrasi pada [docs/USAGE.md](./docs/USAGE.md), serta rencana arsitektur pada [ROADMAP.md](./ROADMAP.md).
