#!/bin/bash

# ═══════════════════════════════════════════════════════════════
# Virtual Cosmos - Quick Setup Script
# ═══════════════════════════════════════════════════════════════

echo "═══════════════════════════════════════════════════════════════"
echo "🌌 VIRTUAL COSMOS - QUICK SETUP"
echo "═══════════════════════════════════════════════════════════════"

# Color codes for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Setup Backend
echo -e "\n${BLUE}[1/3] Setting up Backend...${NC}"
cd server
echo "📦 Installing server dependencies..."
npm install

# Check if MongoDB is available
if command -v mongod &> /dev/null; then
    echo -e "${GREEN}✓ MongoDB found locally${NC}"
else
    echo -e "${YELLOW}⚠ MongoDB not found locally. Please install or use MongoDB Atlas.${NC}"
    echo "   See README.md for MongoDB setup instructions."
fi

cd ..

# Setup Frontend
echo -e "\n${BLUE}[2/3] Setting up Frontend...${NC}"
cd client
echo "📦 Installing client dependencies..."
npm install
cd ..

echo -e "\n${BLUE}[3/3] Configuration${NC}"
echo -e "${YELLOW}Make sure to:${NC}"
echo "   1. Start MongoDB (if using local): mongod"
echo "   2. Start Backend: cd server && npm start"
echo "   3. Start Frontend: cd client && npm run dev"
echo "   4. Open http://localhost:5173"

echo -e "\n${GREEN}═══════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
