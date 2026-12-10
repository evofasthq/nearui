# RFC-0001: Refactor monorepo Fase 0 untuk nearui multi-framework

- **Status:** Draft (Fase 0a+0b+1 dieksekusi 2026-12-10; publish npm menunggu kredensial pemilik)
- **Tanggal:** 2026-12-10
- **Scope Fase 0:** ekstrak `tokens` + `core`, rumuskan spec komponen, pisahkan build library dari situs docs. Belum menulis framework baru, belum publish.
- **Keputusan yang diminta:** setuju struktur package + batas dependensi di §3–§4, model template token di §5, dan scope playground di §6.

## 1. Ringkasan

Repo hari ini adalah satu `package.json` (private) dengan Vite yang membangun situs dokumentasi/showcase. Komponen dipakai dengan impor dari source (`src/components/...`). Agar nearui bisa dipublish sebagai paket npm per framework, tiga fondasi harus dipisah dulu:

1. **`@nearui/tokens`**: kontrak visual `--aui-*` sebagai paket tersendiri, termasuk template token gaya shadcn agar konsumen bisa copy/override nilai tanpa fork library.
2. **`@nearui/core`**: logic framework-agnostic (parser ANSI, format token, accounting context, draft jawaban questionnaire, clipboard helper, types) yang hari ini tersebar di dalam folder komponen.
3. **Spec komponen**: props, state, keyboard, dan a11y per komponen tertulis sebagai dokumen. Implementasi Solid menjadi referensi visual, bukan sumber kebenaran.

Di atas fondasi itu, fase berikutnya menambahkan package framework idiomatis (Solid referensi, lalu React, Vue, Svelte) dan playground gaya tweakcn untuk mengutak-atik token secara live lalu mengekspor hasilnya sebagai template token.

## 2. Konteks dan bukti

| Fakta hari ini | Bukti |
| --- | --- |
| Satu paket private, build = situs docs, bukan library | `package.json` (`"private": true`, script `build: vite build`), `vite.config.ts` hanya `solid()` + `tailwindcss()` |
| Token sudah CSS-first dan terpusat | `src/design/tokens.css` mendeklarasikan `--aui-*` light/dark; `src/styles/app.css` memetakannya ke `@theme` Tailwind v4 |
| Kontrak font tanpa fallback | Komentar di `tokens.css`: host app wajib menyediakan `--aui-font` dan `--aui-font-mono` |
| Sebagian logic sudah murni TS, tanpa Solid | `terminal/ansi.ts`, `context-meter/format.ts`, `context-meter/context-usage.ts`, `copy-button/clipboard.ts`, `question-panel/questions.ts` tidak mengimpor `solid-js` |
| Sebagian logic masih terikat Solid | `reasoning/utils.ts` memakai `createSignal` (`createDisclosure`); context Terminal/Snippet memakai `createContext` Solid |
| CSS per komponen hidup di samping utility Tailwind | File `*.css` per folder komponen (badge, checkbox, tooltip, slider, switch, chat, terminal, dst.) |
| Telemetri visual terpusat di data docs | `src/design/tokens.ts` mencerminkan nilai `tokens.css` untuk halaman Colors/Typography/Radius/Shadows/Spacing/Motion/Focus/Layers |

## 3. Target struktur monorepo

Menggunakan npm workspaces (tanpa menambah tooling orchestrator di Fase 0). Turbo/Nx hanya dipertimbangkan bila build multi-framework benar-benar lambat.

```
package.json            root private, workspaces: packages/*, apps/*
packages/
  tokens/               @nearui/tokens
    tokens.css          nilai --aui-* light (:root), sumber kebenaran
    dark.css            override .dark / [data-theme="dark"]
    tailwind-theme.css  blok @theme pemetaan token -> utility Tailwind v4
    template.css        salinan yang bisa di-copy user (lihat §5)
    theme.schema.json   daftar token + tipe nilai, untuk playground/CLI
    index.ts            data token ter-type (pengganti tokens.ts docs)
  core/                 @nearui/core
    ansi.ts  format.ts  context-usage.ts  clipboard.ts  questions.ts
    types.ts            tipe publik komponen chat/AI
    index.ts
  solid/                @nearui/solid  (Fase 1: publishable)
    button/ text-field/ dialog/ ... chat-composer/ conversation/ ...
    index.ts            barrel, meniru ui/index.ts hari ini
apps/
  docs/                 situs dokumentasi/showcase saat ini (src/ pindah ke sini)
  playground/           editor token live gaya tweakcn (lihat §6)
docs/
  rfc/                  RFC-0001 ini dan penerusnya
  specs/                spec per komponen (lihat §4.3)
```

