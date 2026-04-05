/**
 * RETRO SCI-FI GRAPHICS PRIMITIVES
 * ═══════════════════════════════════════════════════════════════════
 *
 * Reusable graphics functions for drawing retro-futuristic themed elements
 * All functions use Pixi Graphics API for 2D rendering
 */

const { Graphics } = require('pixi.js');

// ─── ROOM & STRUCTURE GRAPHICS ──────────────────────────────────────

/**
 * Draw a retro-styled room with rounded corners and beveled border
 * @param {Graphics} graphics - Pixi Graphics object
 * @param {number} x - Position X
 * @param {number} y - Position Y
 * @param {number} width - Room width
 * @param {number} height - Room height
 * @param {Object} colors - { fill, border, accent }
 * @param {number} cornerRadius - Corner radius (default 8)
 */
function drawRoom(graphics, x, y, width, height, colors, cornerRadius = 8) {
  // Outer border glow (for depth)
  graphics
    .setStrokeStyle({ width: 3, color: colors.border, alpha: 0.3 })
    .roundRect(x - 2, y - 2, width + 4, height + 4, cornerRadius)
    .stroke();

  // Main room fill
  graphics
    .fill({ color: colors.fill, alpha: 0.9 })
    .roundRect(x, y, width, height, cornerRadius)
    .fill();

  // Bright border (retro effect)
  graphics
    .setStrokeStyle({ width: 2, color: colors.border, alpha: 0.8 })
    .roundRect(x, y, width, height, cornerRadius)
    .stroke();

  return graphics;
}

/**
 * Draw a retro control panel with grid of buttons/lights
 * @param {Graphics} graphics - Pixi Graphics object
 * @param {number} x - Position X
 * @param {number} y - Position Y
 * @param {number} cols - Number of columns
 * @param {number} rows - Number of rows
 * @param {Object} colors - { panelColor, buttonColor, lightColor }
 */
function drawControlPanel(graphics, x, y, cols, rows, colors) {
  const buttonSize = 12;
  const spacing = 5;
  const panelWidth = cols * (buttonSize + spacing) + spacing * 2;
  const panelHeight = rows * (buttonSize + spacing) + spacing * 2;

  // Panel background
  graphics
    .fill({ color: colors.panelColor, alpha: 0.8 })
    .roundRect(x, y, panelWidth, panelHeight, 4)
    .fill();

  // Panel border
  graphics
    .setStrokeStyle({ width: 1, color: colors.buttonColor, alpha: 0.6 })
    .roundRect(x, y, panelWidth, panelHeight, 4)
    .stroke();

  // Draw buttons/lights
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const bx = x + spacing + col * (buttonSize + spacing);
      const by = y + spacing + row * (buttonSize + spacing);

      // Random on/off state
      const isOn = Math.random() > 0.5;
      const lightColor = isOn ? colors.lightColor : 0x333333;

      graphics
        .fill({ color: lightColor, alpha: isOn ? 0.9 : 0.4 })
        .circle(bx + buttonSize / 2, by + buttonSize / 2, buttonSize / 2)
        .fill();
    }
  }

  return graphics;
}

/**
 * Draw a glowing conduit/pipe with pulsing effect
 * @param {Graphics} graphics - Pixi Graphics object
 * @param {number} x1 - Start X
 * @param {number} y1 - Start Y
 * @param {number} x2 - End X
 * @param {number} y2 - End Y
 * @param {number} color - Glow color
 * @param {number} width - Pipe width
 * @param {number} glowIntensity - Glow intensity (0-1)
 */
function drawConduit(graphics, x1, y1, x2, y2, color, width = 6, glowIntensity = 0.7) {
  // Outer glow (faint)
  graphics
    .setStrokeStyle({ width: width * 2.5, color: color, alpha: glowIntensity * 0.3 })
    .moveTo(x1, y1)
    .lineTo(x2, y2)
    .stroke();

  // Middle glow
  graphics
    .setStrokeStyle({ width: width * 1.5, color: color, alpha: glowIntensity * 0.6 })
    .moveTo(x1, y1)
    .lineTo(x2, y2)
    .stroke();

  // Main conduit
  graphics
    .setStrokeStyle({ width: width, color: color, alpha: glowIntensity })
    .moveTo(x1, y1)
    .lineTo(x2, y2)
    .stroke();

  return graphics;
}

