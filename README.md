# expat-app

A monorepo for an Android application based on **React Native**, containing the app source (`ARSIP/`, package name `demical3`) and GitHub Actions pipelines for automated APK build and release.

> **Structure note:** all source code currently lives under the `ARSIP/` folder (an archived React Native 0.78 app), while the CI workflows at the root reference an `expat-elang/` folder. The repository appears to be mid-reorganization.

## App Features (from dependencies)

- UI: React Native Paper, bottom sheets, drawer + stack navigation
- Charts: react-native-chart-kit + SVG
- Files: file viewer and storage access (file-viewer, react-native-fs)
- Forms: date picker, datetime picker, picker
- Persistence: async-storage

## CI/CD

Two GitHub Actions workflows are available:

- `android-build.yml`, **Android Build and Release**: triggers on push to `main` (path `expat-elang/**`) or manually; sets up Node 18 + Yarn, JDK 17 (Temurin), Gradle caching, then builds and releases the APK
- `sirs_erm-android-build.yml`, a build variant for a SIRS/ERM app

## Prerequisites

- Node.js 18.x
- Yarn
- JDK 17 (for local builds)

## Installation and Running (locally, from `ARSIP/`)

```bash
cd ARSIP
yarn install
yarn start          # metro bundler
yarn android        # build and install to device/emulator
```

## Testing

```bash
cd ARSIP
yarn test           # jest
```

## License

Private; no license declared.