Pemindahan `src/` ke `apps/docs/` adalah langkah mekanis di Fase 0 akhir, setelah `tokens`/`core` berdiri, agar diff review tetap terbaca.

## 4. Batas package (kontrak Fase 0)

Aturan dependensi satu arah. Pelanggaran aturan ini menggagalkan Fase 0:

```mermaid
flowchart LR
  tokens["@nearui/tokens<br/>CSS + data token"] --> solid["@nearui/solid"]
  core["@nearui/core<br/>TS murni, nol dependensi framework"] --> solid
  tokens --> react["@nearui/react (Fase 2)"]
  core --> react
  core --> vue["@nearui/vue (Fase 3)"]
  core --> svelte["@nearui/svelte (Fase 3)"]
```

### 4.1 `@nearui/tokens`

- Isi: `tokens.css`, `dark.css`, `tailwind-theme.css`, `template.css`, `theme.schema.json`, `index.ts`.
- Nol dependensi runtime. Konsumen mengimpor CSS-nya sekali:
  `@import "@nearui/tokens/tokens.css";` lalu `@import "@nearui/tokens/tailwind-theme.css";` bila memakai Tailwind v4.
- Nilai dideklarasikan sekali. `tailwind-theme.css` hari ini ada di `src/styles/app.css`; di Fase 0 blok `@theme`-nya dipindah ke sini, `app.css` docs tinggal mengimpor.
- Override oleh konsumen selalu lewat token (`--aui-primary: ...` di stylesheet mereka), tidak pernah lewat patch ke file komponen.

### 4.2 `@nearui/core`

- Kandidat pindah (sudah terverifikasi tidak mengimpor Solid): `ansi.ts`, `context-meter/format.ts`, `context-meter/context-usage.ts` (+ types-nya), `copy-button/clipboard.ts`, `question-panel/questions.ts` (+ types-nya).
- `reasoning/utils.ts` **tidak** masuk core apa adanya karena memakai `createSignal`. Bila `createDisclosure` mau dibagi, logikanya dipecah: state machine murni masuk core, wiring reaktivitas tinggal di tiap framework.
- Aturan keras: core tidak mengimpor `solid-js`, `react`, `vue`, atau `svelte`; tidak menyentuh DOM kecuali `clipboard.ts` yang memang tugasnya DOM dan sudah mengembalikan boolean.
- Types publik komponen chat/AI (`QuestionPrompt`, `ContextUsage`, `AnsiSegment`, dst.) tinggal di core agar semua framework mengimpor kontrak yang sama.

### 4.3 Spec komponen

Untuk tiap komponen yang akan dialihkan ke framework lain (mulai dari subset §7), satu file di `docs/specs/` berisi:

- props dan tipe (dari `@nearui/core` bila ada),
- state dan transisi (default, loading, disabled, error, expanded),
- keyboard dan focus (mengikuti aturan Focus di design system: satu ring `--aui-focus`, `:focus-visible`),
- a11y (role, `aria-*`, label),
- fixture demo bersama (data yang sama dipakai docs, playground, dan screenshot test).

Spec adalah sumber kebenaran saat implementasi framework saling menyimpang.

### 4.4 Package framework

- Hanya berisi presentasi + wiring ke `@nearui/core` + token `@nearui/tokens`.
- Primitif kompleks (dialog, select, menu, popover, tooltip) memakai headless library per framework (Kobalte untuk Solid, Radix untuk React, Reka UI untuk Vue, Bits UI untuk Svelte). nearui tidak menulis ulang perilaku overlay dari nol.
- Dilarang: literal warna/spacing di komponen, duplikasi logic core, impor silang antar package framework.

## 5. Template token gaya shadcn

Targetnya sama seperti pola shadcn: user meng-copy satu berkas token ke proyeknya dan bebas mengubah nilainya, tanpa harus menyentuh kode library.