// ─── FURNITURE & EQUIPMENT ──────────────────────────────────────────

/**
 * Draw a CRT monitor (retro computer)
 * @param {Graphics} graphics - Pixi Graphics object
 * @param {number} x - Position X
 * @param {number} y - Position Y
 * @param {number} width - Monitor width
 * @param {number} height - Monitor height
 * @param {Object} colors - { frame, screen, scanline }
 */
function drawCRTMonitor(graphics, x, y, width, height, colors) {
  // Monitor frame
  graphics
    .fill({ color: colors.frame, alpha: 0.9 })
    .roundRect(x, y, width, height, 3)
    .fill();

  // Screen border
  graphics
    .setStrokeStyle({ width: 2, color: colors.scanline, alpha: 0.5 })
    .roundRect(x + 2, y + 2, width - 4, height - 8, 2)
    .stroke();

  // Screen glow
  const screenX = x + 3;
  const screenY = y + 3;
  const screenW = width - 6;
  const screenH = height - 10;

  graphics
    .fill({ color: colors.screen, alpha: 0.3 })
    .rect(screenX, screenY, screenW, screenH)
    .fill();

  // Scanlines effect
  for (let i = 0; i < screenH; i += 4) {
    graphics
      .setStrokeStyle({ width: 1, color: colors.scanline, alpha: 0.2 })
      .moveTo(screenX, screenY + i)
      .lineTo(screenX + screenW, screenY + i)
      .stroke();
  }

  return graphics;
}

/**
 * Draw a medical pod (rounded container with glow)
 * @param {Graphics} graphics - Pixi Graphics object
 * @param {number} x - Position X
 * @param {number} y - Position Y
 * @param {number} width - Pod width
 * @param {number} height - Pod height
 * @param {Object} colors - { body, glow }
 */
function drawMedicalPod(graphics, x, y, width, height, colors) {
  // Glow effect
  graphics
    .fill({ color: colors.glow, alpha: 0.2 })
    .ellipse(x + width / 2, y + height / 2, width / 2 + 3, height / 2 + 3)
    .fill();

  // Pod body
  graphics
    .fill({ color: colors.body, alpha: 0.9 })
    .ellipse(x + width / 2, y + height / 2, width / 2, height / 2)
    .fill();

  // Pod border
  graphics
    .setStrokeStyle({ width: 2, color: colors.glow, alpha: 0.7 })
    .ellipse(x + width / 2, y + height / 2, width / 2, height / 2)
    .stroke();

  // Center highlight
  graphics
    .fill({ color: colors.glow, alpha: 0.3 })
    .ellipse(x + width / 2, y + height / 2 - 2, width / 4, height / 6)
    .fill();

  return graphics;
}

/**
 * Draw a workbench/table
 * @param {Graphics} graphics - Pixi Graphics object
 * @param {number} x - Position X
 * @param {number} y - Position Y
 * @param {number} width - Table width
 * @param {number} height - Table height
 * @param {Object} colors - { surface, legs }
 */
function drawWorkbench(graphics, x, y, width, height, colors) {
  // Table surface
  graphics
    .fill({ color: colors.surface, alpha: 0.9 })
    .roundRect(x, y, width, height, 2)
    .fill();

  // Table border
  graphics
    .setStrokeStyle({ width: 1.5, color: colors.legs, alpha: 0.6 })
    .roundRect(x, y, width, height, 2)
    .stroke();

  // Legs
  const legWidth = 4;
  graphics
    .fill({ color: colors.legs, alpha: 0.7 })
    .rect(x + 6, y + height - 2, legWidth, 12)
    .fill();
  graphics
    .fill({ color: colors.legs, alpha: 0.7 })
    .rect(x + width - legWidth - 6, y + height - 2, legWidth, 12)
    .fill();

  return graphics;
}

/**
 * Draw a storage container (stacked boxes)
 * @param {Graphics} graphics - Pixi Graphics object
 * @param {number} x - Position X
 * @param {number} y - Position Y
 * @param {number} width - Container width
 * @param {number} height - Container height
 * @param {Object} colors - { box, label, border }
 * @param {number} stackCount - Number of boxes stacked
 */
