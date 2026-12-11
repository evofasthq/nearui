<p align="center">
  <img src="apps/docs/public/icon.svg" width="72" alt="nearui logo" />
</p>

<h1 align="center">nearui</h1>

<p align="center">
  Library komponen UI multi-framework berbasis design token bersama. Implementasi referensi saat ini memakai <strong>Solid 2.0</strong> dan <strong>Tailwind CSS v4</strong>.
</p>

  <a href="#memulai">Memulai</a> ·
  <a href="#komponen">Komponen</a> ·
  <a href="#design-system">Design system</a> ·
  <a href="#roadmap-monorepo">Roadmap</a> ·
  <a href="#struktur-proyek">Struktur proyek</a> ·
  <a href="#pengembangan">Pengembangan</a>
</p>

---

## Ringkasan

**nearui** ditujukan sebagai library komponen UI untuk berbagai framework, mencakup primitif umum dan komponen khusus chat/AI. Saat ini implementasi yang tersedia adalah Solid 2; React, Vue, Svelte, dan dukungan Astro ada dalam roadmap, belum merupakan package atau integrasi yang tersedia.

Token CSS didefinisikan di [`packages/tokens/tokens.css`](packages/tokens/tokens.css) dan dipetakan ke Tailwind v4 melalui [`packages/tokens/tailwind-theme.css`](packages/tokens/tailwind-theme.css).

> **Status:** `@nearui/tokens`, `@nearui/core`, dan `@nearui/solid` tersedia di npm dengan dist-tag `alpha`. Solid 2 adalah implementasi framework yang tersedia saat ini.

## Fitur utama

- Primitif Solid diekspor dari [`packages/solid/src/ui/index.ts`](packages/solid/src/ui/index.ts).
- **Komponen chat/AI** — `ChatComposer`, `Conversation`/`Message`, `CodeBlock`, `ToolCall`, `Reasoning`/`ChainOfThought`, `Snippet`, `Terminal`, `ContextMeter`, `QuestionPanel`.
- **Design token CSS-first** — sumber di `packages/tokens/tokens.css`, dipetakan ke Tailwind via `@theme`. Tema gelap menggunakan `.dark` atau `[data-theme="dark"]`.
- **Dokumentasi interaktif** — setiap komponen punya halaman preview + contoh kode, lengkap dengan command palette (`Ctrl/⌘ + K`), pencarian, dan toggle terang/gelap.
- **Solid 2.0 native** — props dibaca tanpa destructuring, `createEffect(compute, apply)`, store via draft setter. Detail aturan: [`AGENTS.md`](AGENTS.md) dan `node_modules/solid-js/CHEATSHEET.md`.

Dokumentasi teks untuk AI: [`llms.txt`](apps/docs/public/llms.txt), [panduan instalasi](apps/docs/public/ai/guide.md), dan [indeks API](apps/docs/public/ai/api.md). File yang sama tersedia dari root situs docs tanpa JavaScript.

## Tech stack

