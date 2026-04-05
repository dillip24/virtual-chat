/**
 * MAP GENERATOR - Space Station Layout
 * ═══════════════════════════════════════════════════════════════════
 *
 * Procedurally generates the space station map with:
 * - 6 themed sectors (Command, Science, Medical, Manufacturing, Storage, Common)
 * - 18 rooms total with furniture and decorations
 * - Corridor connections
 * - Collision walls
 *
 * All positions calculated to fit within 1600x1100 world
 */

const { SECTOR_COLORS } = require('./colors');

// ─── WORLD DIMENSIONS ────────────────────────────────────────────────
const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 1100;
const MAP_BORDER = 60;

// ─── MAIN SPINE (Central vertical corridor) ──────────────────────────
const SPINE = {
  x: 800,
  y: MAP_BORDER,
  width: 60,
  height: WORLD_HEIGHT - MAP_BORDER * 2,
};

// ─── SECTOR DEFINITIONS ──────────────────────────────────────────────
// Each sector defines its position and relative room layout

const SECTORS = {
  // TOP CENTER - Command Sector
  COMMAND: {
    name: 'Command Sector',
    key: 'COMMAND',
    x: 400,
    y: MAP_BORDER + 20,
    width: 800,
    height: 180,
    rooms: [
      {
        name: 'Bridge',
        x: 450,
        y: MAP_BORDER + 30,
        width: 400,
        height: 120,
        details: ['holodisplay', 'chairControl', 'radar'],
        purposes: '⚙️',
      },
      {
        name: 'AI Core',
        x: 900,
        y: MAP_BORDER + 30,
        width: 180,
        height: 120,
        details: ['serverRack', 'panel'],
        purposes: '💾',
      },
      {
        name: 'Comms Array',
        x: 1120,
        y: MAP_BORDER + 30,
        width: 160,
        height: 120,
        details: ['antenna', 'controlPanel'],
        purposes: '📡',
      },
    ],
  },

  // LEFT UPPER - Science Sector
  SCIENCE: {
    name: 'Science Sector',
    key: 'SCIENCE',
    x: MAP_BORDER + 20,
    y: 250,
    width: 280,
    height: 300,
    rooms: [
      {
        name: 'Research Lab',
        x: MAP_BORDER + 40,
        y: 270,
        width: 240,
        height: 160,
        details: ['crtMonitor', 'workbench', 'specimen'],
        purposes: '🧪',
      },
      {
        name: 'Observatory',
        x: MAP_BORDER + 40,
        y: 460,
        width: 240,
        height: 70,
        details: ['telescope', 'display'],
        purposes: '🔭',
      },
    ],
  },

  // RIGHT UPPER - Medical Sector
  MEDICAL: {
    name: 'Medical Sector',
    key: 'MEDICAL',
    x: WORLD_WIDTH - MAP_BORDER - 300,
    y: 250,
    width: 280,
    height: 300,
    rooms: [
      {
        name: 'Medbay',
        x: WORLD_WIDTH - MAP_BORDER - 280,
        y: 270,
        width: 240,
        height: 160,
        details: ['medicalPod', 'scanner', 'monitor'],
        purposes: '🏥',
      },
      {
        name: 'Stasis Chamber',
        x: WORLD_WIDTH - MAP_BORDER - 280,
        y: 460,
        width: 240,
        height: 70,
        details: ['cryoPod', 'control'],
        purposes: '❄️',
      },
    ],
  },

  // LEFT MIDDLE - Manufacturing Sector
  MANUFACTURING: {
    name: 'Manufacturing Sector',
    key: 'MANUFACTURING',
    x: MAP_BORDER + 20,
    y: 600,
    width: 280,
    height: 280,
    rooms: [
      {
        name: 'Fabrication Lab',
        x: MAP_BORDER + 40,
        y: 620,
        width: 240,
        height: 150,
        details: ['printer3d', 'cnc', 'tool'],
        purposes: '⚙️',
      },
      {
        name: 'Materials Workshop',
        x: MAP_BORDER + 40,
        y: 800,
        width: 240,
        height: 60,
        details: ['storage', 'bench'],
        purposes: '🔧',
      },
    ],
  },

  // RIGHT MIDDLE - Storage Sector
  STORAGE: {
    name: 'Storage Sector',
    key: 'STORAGE',
    x: WORLD_WIDTH - MAP_BORDER - 300,
    y: 600,
    width: 280,
    height: 280,
    rooms: [
      {
        name: 'Main Vault',
        x: WORLD_WIDTH - MAP_BORDER - 280,
        y: 620,
        width: 240,
        height: 150,
        details: ['container', 'shelf', 'warning'],
        purposes: '📦',
      },
      {
        name: 'Emergency Supplies',
        x: WORLD_WIDTH - MAP_BORDER - 280,
        y: 800,
        width: 240,
        height: 60,
        details: ['pod', 'gear'],
        purposes: '🆘',
      },
    ],
  },

  // BOTTOM CENTER - Common Area
  COMMON: {
    name: 'Common Area',
    key: 'COMMON',
    x: 300,
    y: WORLD_HEIGHT - MAP_BORDER - 180,
    width: 1000,
    height: 160,
    rooms: [
      {
        name: 'Lounge',
        x: 350,
        y: WORLD_HEIGHT - MAP_BORDER - 160,
        width: 400,
        height: 120,
        details: ['seat', 'table', 'bar'],
        purposes: '🍸',
      },
      {
        name: 'Hydroponics',
        x: 800,
        y: WORLD_HEIGHT - MAP_BORDER - 160,
        width: 400,
        height: 120,
        details: ['plant', 'light', 'grow'],
        purposes: '🌱',
      },
    ],
  },
};

