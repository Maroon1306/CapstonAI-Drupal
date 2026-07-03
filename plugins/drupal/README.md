# Capston SEO — Drupal Plugin

SEO & Image Optimization powered by AI for Drupal 10/11.

## Requirements

- Drupal 10 or 11
- PHP 8.1+
- Node.js 22+ and pnpm (for building from source)

## Installation

### From release archive

1. Download the latest `capston-X.Y.Z.tar.gz` from [GitHub Releases](https://github.com/JoinCapston/capston-plugins/releases)
2. Extract into your Drupal modules directory:
   ```bash
   tar -xzf capston-1.0.0.tar.gz -C /path/to/drupal/web/modules/
   ```
3. Enable the module:
   ```bash
   drush en capston
   ```
   Or via the admin UI: **Admin > Extension > Capston > Install**

4. Clear caches:
   ```bash
   drush cr
   ```

### From source (development)

1. Clone the monorepo:
   ```bash
   git clone git@github.com:JoinCapston/capston-plugins.git
   cd capston-plugins
   ```

2. Install dependencies and build:
   ```bash
   pnpm install
   pnpm build --filter=@capston/plugin-drupal
   ```

3. Copy the module to your Drupal site:
   ```bash
   cp -r plugins/drupal/drupal /path/to/drupal/web/modules/capston
   ```

4. Enable and clear caches:
   ```bash
   drush en capston && drush cr
   ```

### Docker (development)

If your Drupal runs in Docker with a mounted modules volume:

```bash
# Build
pnpm build --filter=@capston/plugin-drupal

# Copy to mounted volume
cp -r plugins/drupal/drupal/* /path/to/drupal-test/modules/capston/

# Clear Drupal caches via admin UI:
# Admin > Configuration > Development > Performance > Clear all caches
```

## Configuration

### Access

The plugin is available at **Admin > Configuration > Capston SEO** (`/admin/config/capston`).

Requires the `administer capston` permission.

### Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `CAPSTON_API_URL` | `https://plugins.capstn.dev` | Backend API URL |

### Development tips

- Disable CSS/JS aggregation in **Admin > Configuration > Development > Performance** during development
- Clear caches after each rebuild to pick up new JS/CSS files
- The plugin falls back to mock data when the backend is unavailable

## Building a release

```bash
bash scripts/release-drupal.sh 1.0.0
```

Creates `release/capston-1.0.0.tar.gz` ready for distribution.

## Architecture

```
plugins/drupal/
├── src/                  # React frontend (TypeScript)
│   ├── App.tsx           # Main app with ApiProvider
│   ├── i18n/             # 6 languages (EN, FR, DE, ES, PT, RU)
│   └── styles.css        # Tailwind v4 theme
├── drupal/               # Drupal module (PHP)
│   ├── capston.info.yml
│   ├── capston.routing.yml
│   ├── capston.permissions.yml
│   ├── capston.links.menu.yml
│   ├── composer.json
│   ├── src/Controller/
│   │   ├── CapstonController.php   # Admin page
│   │   └── ApiController.php       # REST endpoints
│   └── dist/             # Built JS/CSS (gitignored)
├── vite.config.ts        # Vite IIFE build config
└── package.json
```
