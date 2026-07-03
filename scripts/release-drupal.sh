#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:-1.0.0}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
DRUPAL_SRC="$ROOT_DIR/plugins/drupal/drupal"
RELEASE_DIR="$ROOT_DIR/release"
ARCHIVE_NAME="capston-$VERSION.tar.gz"

echo "=== Capston Drupal Plugin Release v$VERSION ==="

echo "1. Checking build output..."
if [ ! -f "$DRUPAL_SRC/dist/capston.js" ]; then
  echo "   Build output not found. Running build..."
  cd "$ROOT_DIR"
  pnpm install --frozen-lockfile
  pnpm build --filter=@capston/plugin-drupal
fi

echo "2. Preparing release directory..."
rm -rf "$RELEASE_DIR"
mkdir -p "$RELEASE_DIR/capston"

echo "3. Copying module files..."
cp -r "$DRUPAL_SRC"/* "$RELEASE_DIR/capston/"

echo "4. Creating archive..."
cd "$RELEASE_DIR"
tar -czf "$ARCHIVE_NAME" capston/

echo "5. Done!"
echo "   Archive: $RELEASE_DIR/$ARCHIVE_NAME"
echo "   Contents:"
tar -tzf "$ARCHIVE_NAME" | head -20
echo "   ..."