function drawStorageContainer(graphics, x, y, width, height, colors, stackCount = 3) {
  const boxHeight = height / stackCount;

  for (let i = 0; i < stackCount; i++) {
    const boxY = y + i * boxHeight;

    // Box
    graphics
      .fill({ color: colors.box, alpha: 0.8 })
      .roundRect(x, boxY, width, boxHeight - 2, 2)
      .fill();

    // Box border
    graphics
      .setStrokeStyle({ width: 1, color: colors.border, alpha: 0.5 })
      .roundRect(x, boxY, width, boxHeight - 2, 2)
      .stroke();

    // Label bar (if space)
    if (boxHeight > 8) {
      graphics
        .fill({ color: colors.label, alpha: 0.6 })
        .rect(x + 2, boxY + 2, width - 4, 4)
        .fill();
    }
  }

  return graphics;
}

/**
 * Draw warning stripes (danger zones)
 * @param {Graphics} graphics - Pixi Graphics object
 * @param {number} x - Position X
 * @param {number} y - Position Y
 * @param {number} width - Strip width
 * @param {number} height - Strip height
 * @param {number} color1 - Stripe color 1
 * @param {number} color2 - Stripe color 2
 * @param {number} stripeWidth - Individual stripe width
 */
function drawWarningStripes(graphics, x, y, width, height, color1, color2, stripeWidth = 8) {
  let currentX = x;

  while (currentX < x + width) {
    graphics
      .fill({ color: color1, alpha: 0.7 })
      .rect(currentX, y, stripeWidth, height)
      .fill();
    currentX += stripeWidth;

    if (currentX < x + width) {
      graphics
        .fill({ color: color2, alpha: 0.7 })
        .rect(currentX, y, stripeWidth, height)
        .fill();
      currentX += stripeWidth;
    }
  }

  return graphics;
}

/**
 * Draw a glowing status light (circular indicator)
 * @param {Graphics} graphics - Pixi Graphics object
 * @param {number} x - Center X
 * @param {number} y - Center Y
 * @param {number} radius - Light radius
 * @param {number} color - Light color
 * @param {number} intensity - Glow intensity (0-1)
 */
function drawStatusLight(graphics, x, y, radius, color, intensity = 1) {
  // Glow
  graphics
    .fill({ color: color, alpha: intensity * 0.2 })
    .circle(x, y, radius * 1.8)
    .fill();

  // Main light
  graphics
    .fill({ color: color, alpha: intensity * 0.8 })
    .circle(x, y, radius)
    .fill();

  // Bright center
  graphics
    .fill({ color: 0xffffff, alpha: intensity * 0.5 })
    .circle(x, y, radius * 0.4)
    .fill();

  return graphics;
}

/**
 * Draw floor grid pattern (subtle background)
 * @param {Graphics} graphics - Pixi Graphics object
 * @param {number} x - Start X
 * @param {number} y - Start Y
 * @param {number} width - Grid width
 * @param {number} height - Grid height
 * @param {number} color - Grid color
 * @param {number} gridSize - Size of each grid cell
 */
function drawFloorGrid(graphics, x, y, width, height, color, gridSize = 40) {
  const alpha = 0.1;

  // Vertical lines
  for (let i = 0; i < Math.ceil(width / gridSize); i++) {
    const lineX = x + i * gridSize;
    graphics
      .setStrokeStyle({ width: 0.5, color: color, alpha: alpha })
      .moveTo(lineX, y)
      .lineTo(lineX, y + height)
      .stroke();
  }

  // Horizontal lines
  for (let i = 0; i < Math.ceil(height / gridSize); i++) {
    const lineY = y + i * gridSize;
    graphics
      .setStrokeStyle({ width: 0.5, color: color, alpha: alpha })
      .moveTo(x, lineY)
      .lineTo(x + width, lineY)
      .stroke();
  }

  return graphics;
}

module.exports = {
  // Room & structure
  drawRoom,
  drawControlPanel,
  drawConduit,

  // Furniture & equipment
  drawCRTMonitor,
  drawMedicalPod,
  drawWorkbench,
  drawStorageContainer,
  drawWarningStripes,
  drawStatusLight,

  // Background elements
  drawFloorGrid,
};
