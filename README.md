# capston-plugins

Monorepo for Capston platform plugins (Shopify, WordPress, Drupal, Odoo) plus the shared NestJS backend that serves them.

## Structure

```
apps/
  backoffice/        # Internal admin SaaS (React + Vite + Tailwind)
backend/
  packages/server/   # NestJS plugin backend (port 4000)
packages/
  types/             # Shared TypeScript types (@capston/types)
  core/              # Shared business logic, API client, hooks (@capston/core)
  ui/                # Shared React components (@capston/ui)
plugins/
  drupal/            # Drupal plugin
  shopify/           # Shopify plugin
  wordpress/         # WordPress plugin
  odoo/              # Odoo plugin
```

## Setup

```bash
pnpm install
pnpm build
```

The backend uses Yarn classic + Lerna inside `backend/` (separate from the pnpm workspace, see [CAP-1081](https://linear.app/capstonai/issue/CAP-1081)):

```bash
cd backend
corepack yarn install
corepack yarn server:build
```

## Development

```bash
pnpm dev          # Start all plugins in dev mode (turbo)
pnpm type-check   # TypeScript validation
pnpm lint         # Lint all packages
```

## Contributing

### Branches

Feature branches follow the **`cap-XXX/description`** format, where `cap-XXX` is the lowercase Linear ticket ID and `description` is a short kebab-case slug.

```bash
git checkout -b cap-1079/rotate-admin-password develop
```

| Format | Example | Use |
|---|---|---|
| `cap-XXX/description` | `cap-1079/rotate-admin-password` | Feature work tied to a Linear ticket |
| `hotfix/description` | `hotfix/typeorm-migration-failure` | Critical production fix branched from `main` |
| `chore/description` | `chore/document-branch-naming` | Tooling/docs work without a Linear ticket |

> **Do not use Linear's auto-generated `gitBranchName`** (`fabricepayet/cap-1079-...`). It includes a username prefix and replaces the slash with a dash — neither matches our convention. Pick the slug yourself when creating the branch.

### Commit messages

`type(scope): description` — types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`. Scopes: `types`, `core`, `ui`, `drupal`, `shopify`, `wordpress`, `odoo`, `backend`, `backoffice`.

Reference the Linear ticket at the end:

```
fix(backend): externalize hardcoded admin password (CAP-1079)
```

### Pull requests

- Target `develop`. Releases happen via a separate PR `develop` → `main`.
- Use squash-merge (`gh pr merge --squash --delete-branch`).
- Include a Test plan section in the PR body so reviewers know what to verify.

See `CLAUDE.md` for the complete workflow.