- **`@nearui/tokens/template.css`** adalah titik masuknya. Isinya `:root` (light) dan `.dark` dengan semua `--aui-*` yang hari ini ada di `tokens.css`, dikelompokkan komentar per kategori (type, text, surfaces, borders, actions, status, palette, radius, shadows, spacing, motion, layers).
- **Dua lapis nilai.** Nilai brand nearui adalah default di dalam `@nearui/tokens/tokens.css`. `template.css` menimpa token yang sama, jadi `tokens.css` + `template.css` = tema kustom user. Barang siapa tidak mengubah apa pun cukup mengimpor paketnya.
- **`theme.schema.json`** mendeskripsikan tiap token (nama, kategori, nilai light, nilai dark, tipe: color/length/time/easing/font). File ini yang dibaca playground (§6) dan kelak CLI `nearui init/theming`. schema digenerate dari `tokens.css`, bukan ditulis manual, supaya tidak drift. `src/design/tokens.ts` hari ini adalah cikal-bakal skema ini dan dipensiunkan setelah generate jalan.
- Konsumen Tailwind v4 tetap mendapat utility yang sama (`bg-surface`, `text-muted`, `border-border`, `shadow-popover`) dari `tailwind-theme.css`.
- Font tetap kontrak host: template menuliskan `--aui-font` dan `--aui-font-mono` sebagai nilai yang wajib diisi/diimpor user, persis seperti komentar di `tokens.css` hari ini.

## 6. Playground gaya tweakcn

`apps/playground/` adalah editor token live. Scope minimum Fase 0 dirancang agar bisa dibangun di atas fondasi §4 tanpa menunggu package framework baru:

| Kemampuan | Sumber data |
| --- | --- |
| Panel kontrol per token (color picker, slider radius/spacing/durasi, input font) | `theme.schema.json` |
| Pratinjau langsung komponen Solid di kanvas (button, text field, card, dialog, chat composer, terminal) | `@nearui/solid` yang sama dengan docs |
| Toggle light/dark dan override `.dark` yang ikut berubah | class `.dark` pada kanvas |
| Preset bawaan (default nearui + beberapa variasi) | daftar preset di `theme.schema.json` / `index.ts` tokens |
| Ekspor sebagai `template.css` yang bisa di-copy, plus salin JSON tema | generate dari state editor, tidak ada patch file |
| Terapkan ke situs docs lewat URL hash/query (tanpa backend) | state di URL, dibagikan sebagai tautan |

Di luar scope playground Fase 0: akun, penyimpanan cloud, ekspor ke framework lain, dan kode komponen hasil generate. Playground mengubah **nilai token**, bukan menulis ulang komponen.

## 7. Publikasi npm dan urutan fase

Nama paket: `@nearui/tokens`, `@nearui/core`, `@nearui/solid`, lalu `@nearui/react`, `@nearui/vue`, `@nearui/svelte`. Scope `@nearui` mengasumsikan npm org/org scope dengan akses publish milik pemilik repo; bila scope belum tersedia, nama fallback dibahas sebelum publish pertama.

Build library dipisahkan dari build situs: situs docs tetap `vite build` biasa; package framework dibuild per package (ESM + types, CSS per komponen ikut terdistribusi) dan menggantungkan `@nearui/tokens` + `@nearui/core` sebagai dependency, bukan menyalin nilainya.

Rilis dilakukan dari tag `v<versi>` lewat `.github/workflows/release.yml`; prosedur operasional, aturan tag/dist-tag, dan rollback ada di [`docs/release.md`](../release.md).

| Fase | Isi | Gate selesai |
| --- | --- | --- |
| **0a** | Ekstrak `@nearui/tokens` (termasuk `tailwind-theme.css`, `theme.schema.json`, `template.css`) dan `@nearui/core`; docs mengimpor dari sana; spec untuk subset komponen chat/AI + primitif inti | `npm run check` hijau; docs tampil identik; tidak ada impor `solid-js` di core |
| **0b** | Pindah situs ke `apps/docs/`; root menjadi workspaces; `apps/playground/` membaca schema dan mengekspor `template.css` | Navigasi docs dan playground jalan; ekspor template diterapkan ke docs menghasilkan tema yang sama |
| **1** | Jadikan `@nearui/solid` publishable (build library terpisah, barrel, types, CSS terdistribusi); publish alpha `@nearui/tokens`, `@nearui/core`, `@nearui/solid` | `npm pack` berisi CSS + types; contoh project luar bisa `npm i` dan render Button |
| **2** | `@nearui/react` subset: komponen chat/AI (ChatComposer, Conversation, CodeBlock, ToolCall, Reasoning, Terminal, ContextMeter, QuestionPanel) + primitif inti (Button, TextField, Dialog, Select, Tabs, Tooltip) di atas Radix | Parity visual terhadap spec; keyboard + a11y lulus checklist spec |
| **3** | `@nearui/vue` lalu `@nearui/svelte` mengikuti permintaan adopsi; Angular hanya dengan permintaan enterprise nyata | Sama seperti Fase 2 |

