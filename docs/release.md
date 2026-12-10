# Rilis npm

Runbook untuk mempublikasikan `@nearui/tokens`, `@nearui/core`, dan `@nearui/solid` dari tag git.
CI biasa ada di [`.github/workflows/ci.yml`](../.github/workflows/ci.yml); publish ada di
[`.github/workflows/release.yml`](../.github/workflows/release.yml); helper-nya
[`scripts/release.mjs`](../scripts/release.mjs). RFC: [`docs/rfc/RFC-0001-monorepo-fase-0.md`](rfc/RFC-0001-monorepo-fase-0.md) §7.

## Model rilis

Ketiga paket selalu berbagi **satu versi dan satu tag**, bukan tag per paket:

```
v0.0.0-alpha.1
└── @nearui/tokens@0.0.0-alpha.1
    @nearui/core@0.0.0-alpha.1
    @nearui/solid@0.0.0-alpha.1
```

- Tag harus berbentuk `v<semver>` (`v0.0.0-alpha.1`); `refs/tags/` dibuang otomatis, prefix lain ditolak.
- Versi di ketiga `packages/*/package.json` wajib identik dan sama dengan versi tag. Beda satu paket saja = rilis ditolak.
- Paket wajib `"private": false`, dan tiap entry `main`/`types`/`exports`/`bin` harus ada di disk (artefak hasil build).
- Dependency internal (`@nearui/core`, `@nearui/tokens` di `@nearui/solid`) harus di-pin ke versi rilis
  (`0.0.0-alpha.1`, `^0.0.0-alpha.1`, atau `~0.0.0-alpha.1`). Wildcard `*` ditolak: `*` tidak mencakup
  versi prerelease, jadi `npm i @nearui/solid` di luar repo akan gagal `E404` bila dependency-nya `*`.
- Tag harus menunjuk commit yang sudah ada di branch default; tag di commit yang belum di-merge ditolak.

## Dist-tag

Dist-tag diturunkan dari versi, tidak pernah diisi manual:

| Versi | Dist-tag | Instalasi |
| --- | --- | --- |
| `1.2.3` | `latest` | `npm i @nearui/solid` |
| `0.0.0-alpha.1` | `alpha` | `npm i @nearui/solid@alpha` |
| `0.0.0-beta.1` | `beta` | `npm i @nearui/solid@beta` |
| `1.0.0-rc.1` | `rc` | `npm i @nearui/solid@rc` |
| `0.0.0-next.1` | `next` | `npm i @nearui/solid@next` |
| `0.0.0-1` (identifier numerik) | `next` | `npm i @nearui/solid@next` |

Prerelease **tidak boleh** masuk ke `latest`; helper menolaknya. `latest` baru berpindah saat versi stabil
pertama dipublikasikan. Registry saat ini punya `latest = 0.0.0-alpha.0` dari publish manual pertama; itu
tidak akan berubah selama rilis masih `alpha`.

## Prasyarat sekali pasang

1. Secret repository `NPM_TOKEN` (Settings → Secrets and variables → Actions → New repository secret).
   - Token harus bisa publish ke scope `@nearui` (granular access token dengan package read/write untuk
     `@nearui/*`, atau classic automation token).
   - Bila akun memakai 2FA, aktifkan opsi bypass 2FA pada token; tanpa itu `npm publish` gagal non-interaktif.
   - Workflow mengoper secret ini sebagai `NODE_AUTH_TOKEN`; `actions/setup-node` menulis `.npmrc` sementara,
     jadi tidak ada token yang di-commit.
2. Milik/akses publish ke scope `@nearui` pada akun pemilik token.

## Alur rilis

1. **Naikkan versi** di `packages/tokens`, `packages/core`, `packages/solid` (dan `apps/*` bila perlu), lalu
   perbarui lockfile lewat `npm install` di root. Versi ketiganya harus sama.
2. **Verifikasi lokal** (tanpa jaringan, tanpa menulis):
   ```bash
   npm run build -w @nearui/solid
   node scripts/release.mjs verify --tag v0.0.0-alpha.1
   ```
   Perintah ini mencetak plan: versi, dist-tag, commit, daftar paket. Gagal bila versi tidak seragam,
   tag tidak cocok, artefak build hilang, atau dependency internal tidak di-pin.
3. **Commit dan push** perubahan versi ke branch default, lalu buat tag anotasi di commit tersebut:
   ```bash
   git tag -a v0.0.0-alpha.1 -m "@nearui 0.0.0-alpha.1"
   git push origin v0.0.0-alpha.1
   ```
4. **Workflow `Release`** berjalan otomatis untuk tag `v*`: checkout tag, pastikan tag ada di `main`,
   `npm ci`, build paket, `verify --tag`, cek kredensial (`npm whoami`), lalu publish berurutan
   `tokens → core → solid` dengan dist-tag `alpha`. Ringkasan per paket muncul di job summary.
