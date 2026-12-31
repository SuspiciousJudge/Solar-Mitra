#!/bin/bash
set -e
cd ~/Solar-Mitra
echo "=== Pulling latest ==="
git pull origin main
echo "=== Installing deps ==="
npm install
echo "=== Building ==="
npm run build
echo "=== Restarting server ==="
pm2 restart solarmitra-api
sleep 3
if curl -sf http://localhost:5000/api/health > /dev/null; then
    echo "Deploy OK!"
else
    echo "FAILED! Logs:"
    pm2 logs solarmitra-api --lines 20
    exit 1
fi
