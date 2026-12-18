# Spotlight

## Description

A music discovery app. (better info soon..)

## Repo layout

- `apps/backend`: Express API (`@spotlight/backend`)
- `apps/mobile`: Expo app (`@spotlight/mobile`)
  - `app/`: Expo Router routes
  - `components/`: shared components; `components/ui/` holds the RN Reusables primitives
  - `features/`: one folder per product area (`auth`, `signup`, `profile`, `post`) with its screens and hooks
- `packages/contracts`: zod schemas shared by both apps (`@spotlight/contracts`)

## Development Setup

### Prerequisites

- Node 24 (`.nvmrc`; fnm/nvm pick it up)
- pnpm (version pinned in `package.json`; `corepack enable` installs it)
- Xcode with an iOS Simulator

### Getting started

```sh
git clone https://github.com/B-cabrera/spotlight.git
cd spotlight
pnpm install
```

Create `apps/backend/.env` (Supabase URL, anon key, database URL) and `apps/mobile/.env` from
`apps/mobile/.env.example`.

```sh
pnpm dev:backend   # API on http://localhost:8080/api
pnpm dev:mobile    # Metro; first time, build the app with `pnpm --filter @spotlight/mobile ios`
```

### Checks

```sh
pnpm check   # typecheck, lint and tests for every package
```

Docker (`docker-compose.yaml`) is currently out of date and not supported.
