# Dokumentasi Pemakaian Krangkang (v0.1)

Panduan lengkap penggunaan **Krangkang** di HTML statis / Laravel Blade, Next.js / Vue, integrasi LLM (`@krangkang/schema`), Export HTML + Tailwind (`@krangkang/core/exporter`), dan Live Playground lokal.

---

## 1. HTML Statis / Laravel Blade

Sematkan `<krangkang-renderer>` beserta `<script type="application/json">` di dalamnya, lalu muat bundle ESM dari `@krangkang/core`:

```html
<script type="module" src="https://unpkg.com/@krangkang/core/dist/krangkang.es.js"></script>
<!-- Atau bundle UMD klasik (global window.Krangkang): -->
<!-- <script src="https://unpkg.com/@krangkang/core/dist/krangkang.umd.cjs"></script> -->

<krangkang-renderer theme="wireframe">
  <script type="application/json">
    {
      "view": "Dashboard",
      "layout": "Sidebar",
      "nodes": [
        { "type": "Breadcrumb", "items": ["Home", "Dashboard"] },
        { "type": "Grid", "cols": 3, "repeat": 3, "child": { "type": "Card", "metric": true } },
        { "type": "Table", "cols": ["Nama", "Status", "Aksi"], "rows": 5 }
      ]
    }
  </script>
</krangkang-renderer>
```

> **Catatan HTML Parser:** Jika string teks di dalam `<script type="application/json">` mengandung `</script>`, escape sebagai `\u003c/script>` agar parser HTML browser tidak menutup tag script lebih awal.

---

## 2. JavaScript / TypeScript / Next.js / Vue

Import `@krangkang/core` sekali untuk mendaftarkan custom element `<krangkang-renderer>` secara otomatis, lalu oper spesifikasi ke properti `.spec`:

```ts
import '@krangkang/core';
import type { KrangkangRendererElement } from '@krangkang/core';

const renderer = document.querySelector('krangkang-renderer') as KrangkangRendererElement;

renderer.theme = 'sketch'; // 'wireframe' | 'sketch'
renderer.spec = {
  view: 'User Management',
  layout: 'Page',
  nodes: [
    {
      type: 'Navbar',
      brand: 'Admin',
      items: ['Users', 'Roles'],
      actions: [
        { type: 'Button', label: '+ Tambah', variant: 'primary', targetId: 'modal-user' }
      ]
    },
    { type: 'Table', cols: ['Nama', 'Email', 'Role'], rows: 4 },
    {
      type: 'Modal',
      id: 'modal-user',
      open: false,
      title: 'Tambah User',
      children: [
        {
          type: 'Form',
          children: [
            { type: 'Input', label: 'Nama Lengkap', placeholder: 'Masukkan nama' },
            { type: 'Input', label: 'Role', inputType: 'select', options: ['Admin', 'Editor'] },
            { type: 'Button', label: 'Simpan', variant: 'primary', targetId: 'modal-user' }
          ]
        }
      ]
    }
  ]
};
```

### API `<krangkang-renderer>`

| API | Tipe / Nilai | Keterangan |
| :--- | :--- | :--- |
| `theme` (attr/prop) | `"wireframe"` \| `"sketch"` | Default `"wireframe"`. Mode `"sketch"` menerapkan filter SVG hanya pada border/outline agar teks tetap tajam. |
| `spec` (attr/prop) | `string \| KrangkangDocument \| KrangkangNode \| KrangkangNode[]` | Atribut `spec` menerima JSON string; properti `.spec` menerima objek JS maupun string. |
| `interactive` (attr/prop) | `boolean` / `"false"` | Default aktif (`true`). Mengaktifkan klik `Button[targetId]`, `Modal`, dan `Tabs`. |
| `warnings` (getter) | `ParseWarning[]` | Daftar peringatan non-fatal (`UNKNOWN_COMPONENT`, `INVALID_JSON`, `INVALID_NODE`, `CLAMPED_REPEAT`). |
| `normalizedDocument` (getter) | `NormalizedDocument` | AST hasil normalisasi & ekspansi shorthand. |
| Event `kk-render` | `CustomEvent<{ document, warnings }>` | Terpanggil setiap selesai render ulang. |
| Event `kk-action` | `CustomEvent<{ targetId }>` | Terpanggil saat `Button` dengan `targetId` diklik. |

---

## 3. Referensi Skema & 16 Primitif

### Struktur Root & Auto-Shell

```json
{
  "view": "Nama Halaman",
  "title": "Judul Opsional",
  "layout": "Page | Sidebar | Navbar | Blank",
  "nodes": []
}
```

