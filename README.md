# expat-app

Repository monorepo aplikasi Android berbasis **React Native** — berisi kode aplikasi (`ARSIP/`, nama paket `demical3`) dan pipeline CI/CD GitHub Actions untuk build & release APK otomatis.

> **Catatan struktur:** seluruh kode sumber berada di dalam folder `ARSIP/` (arsip aplikasi React Native 0.78), sedangkan workflow CI di root mereferensikan folder `expat-elang/`. Struktur ini mengindikasikan repo sedang dalam tahap reorganisasi.

## Fitur Aplikasi (dari dependensi)

- UI: React Native Paper, bottom sheet, drawer + stack navigation
- Grafik: react-native-chart-kit + SVG
- File: pembuka file & penyimpanan (file-viewer, react-native-fs)
- Form: date picker, datetime picker, picker
- Persistensi: async-storage

## CI/CD

Dua workflow GitHub Actions tersedia:

- `android-build.yml` — **Android Build and Release**: trigger pada push ke `main` (path `expat-elang/**`) atau manual; setup Node 18 + Yarn, JDK 17 (Temurin), cache Gradle, build & release APK
- `sirs_erm-android-build.yml` — varian build untuk aplikasi SIRS/ERM

## Prasyarat

- Node.js 18.x
- Yarn
- JDK 17 (untuk build lokal)

## Instalasi & Menjalankan (lokal, dari `ARSIP/`)

```bash
cd ARSIP
yarn install
yarn start          # metro bundler
yarn android        # build & install ke device/emulator
```

## Testing

```bash
cd ARSIP
yarn test           # jest
```

## Lisensi

Private — tidak ada lisensi yang dideklarasikan.
