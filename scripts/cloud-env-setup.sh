#!/bin/bash
# Setup script for the "To the moon" cloud environment: everything the repo needs to run its
# database, dev server, build, checks and Playwright tests. Versions match package.json,
# docker-compose.yml and pnpm-lock.yaml; update them here when those change.
set -euo pipefail

case "$(uname -m)" in
  x86_64) arch=x64 ;;
  aarch64) arch=arm64 ;;
esac

# Node 26 links against libatomic, which a minimal Ubuntu image does not have.
if ! ldconfig -p | grep -q 'libatomic\.so\.1'; then
  apt-get update -qq
  apt-get install -y -qq libatomic1
fi

base=https://nodejs.org/dist/latest-v26.x
tmp=$(mktemp -d)
cd "$tmp"
curl -fsSL --retry 3 -o SHASUMS256.txt "$base/SHASUMS256.txt"
tarball=$(awk '{print $2}' SHASUMS256.txt | grep -E "^node-v26[.0-9]+-linux-$arch\.tar\.gz$")
curl -fsSL --retry 3 -o "$tarball" "$base/$tarball"
grep " $tarball\$" SHASUMS256.txt | sha256sum -c -

mkdir -p /opt/node26
tar -xzf "$tarball" -C /opt/node26 --strip-components=1
export PATH="/opt/node26/bin:$PATH"
npm install --global pnpm@12.31.0

# Make Node 26 the default over the image's older Node, wherever that is on PATH.
for tool in node npm npx pnpm; do
  for path in $(type -aP "$tool" | grep -v '^/opt/node26/' || true) "/usr/local/bin/$tool"; do
    ln -sfn "/opt/node26/bin/$tool" "$path"
  done
done
hash -r

# Playwright browsers and their system libraries (projects: Desktop Chrome and Mobile Safari).
npx --yes playwright@1.63.0 install --with-deps chromium webkit > /tmp/playwright-install.log 2>&1 &
browsers=$!

# Images from docker-compose.yml. The cache keeps pulled images, not running containers.
if ! docker info > /dev/null 2>&1; then
  dockerd > /tmp/dockerd-setup.log 2>&1 &
  for _ in $(seq 30); do docker info > /dev/null 2>&1 && break; sleep 1; done
fi
docker pull -q postgres:18
docker pull -q ghcr.io/payloadcms/vercel-blob-emulator@sha256:de008a4957723b7fd8b93c00fa7abec4d257b838927614bacf4a4c02b9f58b1d

wait "$browsers" || { tail -30 /tmp/playwright-install.log; exit 1; }

node --version
pnpm --version
docker images
