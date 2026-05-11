#!/bin/bash

# OpenVSCode Server - Premium Setup Script for Mac
# Developed by Antigravity

echo "🚀 Starting Premium Setup for OpenVSCode Server..."

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install it first (v20+ recommended)."
    exit
fi

echo "📦 Installing dependencies..."
npm install

echo "🛡️ Setting up Gatekeeper (Multi-user Manager)..."
cd gatekeeper
npm install
npx prisma generate
cd ..

echo "🛠️ Compiling OpenVSCode Server..."
npm run compile

echo "🔌 Downloading built-in extensions..."
npm run download-builtin-extensions

echo "✨ Setup complete!"
echo "To start the multi-user system:"
echo "1. Start Postgres (e.g., via docker-compose up db -d)"
echo "2. Run: cd gatekeeper && npm run dev"
