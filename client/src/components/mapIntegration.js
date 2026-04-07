/**
 * VIRTUALCOSMOS MAP INTEGRATION UTILITIES
 * ═══════════════════════════════════════════════════════════════════
 *
 * These functions replace the old map rendering functions in VirtualCosmosMap.jsx
 * Drop-in replacements that use the new beautiful retro-sci-fi graphics
 *
 * TO INTEGRATE:
 * 1. Add these imports to VirtualCosmosMap.jsx top:
 *    import mapIntegration from './mapIntegration';
 *
 * 2. At top of useEffect, add:
 *    const { ROOMS, WALLS, CORRIDORS } = mapIntegration.getMapData();
 *
 * 3. Replace buildRooms(g) call with:
 *    mapIntegration.buildRoomsNew(g, world);
 */

const { generateMap, SECTORS } = require('../utils/mapGenerator');
const { getSectorColors } = require('../utils/colors');
const Graphics = require('pixi.js').Graphics;
const { drawRoom, drawControlPanel, drawCRTMonitor, drawMedicalPod, drawWorkbench, drawStorageContainer, drawStatusLight, drawFloorGrid } = require('../utils/graphics');

let MAP_DATA = null;

/**
 * Get or generate map data once
 * @returns {Object} { ROOMS, WALLS, CORRIDORS, sectors }
 */
function getMapData() {
  if (!MAP_DATA) {
    const map = generateMap();
    const allRooms = [];
    const sectors = SECTORS;

    // Flatten sectors into ROOMS array for compatibility
    for (const [sectorKey, sector] of Object.entries(sectors)) {
      for (const room of sector.rooms) {
        allRooms.push({
          ...room,
          sectorKey: sectorKey,
          sectorColors: getSectorColors(sectorKey),
        });
      }
    }

    MAP_DATA = {
      ROOMS: allRooms,
      WALLS: map.walls,
      CORRIDORS: map.corridors,
      sectors: sectors,
      map: map,
    };
  }

  return MAP_DATA;
}

/**
 * Build beautiful new rooms using graphics primitives
 * Replaces the old buildRooms(g) function
 */
function buildRoomsNew(g, world) {
  const { ROOMS, sectors } = getMapData();

  // Group rooms by sector for rendering
  for (const [sectorKey, sector] of Object.entries(sectors)) {
    const sectorColors = getSectorColors(sectorKey);

    // Draw sector background container
    g.fill({ color: sectorColors.background, alpha: 0.4 });
    g.roundRect(sector.x - 5, sector.y - 5, sector.width + 10, sector.height + 10, 6);
    g.fill();

    // Draw each room in sector
    for (const room of sector.rooms) {
      // Draw room using new graphics primitives
      drawRoom(g, room.x, room.y, room.width, room.height, {
        fill: sectorColors.primary,
        border: sectorColors.accent,
        accent: sectorColors.glow,
      });

      // Draw room-specific details based on purpose
      drawRoomDetails(g, room, sectorColors);
    }

    // Draw sector label
    const sectorLabelStyle = new (require('pixi.js')).TextStyle({
      fill: sectorColors.accent,
      fontSize: 9,
      fontFamily: 'monospace',
      fontWeight: 'bold',
      alpha: 0.5,
    });
    const sectorLabel = new (require('pixi.js')).Text({
      text: sector.name,
      style: sectorLabelStyle,
    });
    sectorLabel.x = sector.x + sector.width / 2 - 40;
    sectorLabel.y = sector.y - 20;
    world.addChild(sectorLabel);
  }
}

/**
 * Draw room-specific details (furniture, equipment, etc.)
 */
function drawRoomDetails(g, room, colors) {
  const cx = room.x + room.width / 2;
  const cy = room.y + room.height / 2;

  // Render room-specific details based on purpose
  switch (room.purposes) {
    case '⚙️': // Command/Engineering
      drawControlPanel(g, room.x + 10, room.y + 10, 4, 3, {
        panelColor: colors.primary,
        buttonColor: colors.accent,
        lightColor: colors.glow,
      });
      break;

    case '🏥': // Medical
      drawMedicalPod(g, room.x + 20, room.y + 20, 60, 40, {
        body: colors.primary,
        glow: colors.accent,
      });
      break;

    case '🧪': // Lab
      drawCRTMonitor(g, room.x + 15, room.y + 15, 50, 35, {
        frame: colors.primary,
        screen: colors.accent,
        scanline: colors.glow,
      });
      break;

    case '📦': // Storage
      drawStorageContainer(g, room.x + 20, room.y + 20, room.width - 40, room.height - 40, {
        box: colors.primary,
        label: colors.accent,
        border: colors.glow,
      });
      break;

    case '🍸': // Lounge
      drawWorkbench(g, room.x + 20, room.y + 30, room.width - 40, 40, {
        surface: colors.primary,
        legs: colors.accent,
      });
      break;

    case '🌱': // Hydroponics
      // Draw plant-like shapes
      for (let i = 0; i < 4; i++) {
        drawStatusLight(g, room.x + 30 + i * 30, room.y + 50, 6, colors.accent, 0.7);
      }
      break;
  }

  // Draw status lights in corners
  drawStatusLight(g, room.x + 8, room.y + 8, 3, colors.glow, 0.6);
  drawStatusLight(g, room.x + room.width - 8, room.y + 8, 3, colors.glow, 0.6);
}

/**
 * Build corridors with new styling
 */
function buildCorridorsNew(g) {
  const { CORRIDORS } = getMapData();

  for (const c of CORRIDORS) {
    // Corridor base
    g.fill({ color: 0x1a2a3a, alpha: 0.6 });
    g.roundRect(c.x, c.y, c.w, c.h, 3);
    g.fill();

    // Border highlight
    g.setStrokeStyle({ width: 1.5, color: 0x3a5a7a, alpha: 0.4 });
    g.roundRect(c.x, c.y, c.w, c.h, 3);
    g.stroke();
  }
}

/**
 * Build floor with retro-sci-fi styling
 */
function buildFloorNew(g) {
  g.rect(0, 0, 1600, 1100).fill({ color: 0x0e141c });

  const { WALLS } = getMapData();

  // Grid floor
  g.setStrokeStyle({ width: 0.5, color: 0x1a2030 });
  for (let x = 0; x < 1600; x += 40) {
    g.moveTo(x, 0).lineTo(x, 1100).stroke();
  }
  for (let y = 0; y < 1100; y += 40) {
    g.moveTo(0, y).lineTo(1600, y).stroke();
  }

  // Central decorative glow
  g.setStrokeStyle({ width: 5, color: 0x2a3a4a });
  g.ellipse(800, 550, 760, 530).stroke();

  // Walls
  for (const w of WALLS) {
    if (w.w > 10 && w.h > 10) {
      g.fill({ color: 0x090c12 });
      g.rect(w.x, w.y, w.w, w.h);
      g.fill();
    }
  }
}

module.exports = {
  getMapData,
  buildRoomsNew,
  buildCorridorsNew,
  buildFloorNew,
};
