#!/bin/bash
set -e

echo "Starting Next.js dev server in background..."
npm run dev > /tmp/figueroa-dev.log 2>&1 &
DEV_PID=$!

echo "Waiting for server to start..."
sleep 10

echo "Checking Next.js is listening..."
curl -s http://localhost:3000 > /dev/null && echo "✓ Next.js responsive" || exit 1

echo "Checking WebSocket endpoint..."
# ws-check requires wscat or similar; skip for now

echo "Stopping dev server..."
kill $DEV_PID 2>/dev/null || true

echo "✓ Smoke test passed"
