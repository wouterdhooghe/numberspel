// Numberblocks configuratie en constanten

const NUMBERBLOCKS = {
  1: { color: '#FF0000', name: 'One' },      // Primair rood
  2: { color: '#FF8C00', name: 'Two' },      // Oranje
  3: { color: '#FFFF00', name: 'Three' },    // Geel
  4: { color: '#32CD32', name: 'Four' },     // Groen
  5: { color: '#4169E1', name: 'Five' },     // Blauw
  6: { color: '#663399', name: 'Six' },      // Donker paars
  7: { color: 'rainbow', name: 'Seven' },    // Regenboog (cycling)
  8: { color: '#FF1493', name: 'Eight' },    // Fel donker roze
  9: { color: '#808080', name: 'Nine' },     // Grijs
  10: { color: '#FFFFFF', name: 'Ten' },     // Wit
};

const SQUARE_NUMBERS = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121];

const CONFIG = {
  MIN_CELL_SIZE: 40,          // Minimum px voor touch targets
  GRID_GAP: 2,                // White line thickness
  TOOLBAR_HEIGHT: 130,        // Bottom toolbar (vast)
  TOOLBAR_WIDTH: 120,         // Right toolbar
  CONTROLS_HEIGHT: 50,        // Top controls bar
  DEFAULT_GRID_SIZE: 9,       // Start met 3x3 grid
  DEFAULT_NUMBER: 1,          // Start met Numberblock 1
  DISCRETE_RAINBOW: true,     // true = discrete kleuren, false = continue overgangen
  RAINBOW_CYCLE_DURATION: 70, // Seconden voor 1 volledige cyclus (7 = normaal, 70 = 10x trager)
};

// Helper functie voor image paths
function getNumberblockImage(num) {
  // Prioriteit: gebruik geüniformiseerde transparante bestanden waar mogelijk
  // Fallback: gebruik bestaande bestanden

  const transparentPng = `./assets/numbers_transparent_uniform/uniform_${num}.png`;
  const transparentJpg = `./assets/numbers_transparent_uniform/uniform_${num}.jpg`;

  // Numbers with transparent uniform versions:
  // 1-49: PNG format (but 8 and 9 are missing, use fallback)
  // 50-64: JPG format
  // 65-91: PNG format
  // 92-93: JPG format
  // 94: PNG format
  // 95-99: JPG format

  const jpgNumbers = [50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 92, 93, 95, 96, 97, 98, 99];
  const missingUniform = [8, 9]; // Numbers without uniform version

  // For 1-10, use fallback if uniform version is missing
  if (num <= 10 && missingUniform.includes(num)) {
    return `./assets/numberblocks/${num}.png`;
  }

  if (num <= 99) {
    if (jpgNumbers.includes(num)) {
      return transparentJpg;
    } else {
      return transparentPng;
    }
  } else if (num >= 11) {
    // Fallback to existing uniform JPG for numbers 100+
    return `./assets/numberblocks/${num}.jpg`;
  } else {
    // Fallback to original PNG for numbers 1-10 (though we have transparent versions)
    return `./assets/numberblocks/${num}.png`;
  }
}

// Challenge mode configuration
const CHALLENGE_CONFIG = {
  MIN_NUMBER: 2,                    // Minimum target number
  MAX_NUMBER: 134,                  // Maximum target number (highest image we have)
  SMALL_NUMBER_THRESHOLD: 20,       // Numbers below this are "small"
  SMALL_NUMBER_PROBABILITY: 0.7,    // 70% chance for small numbers
  SUCCESS_HIGHLIGHT_DURATION: 2000, // Time to show success feedback (ms)
};
