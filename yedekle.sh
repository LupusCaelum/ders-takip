#!/usr/bin/env bash
# Veritabanını zaman damgalı kopya olarak data/yedekler/ altına yedekler.
# Kullanım: ./yedekle.sh  (veya .bashrc'ye alias)
set -euo pipefail

cd "$(dirname "$0")"

VERITABANI="data/ders-takip.db"
HEDEF_DIZIN="data/yedekler"
ZAMAN_DAMGASI="$(date +%Y-%m-%d_%H-%M-%S)"
HEDEF="$HEDEF_DIZIN/ders-takip-$ZAMAN_DAMGASI.db"

if [[ ! -f "$VERITABANI" ]]; then
  echo "Hata: $VERITABANI bulunamadı." >&2
  exit 1
fi

mkdir -p "$HEDEF_DIZIN"
# sqlite3 yerine kopyalama: uygulama kapalıyken güvenli, WAL modunda anlık görüntü için:
if command -v sqlite3 >/dev/null 2>&1; then
  sqlite3 "$VERITABANI" ".backup '$HEDEF'"
else
  cp "$VERITABANI" "$HEDEF"
fi

echo "Yedek alındı: $HEDEF"

# Son 20 yedekten eski olanları temizle
ls -1t "$HEDEF_DIZIN"/ders-takip-*.db 2>/dev/null | tail -n +21 | xargs -r rm --
echo "Eski yedeklerden son 20 tanesi saklandı."
