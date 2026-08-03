#!/bin/sh
set -eu

ATELIER_ROOT=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
cd "$ATELIER_ROOT"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Drawing Atelier için Node.js 20 veya üzeri gerekli."
  echo "Codex/Claude kullanıyorsan klasörü uygulamada açıp 'Yerel arayüzü başlat' yazabilirsin."
  printf "Devam etmek için Enter'a bas..."
  read _answer
  exit 1
fi

NODE_MAJOR=$(node -p "Number(process.versions.node.split('.')[0])")
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "Drawing Atelier yerel arayüzü için Node.js 20 veya üzeri gerekli. Bulunan sürüm: $(node --version)"
  echo "AI öğretmenini arayüz olmadan Codex veya Claude içinde kullanmaya devam edebilirsin."
  printf "Devam etmek için Enter'a bas..."
  read _answer
  exit 1
fi

node scripts/init-learner.mjs
if [ ! -d web/node_modules ]; then
  npm --prefix web ci
fi
npm run dev:local
