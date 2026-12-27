#!/usr/bin/env bash
# macOS and Linux: bash setup.sh
set -euo pipefail
cd "$(dirname "$0")"
have() { command -v "$1" >/dev/null 2>&1; }

pkg() { # install a system package
  if have brew; then brew install "$1"
  elif have apt-get; then sudo apt-get update && sudo apt-get install -y "$1"
  elif have dnf; then sudo dnf install -y "$1"
  else echo "Please install $1 manually, then run this again."; exit 1; fi
}

if git --version >/dev/null 2>&1; then echo "OK   git"
elif [[ "$(uname)" == "Darwin" ]] && ! have brew; then
  xcode-select --install || true
  echo "Finish the installer window, then run this again."; exit 1
else pkg git; fi

node_ok() { have node && have npm && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ]; }
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if ! node_ok; then
  echo "Installing Node.js LTS with nvm"
  have curl || pkg curl
  [ -s "$NVM_DIR/nvm.sh" ] || curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
  set +u; . "$NVM_DIR/nvm.sh"; nvm install --lts; set -u
fi
echo "OK   node $(node -v)"

if have gitleaks; then echo "OK   gitleaks"
elif have brew; then brew install gitleaks
else echo "NOTE gitleaks not installed. Install it from its GitHub releases page."; fi

node setup.mjs