| Teknologi | Versi | Peran |
| --- | --- | --- |
| [SolidJS](https://docs.solidjs.com) + `@solidjs/web` | `^2.0.5` | Framework UI |
| [Vite](https://vite.dev) + `@solidjs/vite-plugin` | `^8.4.2` / `^3.0.1` | Dev server & build |
| [Tailwind CSS](https://tailwindcss.com) v4 (`@tailwindcss/vite`) | `^4.3.5` | Styling, CSS-first config |
| TypeScript | `^5.9.3` | Type checking (`npm run check`) |
| Lucide (`@lucide/solid`) | `1.89.0` | Ikon |
| Fontsource Geist + Geist Mono | `^5.3.1` | Font variable bawaan demo |
| Shiki | `^4.6.1` | Highlight kode di halaman dokumentasi |

## Memulai

Prasyarat: Node `^20.19.0 || >=22.12.0` (syarat Vite 8) dan npm.

```bash
npm install
npm run dev       # dev server (Vite) — dokumentasi + showcase
npm run build     # production build ke dist/
npm run preview   # pratinjau hasil build
npm run check     # type-check: tsc --noEmit
```

Perintah dev, check, dan build dari root membangun `@nearui/core` dan `@nearui/tokens` terlebih dahulu. Untuk membangun keduanya secara terpisah, jalankan `npm run build:shared`; `npm pack` masing-masing paket juga menjalankan build melalui `prepack`.

Setelah `npm run dev`, dokumentasi berjalan di URL lokal Vite (default `http://localhost:5173`). Navigasi memakai path `/docs`; server deployment harus mengarahkan permintaan path tersebut ke `index.html` agar tautan langsung dan refresh berfungsi.

| Rute | Isi |
| --- | --- |
| `/docs/` | Overview design system |
| `/docs/design/colors`, `/docs/design/typography`, `/docs/design/radius`, `/docs/design/shadows`, `/docs/design/spacing`, `/docs/design/motion`, `/docs/design/focus`, `/docs/design/layers` | Halaman token per kategori |
| `/docs/components/<id>` | Preview primitif, misalnya `/docs/components/button` |
| `/docs/composer`, `/docs/conversation`, `/docs/message`, `/docs/code-block`, `/docs/tool-call`, `/docs/reasoning`, `/docs/snippet`, `/docs/terminal`, `/docs/context-meter`, `/docs/question-panel` | Demo komponen chat/AI |

Tekan `Ctrl/⌘ + K` di mana saja untuk command palette pindah halaman.

## Penggunaan

Gunakan Solid 2 dan Tailwind CSS v4. Setelah paket dipublikasikan, instal `@nearui/solid`, `@solidjs/web`, `solid-js`, `tailwindcss`, dan integrasi Tailwind untuk bundler aplikasi. `@nearui/core` dan `@nearui/tokens` dapat diinstal langsung bila API-nya dipakai aplikasi.

Di stylesheet aplikasi, impor Tailwind lalu entry CSS publik nearui:

```css
@import "tailwindcss";
@import "@nearui/solid/styles.css";
@import "./theme.css"; /* opsional: override milik aplikasi */
```

Entry nearui memuat token, mapping Tailwind, dan sumber class komponen. CSS per komponen dimuat oleh komponen. Aplikasi tetap menyediakan font untuk `--aui-font` dan `--aui-font-mono`.

Untuk membuat salinan template tema di direktori proyek, jalankan `npx nearui init`, lalu impor `./nearui-theme.css` setelah stylesheet nearui. Gunakan `npx nearui init --output src/nearui-theme.css` untuk memilih lokasi lain; direktori tujuannya harus sudah ada. Perintah tidak menimpa file yang sudah ada.

Untuk memulai tanpa menimpa preset visual, gunakan `npx nearui init --minimal`; tambahkan hanya token yang ingin diubah. Opsi `--minimal` dan `--output` tersedia mulai `@nearui/solid@0.0.0-alpha.4` dan dapat digabung.

Template minimal tidak menetapkan font. Atur `--aui-font` dan `--aui-font-mono` sesuai font yang disediakan aplikasi. Periksa versi terpasang dengan `npm ls @nearui/solid`; perintah `npx nearui --version` tersedia di source saat ini dan belum ada di `0.0.0-alpha.4`.

Contoh `theme.css` milik aplikasi, diimpor setelah nearui:

```css
:root {
  --aui-font: system-ui, sans-serif;
  --aui-font-mono: ui-monospace, monospace;
  --aui-primary: #155e75;
  --aui-on-primary: #ffffff;
}

.dark, [data-theme="dark"] {
  --aui-primary: #a5f3fc;
  --aui-on-primary: #083344;
}
```

Aktifkan tema gelap dengan `.dark` atau `data-theme="dark"`. Untuk titik awal lengkap, salin `@nearui/tokens/template.css` ke proyek dan impor setelah entry nearui; nilai yang tidak di-override mengikuti default package. Perubahan CSS internal komponen masih dapat mengubah tampilan meskipun semua token disalin.

### Contoh komponen

```tsx
import { Button, TextField } from "@nearui/solid";

<Button variant="primary" size="md" loading={saving()}>
  Simpan
</Button>

<TextField
  label="Nama"
  hint="Boleh huruf dan spasi."
  error={error() /* opsional: string | undefined */}
  required
/>
```

- `Button`: `variant` (`primary | secondary | ghost | danger`), `size` (`sm | md | lg`), `loading` — saat loading, tombol nonaktif dan `aria-busy`.
- `TextField`: `label` wajib; `hint`/`error` opsional (error mengeset `aria-invalid` + `aria-describedby`).

Kemampuan meneruskan atribut native dan mengubah bagian internal berbeda menurut komponen; periksa props komponen yang digunakan.

## Komponen

### Primitif UI — `packages/solid/src/ui/`

| Kelompok | Komponen |
| --- | --- |
| Actions | `Button`, `ButtonGroup`, `IconButton`, `Toggle`, `ToggleGroup`, `SegmentedControl`, `Link` |
| Forms | `TextField`, `TextArea`, `InputGroup`, `InputOtp`, `NumberInput`, `Select`, `Combobox`, `Checkbox`, `Radio`, `Switch`, `Slider`, `ColorPicker`, `Calendar`, `DatePicker`, `Label`, `Field`, `FormField` |
| Feedback | `Alert`, `Toast`, `Badge`, `Tag`, `Progress`, `Spinner`, `Skeleton`, `Rating`, `EmptyState` |
| Disclosure & content | `Accordion`, `Collapsible`, `Tabs`, `Card`, `Item`, `Table`, `DataTable`, `Chart`, `AspectRatio`, `Resizable`, `Carousel`, `Separator`, `Kbd`, `Avatar`, `Typography` |
| Navigation | `Breadcrumb`, `Pagination`, `Sidebar`, `Menubar`, `NavigationMenu` |
| Overlays | `Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `DropdownMenu`, `ContextMenu`, `Popover`, `Tooltip`, `HoverCard`, `Command`, `Direction`, `ScrollArea` |
| Chat | `Message`, `Bubble`, `MessageScroller`, `Attachment`, `Marker`, `Trace`, `Questionnaire` |

### Komponen chat/AI — `packages/solid/src/`

Di luar `ui/`, tiap komponen punya folder sendiri:

`chat-composer/` (`ChatComposer`, `Menu`) · `conversation/` (`Conversation`, `Message`) · `code-block/` · `tool-call/` · `reasoning/` (`Reasoning`, `ChainOfThought`) · `snippet/` · `terminal/` · `context-meter/` · `question-panel/` · `copy-button/` · `app-shell/` (`BrandMark`)

## Design system

Nilai token berada di [`packages/tokens/tokens.css`](packages/tokens/tokens.css), dengan mapping Tailwind di [`packages/tokens/tailwind-theme.css`](packages/tokens/tailwind-theme.css).

| Namespace token | Contoh utility | Halaman dokumentasi |
| --- | --- | --- |
| Warna teks, permukaan, border, aksi, status, palette data | `text-ink`, `bg-surface`, `border-border`, `bg-primary text-on-primary`, `text-danger-soft` | `/docs/design/colors` |
| Tipografi | `text-xs` … `text-3xl`, `font-sans`, `font-mono` | `/docs/design/typography` |
| Radius | `rounded-sm`, `rounded-md`, `rounded-lg` | `/docs/design/radius` |
| Bayangan | `shadow-card`, `shadow-popover` | `/docs/design/shadows` |
| Spacing, motion (`--aui-ease`, `--aui-spring`), fokus (`--aui-focus`), lapisan (z-index) | — | `/docs/design/spacing`, `/docs/design/motion`, `/docs/design/focus`, `/docs/design/layers` |

Gunakan `var(--aui-*)` untuk membaca token. Metadata dan schema ada di [`packages/tokens/`](packages/tokens/).

### Template token (RFC-0001 §5)

Nilai token dapat disalin dan diubah tanpa menyentuh kode komponen:

- `tokens.css` pada `@nearui/tokens` memuat nilai default nearui (light di `:root`, dark di `.dark`).
- `template.css` adalah salinan yang bisa di-copy user; nilai di dalamnya menimpa token yang sama lewat cascade, jadi tema kustom tidak membutuhkan fork library.
- `theme.schema.json` (hasil generate dari `tokens.css`, jangan diedit manual) mendeskripsikan tiap token untuk dibaca playground dan CLI kelak.

### Playground (RFC-0001 §6)

`apps/playground/` adalah editor token live gaya tweakcn (Fase 0b selesai): panel kontrol per token dari `theme.schema.json`, pratinjau langsung komponen Solid, toggle light/dark, preset bawaan, dan ekspor hasilnya sebagai `template.css` yang bisa di-copy. State disimpan di URL agar bisa dibagikan tanpa backend. Akun dan penyimpanan cloud di luar scope.

## Struktur proyek

```
apps/docs/src/
  design/        data design system untuk situs
  styles/        CSS aplikasi docs
  components/    preview, komponen docs, dan showcase
  pages/         halaman dokumentasi dan preview komponen
  App.tsx        shell dokumentasi: routing hash, sidebar, command palette, toggle tema
  navigation.ts  peta rute dokumentasi
  index.tsx      entry: font, stylesheet, render
packages/tokens/  @nearui/tokens: tokens.css, dark.css, tailwind-theme.css, template.css, theme.schema.json
packages/core/    @nearui/core: logic TS murni + types
packages/solid/   @nearui/solid: komponen, style entry, CLI tema
apps/playground/ editor token (schema) + preview, ekspor template.css
apps/docs/        situs dokumentasi dan file teks untuk agen di public/
```

## Roadmap monorepo

Rencana lengkap, batas package, dan gate tiap fase ada di [`docs/rfc/RFC-0001-monorepo-fase-0.md`](docs/rfc/RFC-0001-monorepo-fase-0.md). Ringkasannya:

| Fase | Isi |
| --- | --- |
| **0a** | Ekstrak `@nearui/tokens` (termasuk `tailwind-theme.css`, `theme.schema.json`, `template.css`) dan `@nearui/core` (logic TS murni tanpa framework); spec komponen di `docs/specs/` |
| **0b** | Pindah situs ke `apps/docs/`; bangun playground token di `apps/playground/` (editor schema, preview Solid, ekspor template) |
| **1** | `@nearui/solid` publishable (build library terpisah dari situs docs, teruji via tarball), publish alpha `@nearui/tokens`, `@nearui/core`, `@nearui/solid` ke npm (scope `@nearui`) |
| **2** | `@nearui/react` untuk subset komponen chat/AI (ChatComposer, Conversation, CodeBlock, ToolCall, Reasoning, Terminal, ContextMeter, QuestionPanel) + primitif inti (Button, TextField, Dialog, Select, Tabs, Tooltip) di atas headless library per framework |
| **3** | `@nearui/vue` lalu `@nearui/svelte` mengikuti permintaan adopsi; bukan porting untuk 72 primitif ke semua framework |
| **Astro** | Dukungan atau integrasi direncanakan; pendekatan dan urutannya belum ditetapkan. |

Package framework hanya berisi presentasi dan wiring ke `@nearui/tokens` + `@nearui/core`. Perubahan nama atau nilai token adalah breaking change bagi pengguna `template.css`.

## Pengembangan

Aturan Solid 2.0 yang berlaku di repo ini (ringkasan [`AGENTS.md`](AGENTS.md) — baca sebelum edit pertama):

- Props **dibaca, tidak di-destructure** (`props.name` di JSX/memo/effect); tidak ada re-render.
- `createEffect(compute, apply)` selalu dua fungsi; store ditulis lewat draft (`setStore(s => { s.x = 1 })`); nilai reaktif dibaca di JSX/memo/effect, bukan di body komponen.
- Nama 1.x yang hilang sudah dipetakan di `AGENTS.md` (mis. `Suspense` → `Loading`, `createResource` → async memo di bawah `<Loading>`, `classList` → `class={{ … }}`).

```bash
npm run dev     # pengembangan
npm run check   # verifikasi tipe (tsc --noEmit)
npm run build   # build produksi
```

Token baru ditambahkan di `packages/tokens/tokens.css`, dipetakan bila perlu di `packages/tokens/tailwind-theme.css`, lalu schema digenerasi dengan `npm run gen:schema`. Implementasi Solid berada di `packages/solid/src/`; dokumentasi dan preview berada di `apps/docs/src/`.

### Deploy Cloudflare Pages

Workflow `.github/workflows/cloudflare-pages.yml` membangun kedua situs dan menerbitkannya ke dua project Cloudflare Pages melalui Direct Upload pada push ke `main` atau `workflow_dispatch`. Buat dua project Pages dengan metode Direct Upload dan production branch `main`; project Git-integrated tidak dapat diubah ke Direct Upload.

Di GitHub **Settings → Secrets and variables → Actions**, tambahkan:

- Secrets `CLOUDFLARE_API_TOKEN` (izin account **Cloudflare Pages: Edit**) dan `CLOUDFLARE_ACCOUNT_ID`.
- Variables `CLOUDFLARE_PAGES_DOCS_PROJECT` dan `CLOUDFLARE_PAGES_PLAYGROUND_PROJECT`, masing-masing nama project Pages yang berbeda.

Workflow mengunggah `apps/docs/dist` dan `apps/playground/dist`. Jika deployment kedua gagal, deployment pertama tidak di-rollback; jalankan ulang workflow setelah memperbaiki penyebabnya. Pull request tidak menggunakan secret deployment dan tetap diperiksa oleh workflow CI.

### Versi dan kompatibilitas

Lockfile atau versi tepat mengendalikan kapan update dipasang. Perubahan nama atau nilai token merupakan breaking change untuk pengguna template; setelah versi stabil, perubahan tersebut memerlukan major version baru. Selama versi `0.x`/alpha, periksa changelog sebelum memperbarui karena kompatibilitas belum dijamin. Perubahan styling komponen juga harus dicatat karena dapat memengaruhi hasil render meskipun API TypeScript tetap sama.

## Lisensi

Belum ada berkas `LICENSE` di repo ini; periksa lisensi sebelum menggunakan atau mendistribusikan package.
