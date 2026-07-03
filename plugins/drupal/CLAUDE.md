# Capston Plugin Drupal

## Architecture

This plugin uses a split architecture:

- `src/` — React source code, bundled by Vite into a single IIFE file
- `drupal/` — Drupal module (PHP/YAML), loads the bundled JS via Drupal Libraries API
- `vite.config.ts` — Builds `src/` → `drupal/dist/capston.iife.js`

## Build

```bash
pnpm build    # Vite bundles React into drupal/dist/capston.iife.js
pnpm dev      # Vite watch mode
```

## Drupal Module Structure

```
drupal/
├── capston.info.yml       # Module metadata (Drupal 10/11)
├── capston.libraries.yml  # Declares JS/CSS assets
├── capston.module         # hook_page_attachments() loads the library
└── dist/
    └── capston.iife.js    # Pre-built React bundle
```

The React app mounts on `<div id="capston-root"></div>` — this element must exist in a Twig template or block.

## Publishing to drupal.org

Drupal.org requires its own Git (git.drupalcode.org), one repo per module, no build step. The monorepo cannot be published directly.

### Release Process

1. Build locally: `pnpm build`
2. Push the `drupal/` folder (with pre-built `dist/`) to the drupal.org repo
3. The published module is self-contained — no Node.js or pnpm needed on the Drupal site

### Diagram

```
capston-plugins (GitHub)              git.drupalcode.org/capston
├── plugins/drupal/
│   ├── src/            ──build──►    capston/
│   ├── drupal/         ──copy───►    ├── capston.info.yml
│   └── vite.config.ts               ├── capston.libraries.yml
│                                     ├── capston.module
│                                     └── dist/
│                                         └── capston.iife.js
```

### Installation (end user)

```bash
composer require drupal/capston
drush en capston
```