5. **Verifikasi hasil**:
   ```bash
   npm view @nearui/solid dist-tags
   npm view @nearui/core@0.0.0-alpha.1 gitHead
   npm i @nearui/solid@alpha
   ```

Urutan publish mengikuti dependensi: `tokens` dan `core` tidak punya dependency internal, sedangkan
`@nearui/solid` membutuhkan keduanya. Solid selalu dipublikasikan terakhir supaya tidak ada versi solid
yang menunjuk dependency yang belum ada.

## Rerun yang aman

Workflow bisa dijalankan ulang dari UI (Re-run jobs) atau lewat **Run workflow** dengan input `tag`.
Aturannya:

- Versi yang **sudah ada** di registry **dilewati** (bukan diterbitkan ulang). Paket yang belum terbit tetap
  dipublikasikan, jadi publish parsial (mis. `core` sukses, `solid` gagal) cukup di-rerun pada tag yang sama.
- Untuk versi yang sudah ada, `gitHead` tarball dibandingkan dengan commit tag. Bila berbeda, rilis **gagal**:
  jangan pernah memindahkan tag atau memaksa isi berbeda di bawah versi yang sama — naikkan versi.
- Bila dist-tag sudah menunjuk versi yang lebih baru (mis. `alpha` di `0.0.0-alpha.2`) dan tag lama
  di-rerun, publish ditolak agar tag tidak mundur.
- `concurrency: npm-release` dengan `cancel-in-progress: false` mencegah dua publish paralel.
- Helper menolak publish dari working tree kotor saat dijalankan lokal (kecuali `--allow-dirty`) agar isi
  tarball sesuai commit. Di GitHub Actions pemeriksaan ini dilewati karena build hanya menulis direktori
  yang di-gitignore.

## Perintah helper

```bash
# Validasi metadata + artefak terhadap tag (offline)
node scripts/release.mjs verify --tag v0.0.0-alpha.1

# Simulasi publish lengkap (menjalankan prepack/build, tanpa menulis ke registry)
NODE_AUTH_TOKEN=dummy node scripts/release.mjs publish --tag v0.0.0-alpha.1 --dry-run

# Publish sungguhan dari mesin lokal
NODE_AUTH_TOKEN=<token> node scripts/release.mjs publish --tag v0.0.0-alpha.1
```

`publish` memerlukan `--tag` dan `NODE_AUTH_TOKEN`. Helper menjalankan `npm publish --workspace <paket>
--access public --tag <dist-tag>` dari root repo (sehingga `prepack` membangun ulang tiap paket dan
`.npmrc` root terbaca), lalu memastikan versi dan dist-tag terlihat di registry sebelum lanjut ke paket
berikutnya.

## Fallback manual (tanpa CI)

Bila workflow tidak bisa dipakai, lakukan dengan urutan yang sama:

```bash
npm login
npm run build -w @nearui/solid
(cd packages/tokens && npm publish --access public --tag alpha)
(cd packages/core   && npm publish --access public --tag alpha)
(cd packages/solid  && npm publish --access public --tag alpha)
```

Jangan memakai `--tag latest` untuk versi prerelease.

## Rollback dan deprecate

- Jangan `npm unpublish` kecuali darurat dan masih dalam 72 jam; unpublish merusak lockfile konsumen.
- Versi yang bermasalah ditandai deprecated:
  ```bash
  npm deprecate "@nearui/solid@0.0.0-alpha.1" "Rusak, gunakan 0.0.0-alpha.2"
  ```
- Dist-tag bisa dipindahkan tanpa publish ulang:
  ```bash
  npm dist-tag add @nearui/solid@0.0.0-alpha.2 alpha
  npm dist-tag add @nearui/core@0.0.0-alpha.0 latest   # hanya bila latest perlu dikoreksi
  ```

## Troubleshooting

| Gejala | Penyebab / tindakan |
| --- | --- |
| `release: tag "..." must look like v<version>` | Tag harus `v` + versi, bukan `0.0.0-alpha.1` polos. |
| `tag v... does not match package versions` | Naikkan versi ketiga manifest atau buat tag dari versi yang benar. |
| `packages must share one version` | Satu tag = satu versi; samakan `packages/*/package.json`. |
| `pin it to ...` | Dependency internal masih `*`/range lain; pin ke versi rilis. `*` tidak mencakup prerelease. |
| `is missing ./dist/...` | Belum build; workflow membangun lewat `npm run build -w @nearui/solid`. |
| `NODE_AUTH_TOKEN is not set` | Secret `NPM_TOKEN` belum ada atau tidak diteruskan ke step. |
| `E403` saat publish | Token tidak punya akses `@nearui`, salah scope, atau 2FA belum di-bypass. |
| `E409` / versi sudah ada | Versi itu sudah terbit dengan commit berbeda; naikkan versi, jangan pindahkan tag. |
| `dist-tag "alpha" already points to ...` | Tag lama di-rerun setelah rilis yang lebih baru; rilis versi baru. |
