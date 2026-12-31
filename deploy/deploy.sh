#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
site=shadcn
[[ $1 =~ ^[a-zA-Z0-9_][a-zA-Z0-9_.-]*@[a-zA-Z0-9_.-]+$ && $2 =~ ^[0-9]+$ ]] || exit 2
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
if [[ -n ${DEPLOY_SSH_PASSWORD:-} ]]; then
  printf '%s\n' '#!/bin/sh' 'printenv DEPLOY_SSH_PASSWORD' > "$tmp/ask"
  chmod 700 "$tmp/ask"
  export SSH_ASKPASS="$tmp/ask" SSH_ASKPASS_REQUIRE=force
fi
(unset DEPLOY_SSH_PASSWORD; VITE_API_URL=https://rengar-admin-api.rengarjs.cn VITE_BASE_URL=/ pnpm run build)
COPYFILE_DISABLE=1 tar -czf "$tmp/site.tgz" -C dist .
hash=$(shasum -a 256 "$tmp/site.tgz" | cut -d' ' -f1)
ssh -p "$2" "$1" "/usr/local/bin/rengar-install-site $site $hash" < "$tmp/site.tgz"
