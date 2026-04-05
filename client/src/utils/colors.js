/**
 * RETRO SCI-FI COLOR PALETTE SYSTEM
 * ═══════════════════════════════════════════════════════════════════
 *
 * Complete color scheme for the space station inspired by 70s-80s aesthetics
 * All colors organized by sector and purpose for easy theming
 */

// ─── RETRO 70s-80s BASE PALETTE ──────────────────────────────────────
const BASE_COLORS = {
  warmCream: 0xe8d4b8,
  tan: 0xc9a65f,
  rustOrange: 0xd2691e,
  deepNavy: 0x001a33,
  black: 0x0a0a0a,
  white: 0xffffff,
  metallicGray: 0x9a9a9a,
};

// ─── PRIMARY GLOW COLORS ─────────────────────────────────────────────
const GLOW_COLORS = {
  retroGreen: 0x00ff00,      // Classic CRT monitor green
  retroOrange: 0xff8000,     // Warm retro orange
  retroCyan: 0x00ffff,       // Electric cyan/teal
  retroMagenta: 0xff00ff,    // Retro arcade magenta
  teal: 0x008080,            // Ocean teal
  gold: 0xffd700,            // Warm gold accent
};

// ─── SECTOR COLOR SCHEMES (Each sector has primary, accent, dark) ────────
const SECTOR_COLORS = {
  COMMAND: {
    primary: 0x0a1f4d,       // Deep blue
    accent: 0xffd700,        // Gold
    glow: 0x4a90e2,          // Bright blue glow
    text: 0xfff8dc,          // Cream for contrast
    background: 0x051428,    // Very dark blue
  },

  SCIENCE: {
    primary: 0x1a4d7a,       // Science blue-gray
    accent: 0x00ff00,        // Retro green
    glow: 0x6b4fff,          // Electric purple
    text: 0x00ff00,          // Green text
    background: 0x0d2438,    // Dark blue-gray
  },

  MEDICAL: {
    primary: 0x1a4d3a,       // Medical teal
    accent: 0x00d9a3,        // Bright cyan-green
    glow: 0x00ff88,          // Medical green glow
    text: 0x00ffcc,          // Bright cyan text
    background: 0x0d2620,    // Dark teal
  },

  MANUFACTURING: {
    primary: 0x4d3a1a,       // Rust-brown
    accent: 0xff8000,        // Retro orange
    glow: 0xffaa00,          // Bright orange glow
    text: 0xffe4b5,          // Moccasin
    background: 0x2a1f0d,    // Dark brown
  },

  STORAGE: {
    primary: 0x505050,       // Gray
    accent: 0xff0000,        // Danger red
    glow: 0xff4444,          // Red warning glow
    text: 0xffffff,          // White
    background: 0x2a2a2a,    // Dark gray
  },

  COMMON: {
    primary: 0x2a3f5f,       // Neutral blue-gray
    accent: 0xffcc00,        // Warm yellow
    glow: 0xffdd44,          // Warm yellow glow
    text: 0xfff8dc,          // Cream
    background: 0x1a2a3f,    // Dark neutral
  },
};

// ─── ELEMENT COLORS (UI components) ──────────────────────────────────
const ELEMENT_COLORS = {
  // Room elements
  roomFill: 0x0a1a2a,
  roomBorder: 0x2a4a6a,
  wallStroke: 0x5a7a9a,

  // Effects
  activeLight: 0xffff00,
  inactiveLight: 0x333333,
  statusGood: 0x00ff00,
  statusWarning: 0xffaa00,
  statusCritical: 0xff0000,

  // UI
  playerNameBg: 0x000000,
  playerNameText: 0xffffff,
  proximityRing: 0x7ef7a0,
  chatBubbleBg: 0x1a3a2a,
  chatBubbleText: 0x7ef7a0,
};

// ─── ANIMATION COLORS (For pulsing, glowing effects) ──────────────────
const ANIMATION_COLORS = {
  pulseGreen: [0x00ff00, 0x00aa00],
  pulseOrange: [0xff8000, 0xcc6600],
  pulseCyan: [0x00ffff, 0x0099cc],
  pulseRed: [0xff0000, 0xcc0000],
  pulseYellow: [0xffcc00, 0xffaa00],
};

// ─── UTILITY FUNCTIONS ───────────────────────────────────────────────

/**
 * Get sector color scheme
 * @param {string} sectorName - Sector name (COMMAND, SCIENCE, etc.)
 * @returns {Object} Color scheme { primary, accent, glow, text, background }
 */
function getSectorColors(sectorName) {
  return SECTOR_COLORS[sectorName] || SECTOR_COLORS.COMMON;
}

/**
 * Interpolate between two colors (for gradients)
 * Useful for creating smooth transitions
 * @param {number} color1 - Hex color 1
 * @param {number} color2 - Hex color 2
 * @param {number} ratio - Blend ratio (0.0 to 1.0)
 * @returns {number} Blended hex color
 */
function blendColors(color1, color2, ratio) {
  const r1 = (color1 >> 16) & 255;
  const g1 = (color1 >> 8) & 255;
  const b1 = color1 & 255;

  const r2 = (color2 >> 16) & 255;
  const g2 = (color2 >> 8) & 255;
  const b2 = color2 & 255;

  const r = Math.round(r1 + (r2 - r1) * ratio);
  const g = Math.round(g1 + (g2 - g1) * ratio);
  const b = Math.round(b1 + (b2 - b1) * ratio);

  return (r << 16) | (g << 8) | b;
}

/**
 * Lighten a color by blending with white
 * @param {number} color - Hex color
 * @param {number} amount - Amount to lighten (0.0 to 1.0)
 * @returns {number} Lightened hex color
 */
function lighten(color, amount) {
  return blendColors(color, 0xffffff, amount);
}

/**
 * Darken a color by blending with black
 * @param {number} color - Hex color
 * @param {number} amount - Amount to darken (0.0 to 1.0)
 * @returns {number} Darkened hex color
 */
function darken(color, amount) {
  return blendColors(color, 0x000000, amount);
}

/**
 * Get animation pulse colors for smooth transitions
 * @param {string} colorType - Type of pulse (green, orange, cyan, red, yellow)
 * @param {number} phase - Animation phase (0.0 to 1.0)
 * @returns {number} Current frame color in pulse sequence
 */
function getPulseColor(colorType, phase) {
  const pulses = ANIMATION_COLORS[`pulse${colorType.charAt(0).toUpperCase() + colorType.slice(1)}`];
  if (!pulses) return GLOW_COLORS.retroGreen;

  const index = Math.floor(phase * 2) % 2;
  return pulses[index];
}

module.exports = {
  // Base exports
  BASE_COLORS,
  GLOW_COLORS,
  SECTOR_COLORS,
  ELEMENT_COLORS,
  ANIMATION_COLORS,

  // Utility functions
  getSectorColors,
  blendColors,
  lighten,
  darken,
  getPulseColor,
};
