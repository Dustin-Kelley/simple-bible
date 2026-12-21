# Contributing

Thanks for helping improve Simple Bible.

## Local setup

You need **Node.js 22.13+** and npm. See [README.md](README.md) for full setup details.

```bash
npm install
cp .env.example .env.local
```

Put your YouVersion App Key in `.env.local` as `EXPO_PUBLIC_YOUVERSION_APP_KEY`. That file is gitignored—never commit API keys. Get a free key at [platform.youversion.com](https://platform.youversion.com/).

Web is the easiest way to sanity-check layout changes:

```bash
npm run web
```

Scripture and sign-in need a development build; see the README.

## Before you open a pull request

Run the same checks CI runs:

```bash
npm run lint
npx tsc --noEmit
```

GitHub Actions runs both on every pull request (`.github/workflows/ci.yml`).

## Pull requests

- Keep changes small and focused on one thing.
- Target the `master` branch.
- Merges to `master` can ship JavaScript changes to production users through an over-the-air (EAS) update. The maintainer reviews every merge with that in mind.

Questions are welcome in a pull request description or an issue.