// ─── CORRIDOR DEFINITIONS ────────────────────────────────────────────
// Connects sectors and defines pathways

function generateCorridors() {
  return [
    // Main spine (vertical, already defined)
    { x: SPINE.x, y: SPINE.y, width: SPINE.width, height: SPINE.height, type: 'spine' },

    // Left ring (connects left sectors)
    { x: MAP_BORDER + 20, y: 250, width: 20, height: 630, type: 'ring' },

    // Right ring (connects right sectors)
    { x: WORLD_WIDTH - MAP_BORDER - 40, y: 250, width: 20, height: 630, type: 'ring' },

    // Top connections
    { x: 400, y: 220, width: 400, height: 30, type: 'connection' },
    { x: 1080, y: 220, width: 60, height: 30, type: 'connection' },

    // Bottom connections
    { x: 300, y: WORLD_HEIGHT - MAP_BORDER - 200, width: 200, height: 40, type: 'connection' },
    { x: 700, y: WORLD_HEIGHT - MAP_BORDER - 200, width: 200, height: 40, type: 'connection' },
  ];
}

// ─── WALL DEFINITIONS ────────────────────────────────────────────────
// AABB collision rectangles for sector boundaries

function generateWalls() {
  const walls = [];

  // Command sector walls
  walls.push({ x: 400, y: MAP_BORDER + 20, w: 800, h: 6 }); // Top
  walls.push({ x: 400, y: MAP_BORDER + 194, w: 800, h: 6 }); // Bottom
  walls.push({ x: 400, y: MAP_BORDER + 20, w: 6, h: 174 }); // Left
  walls.push({ x: 1194, y: MAP_BORDER + 20, w: 6, h: 174 }); // Right

  // Science sector walls
  walls.push({ x: MAP_BORDER + 20, y: 250, w: 280, h: 6 }); // Top
  walls.push({ x: MAP_BORDER + 20, y: 584, w: 280, h: 6 }); // Bottom
  walls.push({ x: MAP_BORDER + 20, y: 250, w: 6, h: 334 }); // Left
  walls.push({ x: MAP_BORDER + 294, y: 250, w: 6, h: 334 }); // Right

  // Medical sector walls
  walls.push({ x: WORLD_WIDTH - MAP_BORDER - 300, y: 250, w: 280, h: 6 }); // Top
  walls.push({ x: WORLD_WIDTH - MAP_BORDER - 300, y: 584, w: 280, h: 6 }); // Bottom
  walls.push({ x: WORLD_WIDTH - MAP_BORDER - 300, y: 250, w: 6, h: 334 }); // Left
  walls.push({ x: WORLD_WIDTH - MAP_BORDER - 20, y: 250, w: 6, h: 334 }); // Right

  // Manufacturing sector walls
  walls.push({ x: MAP_BORDER + 20, y: 600, w: 280, h: 6 }); // Top
  walls.push({ x: MAP_BORDER + 20, y: 934, w: 280, h: 6 }); // Bottom
  walls.push({ x: MAP_BORDER + 20, y: 600, w: 6, h: 334 }); // Left
  walls.push({ x: MAP_BORDER + 294, y: 600, w: 6, h: 334 }); // Right

  // Storage sector walls
  walls.push({ x: WORLD_WIDTH - MAP_BORDER - 300, y: 600, w: 280, h: 6 }); // Top
  walls.push({ x: WORLD_WIDTH - MAP_BORDER - 300, y: 934, w: 280, h: 6 }); // Bottom
  walls.push({ x: WORLD_WIDTH - MAP_BORDER - 300, y: 600, w: 6, h: 334 }); // Left
  walls.push({ x: WORLD_WIDTH - MAP_BORDER - 20, y: 600, w: 6, h: 334 }); // Right

  // Common area walls
  walls.push({ x: 300, y: WORLD_HEIGHT - MAP_BORDER - 180, w: 1000, h: 6 }); // Top
  walls.push({ x: 300, y: WORLD_HEIGHT - MAP_BORDER - 60, w: 1000, h: 6 }); // Bottom
  walls.push({ x: 300, y: WORLD_HEIGHT - MAP_BORDER - 180, w: 6, h: 120 }); // Left
  walls.push({ x: 1294, y: WORLD_HEIGHT - MAP_BORDER - 180, w: 6, h: 120 }); // Right

  // Map border
  walls.push({ x: MAP_BORDER, y: MAP_BORDER, w: WORLD_WIDTH - MAP_BORDER * 2, h: 6 }); // Top
  walls.push({ x: MAP_BORDER, y: WORLD_HEIGHT - MAP_BORDER - 6, w: WORLD_WIDTH - MAP_BORDER * 2, h: 6 }); // Bottom
  walls.push({ x: MAP_BORDER, y: MAP_BORDER, w: 6, h: WORLD_HEIGHT - MAP_BORDER * 2 }); // Left
  walls.push({ x: WORLD_WIDTH - MAP_BORDER - 6, y: MAP_BORDER, w: 6, h: WORLD_HEIGHT - MAP_BORDER * 2 }); // Right

  return walls;
}

// ─── EXPORT ──────────────────────────────────────────────────────────

function generateMap() {
  return {
    world: {
      width: WORLD_WIDTH,
      height: WORLD_HEIGHT,
      border: MAP_BORDER,
    },
    sectors: SECTORS,
    corridors: generateCorridors(),
    walls: generateWalls(),
    spine: SPINE,
  };
}

module.exports = {
  SECTORS,
  generateMap,
  generateCorridors,
  generateWalls,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  MAP_BORDER,
  SPINE,
};