Prinsip anti-drift di semua fase: bugfix visual/node dilakukan di token atau core bila memungkinkan; perubahan perilaku wajib memperbarui spec dulu, baru implementasi tiap framework.

## 8. Risiko dan mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Drift API antar framework | Spec di `docs/specs/` adalah sumber kebenaran; core menampung logic bersama; fixture demo yang sama untuk semua framework |
| Biaya maintenance ×N package | Porting subset (chat/AI + inti), bukan 72 primitif; primitif kompleks memakai headless library per framework |
| Schema token drift dari `tokens.css` | `theme.schema.json` digenerate dari CSS; test CI membandingkan hasil generate dengan file ter-commit |
| Nama scope npm `@nearui` belum tersedia | Verifikasi sebelum Fase 1; fallback nama diputuskan di RFC terpisah |
| Playground terlalu besar | Scope Fase 0 dibatasi di §6: editor token + pratinjau + ekspor, tanpa akun/cloud/kode generate |
| Breaking change token tersembunyi | Perubahan nilai atau nama token adalah breaking change untuk template user; naikkan versi minor/major pada `@nearui/tokens` dan changelog |

## 9. Di luar scope RFC ini

- Menulis `@nearui/react`, `@nearui/vue`, atau `@nearui/svelte` (Fase 2–3, RFC lanjutan).
- Web Components sebagai strategi distribusi utama.
- Porting mobile/native (React Native, Flutter, SwiftUI): itu interpretasi ulang design system, bukan porting paket web.
- Mekanisme copy-paste registry ala shadcn untuk kode komponen (`nearui add button`). Model distribusi yang diputuskan adalah paket npm; registry CLI adalah keputusan terpisah bila adopsi menuntutnya.
- Memilih lisensi repo dan menjalankan publish pertama (bagian dari Fase 1, butuh keputusan pemilik repo).

## 10. Keputusan yang diminta

1. Setuju struktur `packages/{tokens,core,solid}` + `apps/{docs,playground}` dengan npm workspaces (§3).
2. Setuju batas dependensi satu arah dan larangan impor framework di `@nearui/core` (§4).
3. Setuju model template token dua lapis (default paket vs `template.css` user) dan `theme.schema.json` hasil generate (§5).
4. Setuju scope playground Fase 0 di §6.
5. Setuju urutan fase dan subset porting di §7, dengan React sebagai framework kedua.

## 11. Log eksekusi Fase 0a (2026-12-10)

Selesai:

- `packages/tokens` berisi `tokens.css` (202 deklarasi `--aui-*`, paritas penuh dengan `src/design/tokens.css` lama), `dark.css`, `tailwind-theme.css` (blok `@theme` identik), `template.css`, `theme.schema.json` (68 token, hasil generate ulang yang idempoten via `scripts/generate-theme-schema.mjs`), dan `index.ts` (data docs dari `tokens.ts` lama).
- `packages/core` berisi `ansi`, `format`, `context-usage`, `context-types`, `clipboard`, `questions`, `question-types` yang disalin verbatim (hanya impor internal dirapikan); nol impor framework (audit grep atas statement import bersih; kata "solid-js" hanya muncul di komentar dokumentasi).
- Root menjadi npm workspaces (`packages/*`) dengan `@nearui/core` + `@nearui/tokens` sebagai dependency `"*"`; `node_modules/@nearui/{core,tokens}` ter-link.
- Docs dialihkan lewat shim kompatibilitas: file lama di `src/` kini re-export dari package (titik impor tidak berubah), dan `src/styles/app.css` mengimpor `packages/tokens/tokens.css` + `tailwind-theme.css` secara relatif. `npm run check` dan `npm run build` hijau; `npm pack --dry-run` memuat `tokens.css`, `template.css`, `theme.schema.json` (tokens) dan seluruh `src/` (core).
- `docs/specs/` berisi index plus 15 spec: chat/AI (`chat-composer`, `conversation`, `code-block`, `tool-call`, `reasoning`, `terminal`, `context-meter`, `question-panel`, `snippet`) dan primitif inti (`button`, `text-field`, `select`, `dialog`, `tabs`, `tooltip`).

Belum (Fase 0b/1): pemindahan situs ke `apps/docs/`, `apps/playground/`, build library `@nearui/solid`, dan publish pertama.

