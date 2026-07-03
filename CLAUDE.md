# Capston Plugins - Monorepo

Plugins Capston pour Shopify, WordPress, Drupal et Odoo. Composants React et logique metier partages. Backend NestJS pour les API plugins.

## Architecture

```
capston-plugins/
├── packages/
│   ├── types/       # @capston/types - Types TypeScript partages
│   ├── core/        # @capston/core - Logique metier, API client, hooks
│   └── ui/          # @capston/ui - Composants React partages (Tailwind + lucide-react + i18next)
├── plugins/
│   ├── drupal/      # @capston/plugin-drupal (Vite IIFE + module PHP Drupal)
│   ├── shopify/     # @capston/plugin-shopify
│   ├── wordpress/   # @capston/plugin-wordpress
│   └── odoo/        # @capston/plugin-odoo
├── backend/         # NestJS backend (lerna + yarn, separate from pnpm workspace)
├── capstonai-design/ # Brand assets (logos, fonts)
├── turbo.json
└── pnpm-workspace.yaml
```

## Quick Start

```bash
pnpm install
pnpm build        # Build all packages then plugins
pnpm dev          # Dev mode
pnpm type-check   # TypeScript validation
```

## Dependency Graph

```
plugins/* → @capston/ui → @capston/core → @capston/types
```

Les packages partages doivent etre build avant les plugins. Turborepo gere cet ordre automatiquement via `dependsOn: ["^build"]`.

## Backend

Le backend NestJS est dans `backend/` et utilise lerna + yarn (pas pnpm). Il sert les API pour tous les plugins (SEO boost, image optimization, GSC, Stripe, licences).

- Container Docker : `capston_plugin_backend`
- Port : 4000
- API base URL : `https://plugins.capstn.dev`

## Design System

Les assets de marque sont dans `capstonai-design/assets/` :
- Fonts : Satoshi (body) + Recoleta (headings)
- Logos : SVG/PNG en noir, blanc, cream
- Couleurs : Cream (#FDE8A6), Blue (#D3DEFF), Pink (#FF9EBD), Black (#151515)
- Ombres 3D : `shadow-capston-3d` (4px 4px 0px 0px #151515)

Le theme Tailwind v4 est defini dans `plugins/drupal/src/styles.css` via `@theme`.

---

## Git Workflow

### Branches
| Branch | Purpose | Default |
|--------|---------|---------|
| `develop` | Integration, default branch | **Yes** |
| `main` | Production releases | No |
| `cap-XXX/description` | Feature branches | No |
| `hotfix/description` | Hotfixes branched from `main` | No |
| `chore/description` | Tooling, docs, CI when no Linear ticket exists | No |

### Branch naming format

**Required format**: `cap-XXX/description`

- `cap-XXX` — lowercase Linear ticket ID (e.g. `cap-1079`)
- `/` — slash separator (not a dash)
- `description` — short kebab-case slug (3–6 words), no username prefix

**Good examples**
- `cap-1079/rotate-admin-password`
- `cap-1077/admin-guard`
- `cap-1075/migrate-nestjs-11`

**Bad examples (do not use)**
- `fabricepayet/cap-1079-rotate-admin-password` — Linear's auto-generated `gitBranchName` includes a username prefix and uses dashes after `cap-XXX`. **Ignore the Linear suggestion** and use the documented format instead.
- `feat/something` — missing the ticket ID.
- `CAP-1079/Description` — ticket ID and description must be lowercase.

For chores without a Linear ticket (e.g. small tooling fixes), use `chore/description` (e.g. `chore/document-branch-naming-convention`).

### Rules
- **NEVER** push directly to `main` — releases go through PR `develop` → `main`
- **`develop`** is the default branch — all feature branches are created from and merged into `develop`
- Feature branches: `cap-XXX/description` → PR towards `develop`
- Hotfix: branch from `main` as `hotfix/description`, merge into `main` AND `develop`
- **ALWAYS** merge `main` back to `develop` after hotfixes
- Delete the feature branch after merge (most easily via `gh pr merge --delete-branch`)

### Feature Branch Workflow
1. Create branch from `develop`: `git checkout -b cap-XXX/description develop`
2. Develop and commit locally
3. Push and create PR towards `develop`: `git push -u origin cap-XXX/description && gh pr create --base develop`
4. After review and merge, the feature branch is auto-deleted (squash + delete)

### Commit Messages
```
type(scope): description

Types: feat, fix, docs, style, refactor, test, chore
Scope: types, core, ui, drupal, shopify, wordpress, odoo, backend
```

---

## Linear Integration

- Workspace: https://linear.app/capstonai
- Team: Capston
- Project prefix: CAP
- Branches: `cap-XXX/description`

---

## Code Conventions

- Strict TypeScript, never use `any`
- Use `cn()` from `@capston/ui` for className concatenation, never template literals
- Code and comments in English
- Use lucide-react for icons, never emojis in UI
- Use i18next `t()` for all user-facing strings in components
- Follow Capston Design System (cream/blue/pink palette, Recoleta headings, Satoshi body, 3D shadows)
