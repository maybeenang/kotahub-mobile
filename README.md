# expat-app

A monorepo containing four React Native (TypeScript) Android/iOS mobile applications and GitHub Actions Android APK build workflows.

## Workspaces

| Directory | App / Package | Stack | Purpose |
|---|---|---|---|
| `expat-elang/` | `satuexpat` (`0.0.13`) | React Native `0.79.1`, React 19, TypeScript, React Navigation v7, TanStack Query, Zustand, `react-native-config`, `react-native-encrypted-storage` | Expat community & directory app (home feed, blogs, rentals/explore, forum with replies, events, jobs, restaurant & lawyer directories, gallery, chat UI, and auth) |
| `CPDEV/` | `cpportal` (`0.0.1`) | React Native `0.79.2`, React 19, TypeScript, React Navigation v7, TanStack Query, Zustand, `react-native-signature-canvas` | Crew & contract management portal (`AdminCrews`, `AdminAssigned`, contracts, contact results, digital signature capture) |
| `sirs_erm/` | `sirs_erm` (`0.0.5`) | React Native `0.79.2`, React 19, TypeScript, React Navigation v7, TanStack Query, Zustand, `react-native-paper`, `react-native-chart-kit` | Hospital SIRS/ERM analytics client (`SepTerbuat` charts & filters) |
| `ARSIP/` | `demical3` (`0.78.0`) | React Native `0.78.0`, React 19, TypeScript, React Navigation v7, `react-native-paper`, `react-native-chart-kit`, `react-native-fs` | Archived hospital SIRS reporting app (Kemenkes RL 3.1–5.3, outpatient/inpatient, radiology, lab, and bed reporting modules) |

## Environment Configuration

Committed `.env.development` and `.env.production` files with environment credentials have been removed. Copy the workspace `.env.example` before running or building locally:

```bash
cp expat-elang/.env.example expat-elang/.env.development
cp sirs_erm/.env.example sirs_erm/.env.development
cp CPDEV/.env.example CPDEV/.env
```

Fill in `API_BASE_URL`, `APP_ENVIRONMENT`, and (for `expat-elang`) `API_KEY_USERNAME` / `API_KEY_PASSWORD` locally.

## Running Locally (`expat-elang` example)

Prerequisites: Node.js 18+, Yarn, and Android Studio / JDK 17 (or Xcode on macOS).

```bash
cd expat-elang
yarn install
yarn start
yarn android:dev
```

## Testing & Linting

```bash
cd expat-elang
yarn lint
yarn test
```

## CI/CD

- `.github/workflows/android-build.yml`: Builds dev/prod Android APKs for `expat-elang/**` on push to `main` or manual dispatch (requires environment configuration to be provided in CI before building).
- `.github/workflows/sirs_erm-android-build.yml`: Builds dev Android APKs for `sirs_erm/**` on push to `main` or manual dispatch.

## License

Private; no license declared.