- `layout: "Sidebar"`: otomatis membungkus `nodes` ke dalam shell `Sidebar` + area utama (kecuali sudah ada `Sidebar` di `nodes`). Node `Modal` tetap dipertahankan di top-level agar overlay tampil penuh.
- `layout: "Navbar"`: otomatis menambahkan `Navbar` di atas `nodes` di dalam `Page`.
- `layout: "Page"` *(default)*: membungkus `nodes` ke dalam `Page`.
- `layout: "Blank"`: merender `nodes` apa adanya tanpa wrapper shell.

### Daftar 16 Primitif & Properti Inti

1. **Layout**
   - `Page`: `title`, `children`
   - `Grid`: `cols` (angka, default `3`), `gap` (`"sm" | "md" | "lg" | number`), `repeat`, `child`, `children`
   - `Stack`: `direction` (`"horizontal" | "vertical"`), `gap`, `repeat`, `child`, `children`
   - `Sidebar`: `title` / `brand`, `items` (`string[]` atau `{ label, active, badge }[]`), `children`
   - `Modal`: `id`, `open` (`boolean`), `title`, `children`
2. **Navigasi**
   - `Navbar`: `brand` / `title`, `items`, `actions` / `children`
   - `Tabs`: `id`, `active` (index angka), `items`, `children` (tiap child berpasangan dengan urutan tab)
   - `Breadcrumb`: `items`
3. **Konten & Data**
   - `Card`: `title`, `text`, `children`, atau mode metrik (`metric: true`, `value`, `delta`)
   - `Table`: `cols` (`string[]` atau `number`), `rows` (`number` untuk *auto-greeking* atau `string[][]`), `data`
   - `List`: `title`, `items` (`string[]` / `{ label, badge, value }[]`), `rows` (`number` jika `items` kosong)
   - `ChartPlaceholder`: `title`, `variant` (`"bar" | "line" | "pie"`), `height`
   - `MediaPlaceholder`: `label` / `title`, `aspect` (mis. `"16/9"`), `height`
4. **Input & Aksi**
   - `Form`: `title`, `children`
   - `Input`: `label`, `inputType` (`"text" | "email" | "password" | "select" | "textarea" | "checkbox"`), `placeholder`, `options`
   - `Button`: `label` / `text`, `variant` (`"primary" | "secondary" | "ghost"`), `targetId`

### Shorthand, Interaktivitas & Ketahanan Error
- **`repeat` + `child`**: menggandakan komponen hingga maksimal 24 kali secara aman.
- **`rows: N`**: membuat `N` baris *skeleton* otomatis di `Table`/`List` (maksimal 30 baris).
- **Interaksi `targetId`**:
  - `targetId: "modal-id"` pada `Button` membuka/menutup `Modal` dengan `id` tersebut.
  - `targetId: "tabs-id:1"` pada `Button` berpindah ke tab index `1` pada komponen `Tabs` dengan `id: "tabs-id"`.
- **Fallback Halusinasi AI**: komponen dengan `type` tak dikenal tidak membuat aplikasi crash, melainkan otomatis dirender sebagai kotak bertanda `[NamaKomponen]`.

---

## 4. Export ke HTML + Tailwind CSS

```ts
import { exportToHtmlTailwind } from '@krangkang/core/exporter';

// Potongan markup HTML + Tailwind saja
const snippet = exportToHtmlTailwind(spec);

// Dokumen HTML5 lengkap siap buka di browser (include Tailwind CDN)
const fullHtml = exportToHtmlTailwind(spec, { standalone: true, indent: 2 });
```

---

## 5. Integrasi ke AI / LLM (`@krangkang/schema`)

1. **System Prompt (`llms.txt`)**: sisipkan isi `packages/schema/llms.txt` (`@krangkang/schema/llms.txt`) ke system prompt LLM agar model menghasilkan JSON Krangkang yang ringkas dan akurat.
2. **Structured Outputs & Validasi**:

```ts
import {
  krangkangDocumentSchema,
  krangkangDocumentLenientSchema,
  getKrangkangJsonSchema,
} from '@krangkang/schema';

// JSON Schema untuk OpenAI / Gemini / Anthropic Structured Outputs
const jsonSchema = getKrangkangJsonSchema({ strict: true });

// Validasi ketat (hanya 16 primitif resmi)
const validDoc = krangkangDocumentSchema.parse(aiOutput);

// Atau validasi longgar (izinkan type asing untuk dirender sebagai [ComponentName])
const lenientDoc = krangkangDocumentLenientSchema.parse(aiOutput);
```

---

## 6. Menjalankan Playground & Test Lokal

```bash
# Jalankan Live Playground split-screen (editor JSON, switcher tema, export HTML/Tailwind, & llms.txt)
pnpm dev

# Jalankan seluruh unit test, typecheck, dan build produksi
pnpm test
pnpm typecheck
pnpm build
```