## 12. Log eksekusi Fase 0b (2026-12-10)

Selesai:

- Situs dipindah dari root ke `apps/docs/` (`src/`, `index.html`, `vite.config.ts`, `tsconfig.json`, `public/icon.svg`) dengan `package.json` `@nearui/docs`. Satu-satunya penyesuaian path: dua `@import` CSS ke `packages/tokens/` kini relatif `../../../../packages/tokens/` dari `apps/docs/src/styles|design`. File root lama (`src/`, `index.html`, `vite.config.ts`, `tsconfig.json`, `public/`, `dist/`) dihapus; shim Fase 0a ikut terhapus karena konsumen sudah berada di lokasi baru.
- `apps/playground/` (`@nearui/playground`, dev port 5174) dibangun di atas `@nearui/tokens/theme.schema.json` dan komponen Solid dari `apps/docs/src/components/ui/` (Button, Card, TextField, Select, Tabs, Tooltip) plus dialog lokal dan contoh `parseAnsi` dari `@nearui/core`. Kontrol per token menurut tipe schema (color picker + teks untuk warna, teks untuk length/time/shadow/easing/font/string), toggle light/dark, preset (default/ocean/forest/sand), reset, state di URL query, ekspor `template.css` dan `theme.json` lewat `@nearui/core` `copyText`. Ekspor tanpa override menghasilkan nilai yang sama dengan default schema.
- Header docs mendapat tautan "Playground" ke `http://localhost:5174/`.
- Skrip root: `dev`/`dev:docs` (docs), `dev:playground`, `build` (keduanya), `check` (docs + playground + core); `gen:schema` untuk regenerate `theme.schema.json`.

Belum (Fase 1): build library `@nearui/solid`, publish pertama ke npm. Shim Fase 0a tidak lagi diperlukan karena tidak ada konsumen di luar `apps/docs/src`.

## 13. Log eksekusi Fase 1 (2026-12-10)

Selesai:

- `packages/solid` (`@nearui/solid`) berisi salinan komponen dari `apps/docs/src/components/` (tanpa file `*Demo*`, tanpa `docs/` dan `app-shell/`), barrel `src/index.ts` (UI primitives + chat/AI + terminal/context-meter/question-panel/snippet via sub-barrel), dan `src/conversation/index.ts` agar subpath `./conversation` menjangkau `Conversation` dan `Message` sekaligus.
- Build library terpisah dari situs: Vite lib mode (`vite.config.ts`: plugin Solid, `preserveModules`, semua bare specifier external termasuk `shiki`) untuk JS terkompilasi dengan CSS tersalin (plugin `closeBundle` menyalin tiap `*.css` ke samping JS pasangannya), lalu `tsc --emitDeclarationOnly` untuk `.d.ts`. Output: 117 file JS, 25 file CSS, 119 file deklarasi; `shiki` menjadi dependency runtime paket karena `CodeBlock` memuatnya secara dinamis.
- `package.json` paket mengekspos `.` dan subpath (`./ui`, `./chat-composer`, `./conversation`, `./code-block`, `./tool-call`, `./reasoning`, `./terminal`, `./context-meter`, `./question-panel`, `./snippet`, `./copy-button`), `peerDependencies` pada `solid-js`/`@solidjs/web`, dan `files: ["dist"]` dengan `prepack` menjalankan build.
- Docs dan playground kini mengimpor dari `@nearui/solid` (barrel `ui` untuk primitif, subpath untuk komponen chat/AI); salinan komponen di `apps/docs/src/components/` kini hanya berisi demo dan kerangka docs. `npm run check` dan `npm run build` root hijau untuk kedua app.
- Uji konsumen: ketiga tarball (`@nearui/tokens` 8 file, `@nearui/core` 9 file, `@nearui/solid` 372 file) diinstal ke proyek Vite temporer di luar alur build repo; `tsc --noEmit` dan `vite build` hijau, CSS hasil build memuat token `--aui-*` dan style komponen. Proyek uji dan tarball temporer sudah dihapus.

Belum: publish ke npm. `npm whoami` mengembalikan 401 (belum login) dan scope `@nearui` belum terdaftar (404), jadi publish pertama membutuhkan kredensial dan kepemilikan scope milik pemilik repo. Perintahnya: `npm publish --access public --tag alpha` di `packages/tokens`, `packages/core`, lalu `packages/solid` (urutan dependensi).
