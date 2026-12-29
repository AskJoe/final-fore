#!/bin/sh
set -eu

# Run only when deliberately updating the vendored runtime, on Debian 12 amd64.
output=$1
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
chmod 755 "$work"

mkdir -p "$work/lists/partial" "$work/debs/partial" "$work/bundle"
cat > "$work/sources.list" <<'EOF'
deb [signed-by=/usr/share/keyrings/debian-archive-keyring.gpg] https://deb.debian.org/debian bookworm main
deb [signed-by=/usr/share/keyrings/debian-archive-keyring.gpg] https://deb.debian.org/debian-security bookworm-security main
deb [signed-by=/usr/share/keyrings/debian-archive-keyring.gpg] https://deb.debian.org/debian bookworm-backports main
EOF

set -- -o "Dir::Etc::sourcelist=$work/sources.list" -o Dir::Etc::sourceparts=- \
  -o "Dir::State::lists=$work/lists" -o "Dir::Cache::archives=$work/debs"
apt-get "$@" update
apt-get "$@" -t bookworm-backports --download-only --yes --no-install-recommends install \
  libreoffice-calc-nogui \
  fonts-liberation fonts-dejavu-core

for package in "$work"/debs/*.deb; do
  dpkg-deb -x "$package" "$work/bundle"
  dpkg-deb -f "$package" Package Version | paste -sd ' ' -
done > "$work/bundle/package-versions.txt"

office="$work/bundle/usr/lib/libreoffice"
sed -i 's|^BRAND_BASE_DIR=.*|BRAND_BASE_DIR=${ORIGIN}/..|' "$office/program/fundamentalrc"
sed -i 's|^FHS_CONFIG_FILE=.*|FHS_CONFIG_FILE=${ORIGIN}/../../../../etc/libreoffice/sofficerc|' "$office/program/sofficerc"
ln -sfn ../.registry/main.xcd "$office/share/registry/main.xcd"
ln -sfn ../../../../../etc/libreoffice/psprint.conf "$office/share/psprint/psprint.conf"

cat > "$work/bundle/soffice" <<'EOF'
#!/bin/sh
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
libs="$root/usr/lib/x86_64-linux-gnu"
export LD_LIBRARY_PATH="$root/usr/lib/libreoffice/program:$libs:$libs/blas:$libs/lapack:$root/lib/x86_64-linux-gnu"
export FONTCONFIG_FILE="$root/fonts.conf"
exec "$root/usr/lib/libreoffice/program/soffice" "$@"
EOF
chmod 755 "$work/bundle/soffice"
cat > "$work/bundle/fonts.conf" <<'EOF'
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
<fontconfig>
  <include ignore_missing="yes">/etc/fonts/fonts.conf</include>
  <dir prefix="relative">usr/share/fonts</dir>
</fontconfig>
EOF

# The headless renderer does not use the desktop toolbar icon themes.
tar -C "$work/bundle" --exclude='./usr/share/doc/*/changelog*' \
  --exclude='./usr/share/man' --exclude='./usr/share/info' \
  --exclude='./usr/share/libreoffice/share/config/images_colibre*' \
  --exclude='./usr/lib/libreoffice/share/config/images_colibre*' -cf "$output" .
