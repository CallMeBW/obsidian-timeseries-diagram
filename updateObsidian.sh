#!/bin/bash

set -e
source .env

docker build -t obsidian_plugin .
docker run --rm -v $(pwd):/usr/src/app obsidian_plugin npm run build
cp main.js "${VAULT_PATH}/.obsidian/plugins/${PLUGIN_NAME}/main.js"
cp manifest.json "${VAULT_PATH}/.obsidian/plugins/${PLUGIN_NAME}/manifest.json"

