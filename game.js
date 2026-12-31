const firebaseConfig = {
  apiKey: "AIzaSyDutDmS8bUNP6D3IZL-_j5OwWFPmCbbNw8",
  authDomain: "garden-venture-2.firebaseapp.com",
  databaseURL: "https://garden-venture-2-default-rtdb.firebaseio.com",
  projectId: "garden-venture-2",
  storageBucket: "garden-venture-2.firebasestorage.app",
  messagingSenderId: "756618963660",
  appId: "1:756618963660:web:a8d5f86fb1d5b879fdf069",
  measurementId: "G-RKJJB8X8B8"
};

let db = null;
try {
  if (typeof firebase !== 'undefined') {
    if (!firebase.apps || !firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    db = firebase.database();
  }
} catch (e) {
  console.warn("Firebase Init Notice:", e);
}

function validPlayerId(id) { return typeof id === "string" && /^(?:GV2-[A-Z0-9]{4}-[A-Z0-9]{4}|[0-9]{8})$/i.test(id); }
function validPresence(id,p) { return validPlayerId(id) && p && p.online === true && p.playerId === id && Number.isFinite(p.level) && p.level >= 1; }
function getOrCreatePlayerId() {
  let pid = localStorage.getItem('gv2_playerId') || localStorage.getItem('playerId');
  if (!validPlayerId(pid)) {
    pid = Math.floor(10000000 + Math.random() * 90000000).toString();
    localStorage.setItem('gv2_playerId', pid);
  }
  return pid;
}

let myPlayerId = getOrCreatePlayerId();

const SEED_CATALOG = [
  { id: 'carrot', name: 'Carrot Seed', icon: '🥕', rarity: 'common', affinity: 'all', cost: 45, maxStock: 10, currentStock: 10, baseGrowTime: 8, baseSellPrice: 12, minKg: 20, baseMaxKg: 100, minM: 0.2, maxM: 0.8, isVine: false, fusionPower: 1 },
  { id: 'potato', name: 'Potato Seed', icon: '🥔', rarity: 'common', affinity: 'all', cost: 110, maxStock: 8, currentStock: 8, baseGrowTime: 14, baseSellPrice: 28, minKg: 20, baseMaxKg: 100, minM: 0.3, maxM: 1.0, isVine: false, fusionPower: 1 },
  { id: 'tomato', name: 'Tomato Seed', icon: '🍅', rarity: 'uncommon', affinity: 'all', cost: 280, maxStock: 6, currentStock: 6, baseGrowTime: 20, baseSellPrice: 75, minKg: 20, baseMaxKg: 100, minM: 0.5, maxM: 1.8, isVine: false, fusionPower: 2 },
  { id: 'glowshroom', name: 'Glowshroom Seed', icon: '🍄', rarity: 'uncommon', affinity: 'night', cost: 650, maxStock: 5, currentStock: 5, baseGrowTime: 25, baseSellPrice: 165, minKg: 20, baseMaxKg: 100, minM: 0.6, maxM: 2.2, isVine: false, fusionPower: 3 },
  { id: 'grape_vine', name: 'Grape Vine Seed', icon: '🍇', rarity: 'uncommon', affinity: 'all', cost: 1500, maxStock: 5, currentStock: 5, baseGrowTime: 35, baseSellPrice: 40, minKg: 15, baseMaxKg: 80, minM: 1.2, maxM: 3.0, isVine: true, produceIcon: '🍇', produceName: 'Grape Cluster', maxFruits: 3, fusionPower: 4 },
  { id: 'starfruit', name: 'Star Fruit Seed', icon: '⭐', rarity: 'rare', affinity: 'all', cost: 4500, maxStock: 4, currentStock: 4, baseGrowTime: 40, baseSellPrice: 850, minKg: 20, baseMaxKg: 100, minM: 1.0, maxM: 3.5, isVine: false, fusionPower: 6 },
  { id: 'watermelon_vine', name: 'Watermelon Vine', icon: '🍉', rarity: 'rare', affinity: 'all', cost: 12000, maxStock: 3, currentStock: 3, baseGrowTime: 55, baseSellPrice: 240, minKg: 25, baseMaxKg: 120, minM: 1.5, maxM: 4.5, isVine: true, produceIcon: '🍉', produceName: 'Giant Watermelon', maxFruits: 3, fusionPower: 7 },
  { id: 'sunflower', name: 'Sunflower Seed', icon: '🌻', rarity: 'legendary', affinity: 'day', cost: 55000, maxStock: 3, currentStock: 3, baseGrowTime: 60, baseSellPrice: 4800, minKg: 20, baseMaxKg: 100, minM: 1.0, maxM: 5.0, isVine: false, fusionPower: 9 },
  { id: 'nectarroot', name: 'Nectar Root Seed', icon: '🌸', rarity: 'legendary', affinity: 'all', cost: 85000, maxStock: 3, currentStock: 3, baseGrowTime: 70, baseSellPrice: 7200, minKg: 20, baseMaxKg: 100, minM: 2.0, maxM: 6.0, isVine: false, fusionPower: 10 },
  { id: 'strawberry', name: 'Strawberry Seed', icon: '🍓', rarity: 'astral', affinity: 'night', cost: 350000, maxStock: 2, currentStock: 2, baseGrowTime: 90, baseSellPrice: 19500, minKg: 20, baseMaxKg: 100, minM: 2.5, maxM: 8.0, isVine: false, fusionPower: 13 },
  { id: 'cosmic_rose', name: 'Cosmic Rose Seed', icon: '🌹', rarity: 'astral', affinity: 'night', cost: 850000, maxStock: 2, currentStock: 2, baseGrowTime: 100, baseSellPrice: 42000, minKg: 20, baseMaxKg: 100, minM: 1.0, maxM: 3.5, isVine: false, fusionPower: 15 },
  { id: 'singularity', name: 'Singularity Sprout Seed', icon: '🌌', rarity: 'transcendent', affinity: 'all', cost: 15000000, maxStock: 1, currentStock: 0, baseGrowTime: 120, baseSellPrice: 850000, minKg: 25, baseMaxKg: 120, minM: 3.0, maxM: 12.0, isVine: false, fusionPower: 22 },
  { id: 'celestial_moon', name: 'Celestial Moon Seed', icon: '🌙', rarity: 'transcendent', affinity: 'all', cost: 180000000, maxStock: 1, currentStock: 0, baseGrowTime: 150, baseSellPrice: 5800000, minKg: 30, baseMaxKg: 150, minM: 4.0, maxM: 15.0, isVine: true, produceIcon: '⭐', produceName: 'Celestial Star', maxFruits: 3, fusionPower: 25 }
];

const EVENT_SEED_CATALOG = [
  { id: 'paintroot', name: 'Paintroot Seed', icon: '🌱', rarity: 'event', affinity: 'all', cost: 125000, maxStock: 3, currentStock: 3, baseGrowTime: 65, baseSellPrice: 38000, minKg: 20, baseMaxKg: 100, minM: 0.5, maxM: 2.0, isVine: false, cssClass: 'plant-paintroot', isEventSeed: true, fusionPower: 8 },
  { id: 'splatterbloom', name: 'Splatterbloom Seed', icon: '🌸', rarity: 'event', affinity: 'all', cost: 450000, maxStock: 2, currentStock: 2, baseGrowTime: 85, baseSellPrice: 150000, minKg: 20, baseMaxKg: 100, minM: 1.0, maxM: 3.5, isVine: false, cssClass: 'plant-splatterbloom', isEventSeed: true, fusionPower: 10 },
  { id: 'holofern', name: 'Holofern Seed', icon: '🌿', rarity: 'event', affinity: 'all', cost: 18000000, maxStock: 1, currentStock: 0, baseGrowTime: 120, baseSellPrice: 11000000, minKg: 25, baseMaxKg: 120, minM: 2.0, maxM: 6.0, isVine: true, produceIcon: '🌿', produceName: 'Holofern Frond', maxFruits: 3, cssClass: 'plant-holofern', isEventSeed: true, fusionPower: 18 }
];

const OG_SEED_CATALOG = [
  { id: 'venturebloom', name: 'VentureBloom Seed', icon: '🌸', rarity: 'og', affinity: 'all', cost: 0, maxStock: 0, currentStock: 0, baseGrowTime: 45, baseSellPrice: 32000, minKg: 20, baseMaxKg: 100, minM: 0.5, maxM: 2.5, isVine: false, cssClass: 'plant-venturebloom', isOG: true, fusionPower: 12 }
];

const FUSION_SEED_CATALOG = [
  { id: 'berryblossom', name: 'BerryBlossom Seed', icon: '🌸', rarity: 'common', affinity: 'all', cost: 0, maxStock: 0, currentStock: 0, baseGrowTime: 30, baseSellPrice: 65, minKg: 20, baseMaxKg: 100, minM: 0.3, maxM: 1.0, isVine: false, isFusionSeed: true, fusionPower: 3 },
  { id: 'spore_mushroom', name: 'Spore Mushroom Seed', icon: '🍄', rarity: 'common', affinity: 'night', cost: 0, maxStock: 0, currentStock: 0, baseGrowTime: 38, baseSellPrice: 95, minKg: 20, baseMaxKg: 100, minM: 0.4, maxM: 1.2, isVine: false, isFusionSeed: true, fusionPower: 4 },
  { id: 'cococatus', name: 'CocoCatus', icon: '🌵', rarity: 'uncommon', affinity: 'all', cost: 0, maxStock: 0, currentStock: 0, baseGrowTime: 50, baseSellPrice: 65, minKg: 20, baseMaxKg: 100, minM: 0.6, maxM: 2.0, isVine: true, produceIcon: '🥥', produceName: 'Coconut', maxFruits: 3, isFusionSeed: true, fusionPower: 6 },
  { id: 'banana_pepper', name: 'Banana Pepper Seed', icon: '🍌🌶️', rarity: 'uncommon', affinity: 'all', cost: 0, maxStock: 0, currentStock: 0, baseGrowTime: 60, baseSellPrice: 420, minKg: 20, baseMaxKg: 100, minM: 0.5, maxM: 1.8, isVine: false, isFusionSeed: true, fusionPower: 7 },
  { id: 'cherrylime', name: 'CherryLime Seed', icon: '🍒', rarity: 'rare', affinity: 'all', cost: 0, maxStock: 0, currentStock: 0, baseGrowTime: 75, baseSellPrice: 1550, minKg: 20, baseMaxKg: 100, minM: 0.8, maxM: 2.8, isVine: false, isFusionSeed: true, fusionPower: 10 },
  { id: 'bubblebloom', name: 'BubbleBloom Seed', icon: '🫧', rarity: 'rare', affinity: 'all', cost: 0, maxStock: 0, currentStock: 0, baseGrowTime: 85, baseSellPrice: 2100, minKg: 20, baseMaxKg: 100, minM: 1.0, maxM: 3.2, isVine: false, isFusionSeed: true, fusionPower: 11 },
  { id: 'moonmelon', name: 'MoonMelon Seed', icon: '🌙', rarity: 'astral', affinity: 'night', cost: 0, maxStock: 0, currentStock: 0, baseGrowTime: 110, baseSellPrice: 38000, minKg: 25, baseMaxKg: 120, minM: 2.0, maxM: 6.5, isVine: true, produceIcon: '🍉', produceName: 'MoonMelon Slice', maxFruits: 3, isFusionSeed: true, cssClass: 'plant-moonmelon', fusionPower: 16 },
  { id: 'solarbloom', name: 'SolarBloom Seed', icon: '☀️', rarity: 'transcendent', affinity: 'day', cost: 0, maxStock: 0, currentStock: 0, baseGrowTime: 180, baseSellPrice: 7500000, minKg: 30, baseMaxKg: 150, minM: 3.5, maxM: 14.0, isVine: false, isFusionSeed: true, cssClass: 'plant-solarbloom', fusionPower: 25 }
];

const STREAK_SEED_CATALOG = [
  { id: 'streak_seed', name: 'Streak Seed', icon: '🔥', rarity: 'exclusive', affinity: 'all', cost: 0, maxStock: 0, currentStock: 0, baseGrowTime: 70, baseSellPrice: 125000, minKg: 20, baseMaxKg: 100, minM: 1.0, maxM: 4.0, isVine: false, isExclusive: true, cssClass: 'plant-streak-seed', fusionPower: 14 }
];

const FENCE_SKINS_CATALOG = [
  { id: 'twig-tangle', name: 'Twig Tangle', rarity: 'common', cost: 4500, maxStock: 1, currentStock: 1 },
  { id: 'garden-rail', name: 'Garden Rail', rarity: 'common', cost: 9500, maxStock: 1, currentStock: 1 },
  { id: 'bamboo-braid', name: 'Bamboo Braid', rarity: 'uncommon', cost: 48000, maxStock: 1, currentStock: 1 },
  { id: 'mossbound', name: 'Mossbound', rarity: 'uncommon', cost: 95000, maxStock: 1, currentStock: 1 },
  { id: 'vinebound', name: 'Vinebound', rarity: 'rare', cost: 420000, maxStock: 1, currentStock: 1 },
  { id: 'flowerwoven', name: 'Flowerwoven', rarity: 'rare', cost: 850000, maxStock: 1, currentStock: 1 },
  { id: 'paintsplashed', name: 'Paintsplashed', rarity: 'legendary', cost: 6500000, maxStock: 1, currentStock: 0 },
  { id: 'crystalwood', name: 'Crystalwood', rarity: 'legendary', cost: 18500000, maxStock: 1, currentStock: 0 },
  { id: 'stargrove', name: 'Stargrove', rarity: 'astral', cost: 85000000, maxStock: 1, currentStock: 0 },
  { id: 'moonroot', name: 'Moonroot', rarity: 'astral', cost: 225000000, maxStock: 1, currentStock: 0 },
  { id: 'holofoil-garden', name: 'Holofoil Garden', rarity: 'transcendent', cost: 850000000, maxStock: 1, currentStock: 0 },
  { id: 'prismatic-gate', name: 'Prismatic Gate', rarity: 'transcendent', cost: 2200000000, maxStock: 1, currentStock: 0 }
];

function getAllGameSeeds() {
  return [].concat(SEED_CATALOG, EVENT_SEED_CATALOG, OG_SEED_CATALOG, FUSION_SEED_CATALOG, STREAK_SEED_CATALOG).filter(Boolean);
}

function getRequiredCodexSeeds() {
  return SEED_CATALOG.filter(Boolean);
}

function getAllMasterIndexSeeds() {
  return [].concat(SEED_CATALOG, EVENT_SEED_CATALOG, FUSION_SEED_CATALOG, STREAK_SEED_CATALOG, OG_SEED_CATALOG).filter(Boolean);
}

function createDefaultGameState() {
  return {
    cash: 50,
    milestones: { since: Date.now(), founded: Date.now(), count: 0, earnings: 0, biggest: null, valuable: null },
    level: 1,
    xp: 0,
    rebirthLevel: 0,
    currentField: 0,
    maxFields: 5,
    unlockedFields: 1,
    selectedTool: 'plant',
    selectedSeedId: 'carrot',
    selectedVinePlotIndex: null,
    activeDrawerTab: 'seeds',
    currentFenceSkin: 'classic',
    ownedFenceSkins: ['classic'],
    isGv1Veteran: false,
    hasOgBadge: false,
    articularSkinActive: false,
    isDay: false,
    isDawn: true,
    isDusk: false,
    isPrismaticRain: false,
    weatherOverride: false,
    restockLuckMultiplier: 1.0,
    fuseLuckMultiplier: 1.0,
    cycleTimeLeft: 300,
    shopRefillTimeLeft: 180,
    bgmMuted: false,
    sfxMuted: false,
    lastDailyDealTime: 0,
    dailyStreak: 0,
    lastDailyClaimTime: 0,
    fusionTokens: 0,
    activeFusion: null,
    fuseSlots: [null, null, null, null],
    seedInventory: {
      carrot: 5, potato: 0, tomato: 0, glowshroom: 0, grape_vine: 0, starfruit: 0,
      watermelon_vine: 0, sunflower: 0, nectarroot: 0, strawberry: 0, cosmic_rose: 0,
      singularity: 0, celestial_moon: 0, paintroot: 0, splatterbloom: 0, holofern: 0,
      venturebloom: 0, berryblossom: 0, spore_mushroom: 0, cococatus: 0, banana_pepper: 0,
      cherrylime: 0, bubblebloom: 0, moonmelon: 0, solarbloom: 0, streak_seed: 0
    },
    produceInventory: [],
    codex: { carrot: { discovered: true, totalHarvested: 0 } },
    fusionCodex: {},
    holoCodex: {},
    fields: [],
    lastShopCycle: null
  };
}

let gameState = createDefaultGameState();
let isPlaytesterMode = false;
let playtesterActionPending = null;
let isAdminAuthenticated = false;

const FIELD_LEVEL_REQS = [1, 50, 150, 300, 1000];
const PLOTS_PER_FIELD = 9;

let currentBargainFee = 0, currentBargainBase = 0, currentBargainMultiplier = 1.0, currentBargainPayout = 0, isDailyDealActive = false;
let currentSkipTarget = null, lastSkipTime = 0, isOnline = false;
let sellQuantityState = { selectedCropGroup: null, quantityToSell: 1 };
let lastTickTime = Date.now();
let audioCtx = null, lofiTimer = null, chordIndex = 0, plotDomNodes = [];
let pendingTradeReq = null, currentTradeId = null, amIReady = false, myOfferedItems = [];
let serverTimeOffset = 0, timeSynced = false;
let currentPickerSlotIndex = 0;
let pendingStreakPlotIndex = null;
let expandedIndexCards = {};

function getServerTime() {
  return Date.now() + serverTimeOffset;
}

function mulberry32(a) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function el(id) {
  return document.getElementById(id);
}

function on(id, event, fn) {
  const target = el(id);
  if (target) {
    target.addEventListener(event, fn);
  }
}

const dayChords = [
  [261.63, 329.63, 392.00, 493.88],
  [220.00, 261.63, 329.63, 392.00],
  [174.61, 220.00, 261.63, 329.63],
  [196.00, 246.94, 293.66, 349.23]
];

const nightChords = [
  [261.63, 329.63, 392.00, 493.88, 587.33],
  [220.00, 261.63, 329.63, 392.00],
  [146.83, 220.00, 261.63, 349.23, 440.00],
  [174.61, 207.65, 261.63, 311.13, 392.00]
];

function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playSFX(type) {
  if (gameState.sfxMuted) return;
  try {
    initAudioContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;

    if (type === 'plant') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.12);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'harvest') {
      [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        gain.gain.setValueAtTime(0.12, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.22);
      });
    } else if (type === 'sell' || type === 'reward') {
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(987.77, now);
      osc2.frequency.setValueAtTime(1318.51, now + 0.06);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(audioCtx.destination);
      osc1.start(now);
      osc2.start(now + 0.06);
      osc1.stop(now + 0.3);
      osc2.stop(now + 0.3);
    } else if (type === 'fusionStart') {
      [180, 260, 390, 520, 780].forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now + i * 0.06);
        gain.gain.setValueAtTime(0.1, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.25);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.25);
      });
    } else if (type === 'fusionComplete') {
      [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.07);
        gain.gain.setValueAtTime(0.15, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.35);
      });
    } else if (type === 'shovel') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'mutate') {
      [587.33, 880.00, 1174.66, 1760.00].forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.05);
        gain.gain.setValueAtTime(0.14, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.3);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.3);
      });
    } else if (type === 'levelup' || type === 'rebirth') {
      [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(f, now + i * 0.08);
        gain.gain.setValueAtTime(0.12, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.4);
      });
    }
  } catch (e) {}
}

function playNextLofiChord() {
  if (gameState.bgmMuted || !audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const chordSet = gameState.isDay ? dayChords : nightChords;
    const chord = chordSet[chordIndex % chordSet.length];
    chordIndex = (chordIndex + 1) % chordSet.length;
    
    chord.forEach(f => {
      const osc = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(gameState.isDay ? 550 : 380, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gameState.isDay ? 0.035 : 0.025, now + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (gameState.isDay ? 3.2 : 4.5));
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + (gameState.isDay ? 3.2 : 4.5));
    });
  } catch (e) {}
}

function showToast(msg) {
  const toastContainer = el('toast-container');
  if (!toastContainer) return;
  const t = document.createElement('div');
  t.className = 'toast-msg';
  t.textContent = msg;
  toastContainer.appendChild(t);
  setTimeout(() => { t.remove(); }, 3500);
}

function openModal(m) {
  if (!m) return;
  m.classList.remove('hidden');
  const highest=Math.max(100, ...[...document.querySelectorAll('.modal.open')].filter(n=>n!==m).map(n=>Number(getComputedStyle(n).zIndex)||100));
  m.style.setProperty('z-index',String(highest+1),'important');
  void m.offsetWidth;
  m.classList.add('open');
}

function closeModal(m) {
  if (!m) return;
  m.classList.remove('open');
  setTimeout(() => {
    if (!m.classList.contains('open')) m.classList.add('hidden');
  }, 160);
}

function toggleDrawer(d) {
  if (!d) return;
  if (d.classList.contains('open')) closeDrawer(d);
  else openDrawer(d);
}

function openDrawer(d) {
  if (!d) return;
  d.classList.remove('hidden');
  void d.offsetWidth;
  d.classList.add('open');
  renderSeedDrawer();
}

function closeDrawer(d) {
  if (!d) return;
  d.classList.remove('open');
  setTimeout(() => {
    if (!d.classList.contains('open')) d.classList.add('hidden');
  }, 180);
}

function createFloatingText(x, y, text, color) {
  const particlesLayer = el('particles-layer') || document.body;
  const elem = document.createElement('div');
  elem.className = 'floating-text';
  elem.textContent = text;
  elem.style.left = `${Math.max(10, x - 30)}px`;
  elem.style.top = `${Math.max(10, y - 30)}px`;
  if (color) elem.style.color = color;
  particlesLayer.appendChild(elem);
  setTimeout(() => { elem.remove(); }, 950);
}

function formatCash(num) {
  if (!num || isNaN(num)) return '$0';
  const v = Number(num);
  if (v >= 1e12) return '$' + (v / 1e12).toFixed(2) + 'T';
  if (v >= 1e9) return '$' + (v / 1e9).toFixed(2) + 'B';
  if (v >= 1e6) return '$' + (v / 1e6).toFixed(2) + 'M';
  if (v >= 1e3) return '$' + (v / 1e3).toFixed(1) + 'k';
  return '$' + Math.floor(v).toLocaleString();
}

function formatKg(kg) {
  if (!kg || isNaN(kg)) return '0.0 kg';
  const v = Number(kg);
  if (v >= 1e9) return (v / 1e9).toFixed(1) + 'B kg';
  if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M kg';
  if (v >= 1e3) return (v / 1e3).toFixed(1) + 'k kg';
  return v.toFixed(1) + ' kg';
}

function formatMeters(m) {
  if (!m || isNaN(m)) return '0.0m';
  const v = Number(m);
  if (v >= 1000) return (v / 1000).toFixed(1) + 'km';
  return v.toFixed(1) + 'm';
}

function formatTime(s) {
  if (isNaN(s) || s <= 0) return '0s';
  s = Math.floor(s);
  const mins = Math.floor(s / 60);
  const hours = Math.floor(s / 3600);
  const days = Math.floor(s / 86400);

  if (days > 0) {
    const remHours = Math.floor((s % 86400) / 3600);
    return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
  }
  if (hours > 0) {
    const remMins = Math.floor((s % 3600) / 60);
    return remMins > 0 ? `${hours}h ${remMins}m` : `${hours}h`;
  }
  if (mins > 0) {
    const remSecs = s % 60;
    return remSecs > 0 ? `${mins}m ${remSecs}s` : `${mins}m`;
  }
  return `${s}s`;
}

function rollCropWeight(seed) {
  const rand = Math.random();
  let kg = 0;
  
  if (rand < 0.005) {
    const subRoll = (0.005 - rand) / 0.005;
    kg = 500 + Math.pow(subRoll, 1.8) * 1500 + Math.random() * 200;
  } else if (rand < 0.155) {
    const subRoll = (0.155 - rand) / 0.15;
    kg = 200 + subRoll * 299;
  } else {
    const minK = seed.minKg || 20;
    const maxK = seed.baseMaxKg || 100;
    kg = minK + Math.random() * (maxK - minK);
  }
  kg = Math.round(kg * 10) / 10;

  const baseM = (seed.minM || 0.3) + Math.random() * ((seed.maxM || 1.2) - (seed.minM || 0.3));
  let finalMeters = baseM;
  if (kg > 100) {
    finalMeters = baseM * Math.min(6, 1 + Math.log10(kg / 50));
  }
  finalMeters = Math.round(finalMeters * 10) / 10;

  return { rolledKg: kg, rolledMeters: finalMeters };
}

function calculateProduceEarnings(baseSellPrice, kg, isVine, isHolo, isRainBoosted = false) {
  const base = Number(baseSellPrice) || 12;
  const weight = Number(kg) || 20;
  let multiplier = 1;

  if (weight <= 100) {
    multiplier = (weight / 20) * 1.5;
  } else if (weight <= 200) {
    multiplier = 7.5 + Math.pow((weight - 100) / 100, 1.5) * 20;
  } else if (weight <= 500) {
    multiplier = 27.5 + Math.pow((weight - 200) / 300, 2) * 500;
  } else {
    const excess = (weight - 500) / 500;
    multiplier = 528 + Math.pow(excess + 1, 3.8) * 6000;
  }

  if (isVine) multiplier *= 0.4;
  let total = Math.round(base * multiplier);
  if (isHolo) total = Math.round(total * 4.0);
  if (isRainBoosted || gameState.isPrismaticRain) total = Math.round(total * 1.15);
  return Math.max(1, total);
}

function rollFruitStats(c) {
  const r = rollCropWeight(c);
  let finalTime = c.baseGrowTime * (1 + (r.rolledKg / (c.baseMaxKg || 100)) * 0.05);
  finalTime = Math.max(10, Math.round(finalTime));
  return { fruitKg: r.rolledKg, fruitGrowTime: finalTime, fruitMeters: r.rolledMeters };
}

function getGrowthMultiplier(crop) {
  if (!crop) return 1.0;
  if (gameState.isPrismaticRain) return 2.5;
  if (gameState.isNaturalRain) return 1.25;
  if (crop.affinity === 'night' && !gameState.isDay) return 2.0;
  if (crop.affinity === 'day' && gameState.isDay) return 2.0;
  return 1.0;
}

function getRequiredXP(level) {
  return Math.floor(100 * Math.pow(level, 1.15));
}

function addXP(amount) {
  gameState.xp += amount;
  let req = getRequiredXP(gameState.level);
  let leveledUp = false;
  
  while (gameState.xp >= req) {
    gameState.xp -= req;
    gameState.level++;
    req = getRequiredXP(gameState.level);
    leveledUp = true;
  }
  
  if (leveledUp) {
    playSFX('harvest');
    createFloatingText(window.innerWidth / 2, window.innerHeight / 2 - 50, `LEVEL UP! -> ${gameState.level} 🌟`, "#ffe082");
    showToast(`🌟 Level Up! You are now Level ${gameState.level}!`);
    if (isOnline && !isPlaytesterMode && db) {
      db.ref('players/' + myPlayerId).update({ level: gameState.level });
    }
  }
  updateHUD();
}

function getRebirthMultiplier() {
  let base = 1.0;
  if (gameState.rebirthLevel > 0) {
    base = 1.5 + (gameState.rebirthLevel - 1) * 1.0;
  }
  if (gameState.hasOgBadge) {
    base += 1.0;
  }
  return base;
}

function getRebirthRequirements(rank) {
  const r = rank !== undefined ? rank : gameState.rebirthLevel;
  const levelReq = 50 + r * 25;
  const cashReq = 500000000 * Math.pow(4, r);
  return { levelReq, cashReq };
}

function calculateCashYield(itemsArray) {
  let subtotal = 0;
  let hasOGSold = false;
  
  (itemsArray || []).forEach(item => {
    if (!item) return;
    subtotal += (item.value || 0);
    if (item.seedId === 'venturebloom' || item.isOG) {
      hasOGSold = true;
    }
  });

  if (hasOGSold && !gameState.hasOgBadge) {
    gameState.hasOgBadge = true;
    showToast("🏆 OG BADGE UNLOCKED! Permanent 1.0× Boost Added!");
    createFloatingText(window.innerWidth / 2, window.innerHeight / 2 - 40, "🏆 OG BADGE EARNED!", "#ffd700");
    playSFX('mutate');
  }

  const mult = getRebirthMultiplier();
  return Math.round(subtotal * mult);
}

function checkCodexCompletion() {
  const requiredSeeds = getRequiredCodexSeeds();
  let discoveredCount = 0;
  
  requiredSeeds.forEach(s => {
    if (gameState.codex[s.id] && gameState.codex[s.id].discovered) discoveredCount++;
  });
  
  if (discoveredCount >= requiredSeeds.length && !gameState.articularSkinActive) {
    gameState.articularSkinActive = true;
    updateFenceSkin();
    playSFX('harvest');
    createFloatingText(window.innerWidth / 2, window.innerHeight / 2, "🏆 CODEX COMPLETE! ARTISTIC PROMISE UNLOCKED! ✨", "#00e5ff");
    showToast("🏆 100% Codex Master! Artistic Promise Fence Skin Unlocked!");
  }
}

// A simple optional garden gift; no streak or missed-day penalty.
function openDailyRewardsModal(){renderDailyRewards();openModal(el('daily-rewards-modal'));}
function renderDailyRewards(){
 const wait=Math.max(0,86400000-(getServerTime()-(gameState.lastDailyClaimTime||0)));
 const b=el('btn-claim-daily-reward');if(b){b.disabled=wait>0;b.textContent=wait>0?'Next gift in '+formatTime(Math.ceil(wait/1000)):'Collect garden gift';}
}
function claimDailyReward(){
 if(getServerTime()-(gameState.lastDailyClaimTime||0)<86400000)return;
 gameState.cash+=500;gameState.seedInventory.carrot=(gameState.seedInventory.carrot||0)+3;
 gameState.lastDailyClaimTime=getServerTime();playSFX('reward');showToast('Garden gift: $500 and 3 carrot seeds');updateHUD();renderDailyRewards();saveGame();
}

let rbIndexFilter='all';
function recordHarvest(item) {
 const m=gameState.milestones; m.count++; const rec={name:item.name,kg:item.kg,value:item.value};
 if(!m.biggest || rec.kg>m.biggest.kg)m.biggest=rec;
 if(!m.valuable || rec.value>m.valuable.value)m.valuable=rec;
}
function renderMilestones(){
 const m=gameState.milestones, box=el('wr-milestones'); if(!box)return;
 const rows=[['Biggest harvest',m.biggest?m.biggest.name+' · '+formatKg(m.biggest.kg):'Not yet'],['Most valuable harvest',m.valuable?m.valuable.name+' · '+formatCash(m.valuable.value):'Not yet'],['Crops harvested',m.count],['Harvest sale earnings',formatCash(m.earnings)],['Garden founded',m.founded?new Date(m.founded).toLocaleDateString():'Before journal tracking'],['Tracking since',new Date(m.since).toLocaleDateString()]];
 box.replaceChildren(); for(const [label,value] of rows){const cell=document.createElement('div'); const a=document.createElement('small'),b=document.createElement('strong');a.textContent=label;b.textContent=value;cell.append(a,b);box.append(cell);}
}
function renderIndexCodex() {
 renderMilestones();
 const list=el('index-items-list'); if(!list)return;
 const normal=s=>!!(gameState.codex?.[s.id]?.discovered||gameState.fusionCodex?.[s.id]?.discovered||gameState.holoCodex?.[s.id]?.discovered);
 const holo=s=>!!gameState.holoCodex?.[s.id]?.discovered;
 const legacy=s=>!!(s.isEventSeed||s.isFusionSeed||s.isExclusive||s.isOG);
 const owned=s=>(gameState.seedInventory?.[s.id]||0)>0 || (gameState.produceInventory||[]).some(p=>p.seedId===s.id||p.id===s.id) || (gameState.fields||[]).some(f=>(Array.isArray(f)?f:(f?.plots||[])).some(p=>p?.crop?.id===s.id||p?.id===s.id));
 const required=getRequiredCodexSeeds();
 const seeds=getAllMasterIndexSeeds().filter(s=>!legacy(s)||s.isEventSeed||normal(s)||owned(s));
 const count=required.filter(s=>gameState.codex?.[s.id]?.discovered).length;
 const pct=Math.round(100*count/Math.max(1,required.length));
 el('codex-progress-fill').style.width=pct+'%';
 el('codex-progress-text').textContent=`${count} / ${required.length} standard plants discovered · ${pct}%`;
 const summary=el('index-summary');if(summary)summary.textContent=`${seeds.filter(normal).length} species discovered · ${seeds.filter(holo).length} holographic`;
 const rarity=el('index-rarity')?.value||'all';
 const shown=seeds.filter(s=>(rarity==='all'||s.rarity===rarity)&&(rbIndexFilter==='all'||(rbIndexFilter==='found'&&normal(s))||(rbIndexFilter==='holo'&&holo(s))||(rbIndexFilter==='legacy'&&legacy(s))));
 document.querySelectorAll('[data-index-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.indexFilter===rbIndexFilter)));
 list.className='rb-collection-grid';list.innerHTML='';
 if(!shown.length){list.innerHTML='<p class="rb-index-empty">Nothing here yet. Keep growing your garden to discover more plants.</p>';return;}
 for(const s of shown){
  const found=normal(s), shiny=holo(s), name=s.name.replace(/ Seed$/,'');
  const card=document.createElement('article');card.className='rb-plant-card wr-rarity-'+s.rarity+(found?' is-found':' is-locked');
  const detail=!!expandedIndexCards[s.id];
  card.innerHTML=`<button class="rb-plant-button" aria-expanded="${detail}" aria-label="${found?name:'Undiscovered '+s.rarity+' plant'}"><span class="rb-plant-art ${found?'':'rb-silhouette'}">${botanicalIcon(s.id)}</span><span class="rb-plant-name">${found?name:'Undiscovered'}</span><span class="rarity-tag rarity-${s.rarity}">${s.rarity}</span><span class="rb-plant-state">${found?'✓ Discovered':'Not discovered'}${shiny?' · Holo':''}${s.isEventSeed?' · Retired V2.0':''}</span></button><div class="rb-plant-detail" ${detail?'':'hidden'}><div>Normal <strong>${found?'Discovered':'Locked'}</strong></div><div>Holographic <strong>${shiny?'Discovered':'Locked'}</strong></div>${found?`<div>Harvested <strong>${gameState.codex?.[s.id]?.totalHarvested||0}</strong></div>`:''}</div>`;
  const btn=card.querySelector('button');btn.onclick=()=>{const open=!(expandedIndexCards[s.id]);expandedIndexCards[s.id]=open;btn.setAttribute('aria-expanded',String(open));card.querySelector('.rb-plant-detail').hidden=!open;};
  list.appendChild(card);
 }
}

function updateWeatherModalContent() {
  const modalBody = el('weather-modal-body');
  const modalTitle = el('weather-modal-title');
  if (!modalBody) return;

  let title = "☀️ Weather & Forecast";
  let desc = "";

  if (gameState.isPrismaticRain) {
    title = "🌧️ Prismatic Rain (Admin Triggered)";
    desc = `
      <div class="weather-info-box prismatic-box">
        <h3 class="prismatic-title">🌧️ Prismatic Aurora Storm</h3>
        <p><strong>2.5× Growth Speed</strong> applied to ALL farm plots!</p>
        <p><strong>15% Value Bonus</strong> on all crops harvested during rain!</p>
        <p><strong>5% Holographic Mutation Chance</strong> when planting seeds!</p>
        <p class="prismatic-flavor-text">Iridescent rainfall and shimmering light sweep across the garden.</p>
      </div>
    `;
  } else if (gameState.isNaturalRain) {
    title="🌧 Natural Rain";desc='<div class="weather-info-box"><h3>Gentle rainfall</h3><p>1.25× growth for all crops. Prismatic Rain remains admin-exclusive.</p></div>';
  } else if (gameState.isDawn) {
    title = "🌅 Dawn Twilight";
    desc = `
      <div class="weather-info-box">
        <h3>🌅 Morning Dawn</h3>
        <p>The sun is rising over your garden plots.</p>
        <p>Transition period between Night and Daytime cycles.</p>
      </div>
    `;
  } else if (gameState.isDusk) {
    title = "🌇 Dusk Sunset";
    desc = `
      <div class="weather-info-box">
        <h3>🌇 Evening Dusk</h3>
        <p>The sun is setting, casting a purple amber twilight over the fields.</p>
        <p>Transition period preparing for Nighttime affinity plants.</p>
      </div>
    `;
  } else if (gameState.isDay) {
    title = "☀️ Sunny Daytime";
    desc = `
      <div class="weather-info-box">
        <h3>☀️ Bright Sunlight</h3>
        <p><strong>2.0× Growth Speed</strong> boost for Day-affinity crops (Sunflower, SolarBloom)!</p>
        <p>Normal growth rate for All-affinity crops.</p>
      </div>
    `;
  } else {
    title = "🌙 Starry Nighttime";
    desc = `
      <div class="weather-info-box">
        <h3>🌙 Midnight Glow</h3>
        <p><strong>2.0× Growth Speed</strong> boost for Night-affinity crops (Glowshroom, Strawberry, Cosmic Rose, MoonMelon)!</p>
        <p>Prismatic Rain is an admin-exclusive weather event.</p>
      </div>
    `;
  }

  if (modalTitle) modalTitle.textContent = title;
  modalBody.innerHTML = desc;
}

function getGroupedProduce() {
  const g = {};
  (gameState.produceInventory || []).forEach(i => {
    if (!i || !i.name) return;
    const key = (i.isHolo ? `${i.name} (Holo)` : i.name) + (i.isOG ? ' (OG)' : '');
    if (!g[key]) {
      g[key] = { name: i.name, icon: i.icon || '🌱', isHolo: !!i.isHolo, isOG: !!i.isOG, seedId: i.seedId, items: [] };
    }
    g[key].items.push(i);
  });
  return Object.values(g);
}

function renderSellMainOptions() {
  const sellMainOptions = el('sell-main-options');
  const sellItemPicker = el('sell-item-picker');
  const sellQuantityPicker = el('sell-quantity-picker');
  const bargainNpcBox = el('bargain-npc-box');
  const sellAllPayoutText = el('sell-all-payout-text');

  el('btn-market-back')?.classList.add('hidden');
  if (sellMainOptions && sellItemPicker && sellQuantityPicker && bargainNpcBox) {
    sellMainOptions.classList.remove('hidden');
    sellItemPicker.classList.add('hidden');
    sellQuantityPicker.classList.add('hidden');
    bargainNpcBox.classList.add('hidden');
    
    const payout = calculateCashYield(gameState.produceInventory);
    const multText = ` (${getRebirthMultiplier().toFixed(1)}×)`;
    if (sellAllPayoutText) sellAllPayoutText.textContent = `Total: ${formatCash(payout)} (${gameState.produceInventory.length} items)${multText}`;
  }
}

function renderSellItemPicker() {
  const sellMainOptions = el('sell-main-options');
  const sellItemPicker = el('sell-item-picker');
  const sellQuantityPicker = el('sell-quantity-picker');
  const bargainNpcBox = el('bargain-npc-box');

  if (!sellItemPicker) return;
  if (sellMainOptions) sellMainOptions.classList.add('hidden');
  sellItemPicker.classList.remove('hidden');
  if (sellQuantityPicker) sellQuantityPicker.classList.add('hidden');
  if (bargainNpcBox) bargainNpcBox.classList.add('hidden');
  sellItemPicker.innerHTML = '';
  el('btn-market-back')?.classList.remove('hidden');
  
  getGroupedProduce().forEach(g => {
    const groupPayout = calculateCashYield(g.items);
    const holoPrefix = g.isHolo ? '✨ ' : '';
    const ogPrefix = g.isOG ? '🏆 ' : '';
    const c = document.createElement('div');
    c.className = 'btn-sell-option';
    c.innerHTML = `
      <span class="sell-opt-icon wr-market-art">${botanicalIcon(g.seedId||'carrot')}</span>
      <div class="sell-opt-text">
        <span class="opt-title">${ogPrefix}${holoPrefix}${g.name} (x${g.items.length})</span>
        <span class="opt-subtitle">${formatCash(groupPayout)}</span>
      </div>
      <button class="btn sell-qty-btn">${g.items.length > 1 ? 'Choose Qty' : `Sell 1`}</button>
    `;
    
    c.addEventListener('click', () => {
      if (g.items.length === 1) {
        const i = g.items[0];
        const singlePayout = calculateCashYield([i]);
        gameState.cash += singlePayout; gameState.milestones.earnings += singlePayout;
        const targetIndex = gameState.produceInventory.findIndex(x => x.id === i.id);
        gameState.produceInventory.splice(targetIndex, 1);
        playSFX('sell');
        createFloatingText(window.innerWidth / 2, window.innerHeight / 2, `+${formatCash(singlePayout)}! 💰`, "#ffd54f");
        updateHUD();
        saveGame();
        
        if (gameState.produceInventory.length === 0) closeModal(el('sell-modal'));
        else renderSellItemPicker();
      } else {
        sellQuantityState.selectedCropGroup = g;
        sellQuantityState.quantityToSell = 1;
        renderSellQuantityPicker();
      }
    });
    sellItemPicker.appendChild(c);
  });
}

function renderSellQuantityPicker() {
  const sellMainOptions = el('sell-main-options');
  const sellItemPicker = el('sell-item-picker');
  const sellQuantityPicker = el('sell-quantity-picker');
  const bargainNpcBox = el('bargain-npc-box');
  const qtyCropHeader = el('qty-crop-header');
  const qtyDisplayNum = el('qty-display-num');
  const qtyPayoutPreview = el('qty-payout-preview');

  if (sellMainOptions) sellMainOptions.classList.add('hidden');
  if (sellItemPicker) sellItemPicker.classList.add('hidden');
  if (sellQuantityPicker) sellQuantityPicker.classList.remove('hidden');
  if (bargainNpcBox) bargainNpcBox.classList.add('hidden');
  
  el('btn-market-back')?.classList.add('hidden');
  const g = sellQuantityState.selectedCropGroup;
  if (!g || g.items.length === 0) {
    renderSellItemPicker();
    return;
  }
  
  const holoPrefix = g.isHolo ? '✨ ' : '';
  const ogPrefix = g.isOG ? '🏆 ' : '';
  if(qtyCropHeader){qtyCropHeader.innerHTML='<span class="wr-quantity-art">'+botanicalIcon(g.seedId||'carrot')+'</span><strong></strong><small></small>';qtyCropHeader.querySelector('strong').textContent=ogPrefix+holoPrefix+g.name;qtyCropHeader.querySelector('small').textContent=g.items.length+' available';}
  el('qty-minus-btn').disabled=sellQuantityState.quantityToSell<=1;el('qty-plus-btn').disabled=sellQuantityState.quantityToSell>=g.items.length;
  if (qtyDisplayNum) qtyDisplayNum.textContent = sellQuantityState.quantityToSell;
  
  const itemsToSell = g.items.slice(0, sellQuantityState.quantityToSell);
  const p = calculateCashYield(itemsToSell);
  if (qtyPayoutPreview) qtyPayoutPreview.innerHTML='<small>Estimated harvest earnings</small><strong>'+formatCash(p)+'</strong>';
}

function renderBargainNpcView() {
  const sellMainOptions = el('sell-main-options');
  const sellItemPicker = el('sell-item-picker');
  const sellQuantityPicker = el('sell-quantity-picker');
  const bargainNpcBox = el('bargain-npc-box');
  const standardValEl = el('npc-standard-value');
  const projectedCashEl = el('npc-projected-cash');
  const feeEl = el('npc-bargain-fee');
  const dialogueEl = el('npc-dialogue-text');
  const offerTierEl = el('npc-offer-tier');
  const btnStart = el('btn-start-bargain');
  const btnAccept = el('btn-accept-bargain');
  const btnDecline = el('btn-decline-bargain');
  const dailyDealWrapper = el('daily-deal-wrapper');

  if (!bargainNpcBox) return;
  if (sellMainOptions) sellMainOptions.classList.add('hidden');
  if (sellItemPicker) sellItemPicker.classList.add('hidden');
  if (sellQuantityPicker) sellQuantityPicker.classList.add('hidden');
  bargainNpcBox.classList.remove('hidden');

  currentBargainBase = calculateCashYield(gameState.produceInventory);
  currentBargainFee = Math.max(20, Math.round(currentBargainBase * 0.05));
  currentBargainMultiplier = 1.0;
  currentBargainPayout = currentBargainBase;
  isDailyDealActive = false;

  if (standardValEl) standardValEl.textContent = formatCash(currentBargainBase);
  if (projectedCashEl) projectedCashEl.textContent = formatCash(currentBargainBase);
  if (feeEl) feeEl.textContent = `Fee: ${formatCash(currentBargainFee)}`;
  if (dialogueEl) dialogueEl.textContent = `"I can appraise your crops for market premiums."`;
  if (offerTierEl) offerTierEl.classList.add('hidden');
  
  if (btnStart) {
    btnStart.classList.remove('hidden');
    btnStart.disabled = (gameState.cash < currentBargainFee || gameState.produceInventory.length === 0);
  }
  if (btnAccept) btnAccept.classList.add('hidden');
  if (btnDecline) btnDecline.classList.add('hidden');
  if (dailyDealWrapper) dailyDealWrapper.classList.add('hidden');
}

function updateDailyDealTimer() {
  const TWELVE_HOURS = 12 * 60 * 60 * 1000;
  const now = Date.now();
  const lastUsed = gameState.lastDailyDealTime || 0;
  const elapsed = now - lastUsed;
  const btnDailyDeal = el('btn-daily-deal');
  const dailyDealCountdownText = el('daily-deal-countdown-text');

  if (lastUsed > 0 && elapsed < TWELVE_HOURS) {
    const remainingSeconds = Math.ceil((TWELVE_HOURS - elapsed) / 1000);
    if (btnDailyDeal) btnDailyDeal.disabled = true;
    if (dailyDealCountdownText) dailyDealCountdownText.textContent = `⏳ Next Deal: ${formatTime(remainingSeconds)}`;
  } else {
    if (btnDailyDeal) btnDailyDeal.disabled = false;
    if (dailyDealCountdownText) dailyDealCountdownText.textContent = `20× Boost Ready!`;
  }
}

function remainingGrowth(crop, target, duration) {
  if (!target || target.isReady) return 0;
  return Math.max(0, Math.ceil((100 - (Number(target.progress)||0)) * (Number(duration)||10) / (100 * getGrowthMultiplier(crop))));
}
function getSkipQuote() {
  const t=currentSkipTarget;if(!t)return null;
  const plot=gameState.fields[t.fieldIndex]?.[t.plotIndex];
  if(!plot?.crop || plot.crop!==t.crop)return null;
  const target=t.isFruit?plot.vineFruits?.[t.fruitIndex]:plot;
  if(!target)return null;
  const remaining=remainingGrowth(plot.crop,target,t.isFruit?target.growTime:plot.actualGrowTime);
  return {target,remaining,cost:Math.ceil(remaining*((plot.crop.baseSellPrice||10)*.1+11574))};
}
function refreshSkipModal(){
  const q=getSkipQuote(), btn=el('btn-confirm-skip');if(!btn)return;
  el('skip-time-left').textContent=q?.remaining?formatTime(q.remaining):'Ready!';
  btn.querySelector('.skip-btn-main').textContent=q?.remaining?'Skip Growth':'Already grown';
  btn.querySelector('.skip-btn-cost').textContent=q?.remaining?'Cost: '+formatCash(q.cost):'No payment needed';
  btn.disabled=!q?.remaining||gameState.cash<q.cost||Date.now()-lastSkipTime<3000;
}
function openSkipModal(pI,isF=false,fI=0){
  const plot=gameState.fields[gameState.currentField]?.[pI];if(!plot?.crop)return;
  currentSkipTarget={fieldIndex:gameState.currentField,plotIndex:pI,isFruit:isF,fruitIndex:fI,crop:plot.crop};
  refreshSkipModal();openModal(el('skip-timer-modal'));
}
function confirmGrowthSkip(){
  const q=getSkipQuote();if(!q?.remaining||gameState.cash<q.cost||Date.now()-lastSkipTime<3000){refreshSkipModal();return;}
  gameState.cash-=q.cost;q.target.progress=100;q.target.isReady=true;lastSkipTime=Date.now();
  closeModal(el('skip-timer-modal'));currentSkipTarget=null;updateHUD();renderPlots();
  if(el('vine-modal')?.classList.contains('open'))renderVineModalContent();
  playSFX('sell');saveGame();showToast('Growth completed!');
}

function openVineModal() {
  renderVineModalContent();
  openModal(el('vine-modal'));
}

function renderVineModalContent() {
  const vineModalTitle = el('vine-modal-title');
  const vineProduceList = el('vine-produce-list');
  const skipAllVineBtn = el('skip-all-vine-btn');
  if (gameState.selectedVinePlotIndex === null || !vineModalTitle || !vineProduceList) return;
  const p = gameState.fields[gameState.currentField][gameState.selectedVinePlotIndex];
  if (!p || !p.crop || !p.crop.isVine) return;
  
  vineModalTitle.textContent = `${p.crop.icon || '🍇'} ${(p.crop.name || 'Vine').replace(' Seed', '')}`;
  vineProduceList.innerHTML = '';
  let tC = 0;
  let fS = 0;

  (p.vineFruits || []).forEach((f, i) => {
    const sKg = f.rolledKg || p.crop.minKg || 20;
    const earn = calculateProduceEarnings(p.crop.baseSellPrice, sKg, true, p.isHoloMutated);
    const rS = Math.max(1, Math.ceil((100 - f.progress) / ((100 / (f.growTime || 10)) * getGrowthMultiplier(p.crop))));
    
    if (!f.isReady) {
      tC += Math.ceil(rS * ((p.crop.baseSellPrice * 0.1) + 11574));
      fS++;
    }

    const cd = document.createElement('div');
    cd.className = 'vine-produce-card';
    cd.innerHTML = `
      <div class="card-left-group">
        <div class="item-icon-badge">${f.icon || '🌿'}</div>
        <div class="item-details">
          <span class="vine-fruit-name">${f.name || 'Fruit'} #${i + 1}</span>
          <div class="vine-fruit-stats">
            ${f.isReady ? `<span>${formatKg(sKg)} • ${formatMeters(f.rolledMeters || 1.0)} • <strong>${formatCash(earn)}</strong></span>` : `<span>Growing (${Math.floor(f.progress)}%) • ~${formatKg(sKg * (f.progress / 100))}</span>`}
          </div>
        </div>
      </div>
      <div class="card-right-group">
        ${f.isReady ? `<button class="btn btn-vine-harvest">Harvest</button>` : `<button class="btn btn-vine-skip">Skip (${formatTime(rS)})</button>`}
      </div>
    `;

    if (f.isReady) {
      cd.querySelector('.btn-vine-harvest').addEventListener('click', () => {
        addXP(Math.ceil((p.crop.baseGrowTime * 1.5) / (p.crop.maxFruits || 3)));
        gameState.produceInventory.push({ id: Date.now() + Math.random(), seedId: p.crop.id, name: f.name, icon: f.icon, kg: sKg, meters: f.rolledMeters || 1.0, value: earn, isHolo: p.isHoloMutated });
        recordHarvest(gameState.produceInventory[gameState.produceInventory.length-1]);
        f.progress = 0;
        f.isReady = false;
        const rs = rollFruitStats(p.crop);
        f.rolledKg = rs.fruitKg;
        f.growTime = rs.fruitGrowTime;
        f.rolledMeters = rs.fruitMeters;
        playSFX('harvest');
        showToast(`🎒 Harvested ${f.icon}!`);
        updateHUD();
        renderVineModalContent();
        saveGame();
      });
    } else {
      cd.querySelector('.btn-vine-skip').addEventListener('click', () => openSkipModal(gameState.selectedVinePlotIndex, true, i));
    }
    vineProduceList.appendChild(cd);
  });

  if (skipAllVineBtn) {
    if (fS > 0) {
      skipAllVineBtn.textContent = `⏳ Skip All (${formatCash(tC)})`;
      skipAllVineBtn.disabled = gameState.cash < tC;
      skipAllVineBtn.onclick = () => {
        if (Date.now() - lastSkipTime < 3000) {
          showToast("⏳ Cooldown! Wait 3s.");
          return;
        }
        const liveCost=p.vineFruits.reduce((sum,f)=>sum+Math.ceil(remainingGrowth(p.crop,f,f.growTime)*(p.crop.baseSellPrice*.1+11574)),0);
        if (!liveCost)return;
        if (gameState.cash >= liveCost) {
          gameState.cash -= liveCost;
          lastSkipTime = Date.now();
          p.vineFruits.forEach(x => { x.progress = 100; x.isReady = true; });
          playSFX('sell');
          showToast(`⏳ Skipped all!`);
          updateHUD();
          renderVineModalContent();
          saveGame();
        } else {
          showToast("❌ Not enough money!");
        }
      };
    } else {
      skipAllVineBtn.textContent = `⏳ Skip All`;
      skipAllVineBtn.disabled = true;
      skipAllVineBtn.onclick = null;
    }
  }
}

function refreshVineTimers(){
 const plot=gameState.fields[gameState.currentField]?.[gameState.selectedVinePlotIndex];if(!plot?.crop?.isVine)return;
 const cards=[...el('vine-produce-list').children], fruits=plot.vineFruits||[];
 if(cards.length!==fruits.length || fruits.some((f,i)=>!!cards[i].querySelector('.btn-vine-harvest')!==!!f.isReady)){renderVineModalContent();return;}
 let total=0;
 fruits.forEach((f,i)=>{if(f.isReady)return;const r=remainingGrowth(plot.crop,f,f.growTime);total+=Math.ceil(r*(plot.crop.baseSellPrice*.1+11574));const card=cards[i];card.querySelector('.btn-vine-skip').textContent='Skip ('+formatTime(r)+')';card.querySelector('.vine-fruit-stats').textContent='Growing · '+formatTime(r)+' left';});
 const btn=el('skip-all-vine-btn');if(btn){btn.textContent=total?'Skip All ('+formatCash(total)+')':'Skip All';btn.disabled=!total||gameState.cash<total||Date.now()-lastSkipTime<3000;}
}

function refreshDecorReward(){
 const required=getRequiredCodexSeeds(), count=required.filter(s=>gameState.codex[s.id]?.discovered).length;
 const b=el('articular-skin-toggle-btn'), t=el('wr-reward-progress');if(t)t.textContent=count+' / '+required.length+' species discovered';
 if(b)b.textContent=count<required.length?'Open Plant Index':gameState.articularSkinActive?'Unequip fence':'Equip fence';
}
function renderSettingsAudio(){for(const [id,key,label] of [['wr-music-toggle','bgmMuted','Lo-fi music'],['wr-sfx-toggle','sfxMuted','Garden sounds']]){const b=el(id);if(b){b.textContent=label+' · '+(gameState[key]?'Off':'On');b.setAttribute('aria-pressed',String(!gameState[key]));}}}
function renderDecorShop() {
  const fenceSkinsList = el('fence-skins-list');
  if (!fenceSkinsList) return;
  fenceSkinsList.innerHTML = '';
  
  FENCE_SKINS_CATALOG.forEach(skin => {
    const isOwned = gameState.ownedFenceSkins.includes(skin.id);
    const isEquipped = (gameState.currentFenceSkin === skin.id && !gameState.articularSkinActive);
    const isStocked = skin.currentStock > 0;
    const canAfford = (gameState.cash >= skin.cost);
    
    const card = document.createElement('div');
    card.className = 'fence-skin-card';
    
    let btnText = 'Buy';
    let btnClass = 'btn-buy';
    
    if (isEquipped) {
      btnText = 'Equipped';
      btnClass = 'btn-buy stocked';
    } else if (isOwned) {
      btnText = 'Equip';
      btnClass = 'btn-buy';
    } else if (!isStocked) {
      btnText = 'Out of Stock';
      btnClass = 'btn-buy stocked';
    } else if (!canAfford) {
      btnClass = 'btn-buy unaffordable';
    }
    
    card.innerHTML = `
      <div class="fence-preview-box fence-skin-${skin.id}">
        <div class="fence-post corner-left"></div>
        <div class="fence-rail mid-rail"></div>
        <div class="fence-post corner-right"></div>
      </div>
      <div class="item-info">
        <div class="fence-item-name">${skin.name}</div>
        <span class="rarity-tag rarity-${skin.rarity}">${skin.rarity}</span>
        <div class="fence-item-meta">${isOwned ? 'Owned' : `${formatCash(skin.cost)} • Stock: ${skin.currentStock}`}</div>
      </div>
      <button class="${btnClass}" ${((!isOwned && (!canAfford || !isStocked)) || isEquipped) ? 'disabled' : ''}>${btnText}</button>
    `;
    
    card.querySelector('button').addEventListener('click', () => {
      if (isEquipped) return;
      if (isOwned) {
        gameState.currentFenceSkin = skin.id;
        gameState.articularSkinActive = false;
        updateFenceSkin();
        renderDecorShop();
        showToast(`🪵 Equipped ${skin.name}!`);
        saveGame();
      } else if (canAfford && isStocked) {
        if (isOnline && db) {
          const skinStockRef = db.ref('shopStock/fences/' + skin.id);
          skinStockRef.transaction(current => {
            if (current === null || current <= 0) return 0;
            return current - 1;
          }, (err, committed) => {
            if (committed) {
              gameState.cash -= skin.cost;
              gameState.ownedFenceSkins.push(skin.id);
              gameState.currentFenceSkin = skin.id;
              gameState.articularSkinActive = false;
              playSFX('sell');
              updateHUD();
              updateFenceSkin();
              renderDecorShop();
              showToast(`🪵 Purchased ${skin.name}!`);
              saveGame();
            } else {
              showToast("❌ Item sold out!");
            }
          });
        } else {
          gameState.cash -= skin.cost;
          skin.currentStock--;
          gameState.ownedFenceSkins.push(skin.id);
          gameState.currentFenceSkin = skin.id;
          gameState.articularSkinActive = false;
          playSFX('sell');
          updateHUD();
          updateFenceSkin();
          renderDecorShop();
          showToast(`🪵 Purchased ${skin.name}!`);
          saveGame();
        }
      }
    });
    
    fenceSkinsList.appendChild(card);
  });
}

function renderRebirthModal() {
  const reqs = getRebirthRequirements();
  const currentMult = getRebirthMultiplier();
  const nextRank = gameState.rebirthLevel + 1;
  const nextBaseMult = 1.5 + (nextRank - 1) * 1.0;
  const nextTotalMult = gameState.hasOgBadge ? (nextBaseMult + 1.0) : nextBaseMult;

  const rebirthRankDisplay = el('rebirth-rank-display');
  const rebirthMultDisplay = el('rebirth-mult-display');
  const rebirthReqLevel = el('rebirth-req-level');
  const rebirthReqCash = el('rebirth-req-cash');
  const rebirthLevelBar = el('rebirth-level-bar');
  const rebirthCashBar = el('rebirth-cash-bar');
  const btnDoRebirth = el('btn-do-rebirth');
  const rebirthBtnSub = el('rebirth-btn-sub');

  if (rebirthRankDisplay) rebirthRankDisplay.textContent = `Rank ${gameState.rebirthLevel}`;
  if (rebirthMultDisplay) rebirthMultDisplay.textContent = `${currentMult.toFixed(1)}×`;
  if (rebirthReqLevel) rebirthReqLevel.textContent = `Level ${reqs.levelReq}`;
  if (rebirthReqCash) rebirthReqCash.textContent = formatCash(reqs.cashReq);

  const levelPct = Math.min(100, Math.floor((gameState.level / reqs.levelReq) * 100));
  const cashPct = Math.min(100, Math.floor((gameState.cash / reqs.cashReq) * 100));

  if (rebirthLevelBar) rebirthLevelBar.style.width = `${levelPct}%`;
  if (rebirthCashBar) rebirthCashBar.style.width = `${cashPct}%`;

  const canRebirth = gameState.level >= reqs.levelReq && gameState.cash >= reqs.cashReq;
  if (btnDoRebirth) {
    btnDoRebirth.disabled = !canRebirth;
    const titleEl = btnDoRebirth.querySelector('.rebirth-btn-title');
    if (titleEl) titleEl.textContent = `Ascend to Rebirth ${nextRank}`;
  }
  if (rebirthBtnSub) {
    rebirthBtnSub.textContent = canRebirth ? `Click to Ascend (${nextTotalMult.toFixed(1)}× Boost)` : `${levelPct}% Level • ${cashPct}% Cash`;
  }
}

function sendTradeRequest(targetId) {
  if (!isOnline || isPlaytesterMode || !db) {
    showToast(isPlaytesterMode ? "❌ Disabled in Playtester Mode." : "❌ Offline mode.");
    return;
  }
  targetId = String(targetId || '').trim().toUpperCase();
  if (!validPlayerId(targetId) || targetId === myPlayerId) { showToast('Enter a valid friend ID.'); return; }
  const target = db.ref('players/' + targetId);
  target.once('value').then(snap => {
    const p = snap.val();
    if (!validPresence(targetId,p) || p.inTrade) { showToast('That gardener is unavailable.'); return; }
    return target.child('tradeRequest').set({from: myPlayerId, timestamp: getServerTime()}).then(() => showToast(`Trade request sent to: ${targetId}`));
  }).catch(() => showToast('Could not send trade request. Try again.'));
}

function renderTradeSlots(myItems, partnerItems) {
  const myTradeSlots = el('my-trade-slots');
  const theirTradeSlots = el('their-trade-slots');
  if (!myTradeSlots || !theirTradeSlots) return;
  myTradeSlots.innerHTML = '';
  theirTradeSlots.innerHTML = '';

  for (let i = 0; i < 9; i++) {
    const mySlot = document.createElement('div');
    if (myItems && myItems[i]) {
      const item = myItems[i];
      mySlot.className = 'trade-slot filled';
      mySlot.innerHTML = `
        <span class="trade-slot-icon">${item.icon || '🌱'}</span>
        <span class="trade-slot-name">${item.name || 'Item'}</span>
        ${item.type === 'produce' ? `<span class="trade-slot-kg">${formatKg(item.kg)}</span>` : ''}
      `;
      if (!amIReady) {
        const rmBtn = document.createElement('button');
        rmBtn.className = 'trade-slot-remove-btn';
        rmBtn.textContent = '✕';
        rmBtn.onclick = (e) => {
          e.stopPropagation();
          myOfferedItems.splice(i, 1);
          const isP1 = currentTradeId && currentTradeId.startsWith(myPlayerId + '_');
          if (db) db.ref('trades/' + currentTradeId + (isP1 ? '/p1Items' : '/p2Items')).set(myOfferedItems);
        };
        mySlot.appendChild(rmBtn);
      }
    } else {
      mySlot.className = 'trade-slot';
    }
    myTradeSlots.appendChild(mySlot);

    const theirSlot = document.createElement('div');
    if (partnerItems && partnerItems[i]) {
      const item = partnerItems[i];
      theirSlot.className = 'trade-slot filled';
      theirSlot.innerHTML = `
        <span class="trade-slot-icon">${item.icon || '🌱'}</span>
        <span class="trade-slot-name">${item.name || 'Item'}</span>
        ${item.type === 'produce' ? `<span class="trade-slot-kg">${formatKg(item.kg)}</span>` : ''}
      `;
    } else {
      theirSlot.className = 'trade-slot';
    }
    theirTradeSlots.appendChild(theirSlot);
  }
}

function renderTradeBackpack(tab = 'seeds') {
  const tradeTabSeeds = el('trade-tab-seeds');
  const tradeTabProduce = el('trade-tab-produce');
  const tradePickerList = el('trade-picker-list');
  if (!tradeTabSeeds || !tradeTabProduce || !tradePickerList) return;
  tradeTabSeeds.classList.toggle('active', tab === 'seeds');
  tradeTabProduce.classList.toggle('active', tab === 'produce');
  tradePickerList.innerHTML = '';

  if (tab === 'seeds') {
    const allSeeds = getAllGameSeeds();
    allSeeds.forEach(s => {
      if (!s || s.isOG) return;
      const qty = gameState.seedInventory[s.id] || 0;
      if (qty > 0) {
        const card = document.createElement('div');
        card.className = 'trade-picker-row';
        card.innerHTML = `<span class="trade-picker-title">${s.icon} ${s.name} (x${qty})</span> <button class="btn btn-trade-add">Add</button>`;
        card.querySelector('button').onclick = () => {
          if (amIReady) return;
          if (myOfferedItems.length >= 9) {
            showToast("❌ Trade box is full!");
            return;
          }
          myOfferedItems.push({ type: 'seed', seedId: s.id, name: s.name, icon: s.icon });
          const isP1 = currentTradeId && currentTradeId.startsWith(myPlayerId + '_');
          if (db) db.ref('trades/' + currentTradeId + (isP1 ? '/p1Items' : '/p2Items')).set(myOfferedItems);
          closeModal(el('trade-backpack-modal'));
        };
        tradePickerList.appendChild(card);
      }
    });
  } else {
    gameState.produceInventory.forEach(item => {
      if (!item) return;
      const card = document.createElement('div');
      card.className = 'trade-picker-row';
      card.innerHTML = `<span class="trade-picker-title">${item.icon || '🌱'} ${item.name || 'Produce'} (${formatCash(item.value)})</span> <button class="btn btn-trade-add">Add</button>`;
      card.querySelector('button').onclick = () => {
        if (amIReady) return;
        if (myOfferedItems.length >= 9) {
          showToast("❌ Trade box is full!");
          return;
        }
        myOfferedItems.push({ type: 'produce', id: item.id, seedId: item.seedId, name: item.name, icon: item.icon, kg: item.kg, meters: item.meters, value: item.value, isHolo: item.isHolo });
        const isP1 = currentTradeId && currentTradeId.startsWith(myPlayerId + '_');
        if (db) db.ref('trades/' + currentTradeId + (isP1 ? '/p1Items' : '/p2Items')).set(myOfferedItems);
        closeModal(el('trade-backpack-modal'));
      };
      tradePickerList.appendChild(card);
    });
  }
}

function buySeedItem(seed) {
  if (!seed || !SEED_CATALOG.some(s=>s.id===seed.id)) { showToast("This seed is retired from the shop."); return; }
  if (gameState.cash < seed.cost) {
    showToast("❌ Not enough cash!");
    return;
  }
  if (seed.currentStock <= 0) {
    showToast("❌ Seed out of stock!");
    return;
  }

  if (isOnline && db) {
    const seedStockRef = db.ref('shopStock/seeds/' + seed.id);
    seedStockRef.transaction(currentStock => {
      if (currentStock === null || currentStock <= 0) {
        return undefined;
      }
      return currentStock - 1;
    }, (error, committed) => {
      if (committed) {
        gameState.cash -= seed.cost;
        gameState.seedInventory[seed.id] = (gameState.seedInventory[seed.id] || 0) + 1;
        playSFX('sell');
        updateHUD();
        saveGame();
      } else {
        showToast("❌ Item was just bought out!");
      }
    });
  } else {
    gameState.cash -= seed.cost;
    seed.currentStock--;
    gameState.seedInventory[seed.id] = (gameState.seedInventory[seed.id] || 0) + 1;
    playSFX('sell');
    updateHUD();
    renderShopItems();
    saveGame();
  }
}

function calculateStockForCycle(cycleIndex, luckMult = 1.0) {
  const rng = mulberry32(cycleIndex);
  const stockMap = { seeds: {}, eventSeeds: {}, fences: {} };

  SEED_CATALOG.forEach(s => {
    let baseChance = 1.0;
    if (s.rarity === 'uncommon') baseChance = 0.75;
    else if (s.rarity === 'rare') baseChance = 0.50;
    else if (s.rarity === 'legendary') baseChance = 0.05;
    else if (s.id === 'strawberry') baseChance = 0.03;
    else if (s.id === 'cosmic_rose') baseChance = 0.01;
    else if (s.id === 'singularity') baseChance = 0.003;
    else if (s.id === 'celestial_moon') baseChance = 0.001;

    let adjustedChance = Math.min(1.0, baseChance * luckMult);
    if (luckMult >= 100 && (s.id === 'singularity' || s.id === 'celestial_moon')) {
      adjustedChance = 1.0;
    }

    if (s.rarity === 'common') {
      stockMap.seeds[s.id] = s.maxStock;
    } else if (rng() < adjustedChance) {
      stockMap.seeds[s.id] = s.maxStock;
    } else {
      stockMap.seeds[s.id] = 0;
    }
  });

  // Retired event stock is never replenished.
  EVENT_SEED_CATALOG.forEach(s => { stockMap.eventSeeds[s.id] = 0; });

  FENCE_SKINS_CATALOG.forEach(skin => {
    let baseChance = 1.0;
    if (skin.rarity === 'uncommon') baseChance = 0.60;
    else if (skin.rarity === 'rare') baseChance = 0.25;
    else if (skin.rarity === 'legendary') baseChance = 0.05;
    else if (skin.rarity === 'astral') baseChance = 0.01;
    else if (skin.rarity === 'transcendent') baseChance = 0.001;

    let adjustedChance = Math.min(1.0, baseChance * luckMult);
    if (luckMult >= 100 && skin.rarity === 'transcendent') adjustedChance = 1.0;

    stockMap.fences[skin.id] = (skin.rarity === 'common' || rng() < adjustedChance) ? 1 : 0;
  });

  return stockMap;
}

function syncGlobalShopStock(currentCycleIndex) {
  if (!db || !isOnline) return;
  const stockMap=calculateStockForCycle(currentCycleIndex,gameState.restockLuckMultiplier||1);
  db.ref('shopStock').transaction(current=>{
    if(current && Number(current.lastCycle)>=currentCycleIndex && current.seeds && current.fences)return undefined;
    return {...(current||{}),...stockMap,lastCycle:currentCycleIndex};
  },error=>{if(error)console.warn('Shop sync:',error);});
}

function initFirebasePresence() {
  if (!db) return;

  db.ref('.info/serverTimeOffset').on('value', snap => {
    serverTimeOffset = snap.val() || 0;
    timeSynced = true;
    updateGlobalCycle();
    updateShopForCurrentCycle();
  });

  db.ref('shopStock').on('value', snap => {
    const data = snap.val();
    if (data && data.seeds) {
      SEED_CATALOG.forEach(s => {
        if (data.seeds[s.id] !== undefined) {
          s.currentStock = data.seeds[s.id];
        }
      });
      renderShopItems();
    }
    EVENT_SEED_CATALOG.forEach(s=>{s.currentStock=0;});
    if (data && data.fences) {
      FENCE_SKINS_CATALOG.forEach(skin => {
        if (data.fences[skin.id] !== undefined) {
          skin.currentStock = data.fences[skin.id];
        }
      });
      renderDecorShop();
    }
  });

  db.ref('globalWeatherOverride').on('value', snap => {
    const val = snap.val();
    if (val && typeof val.active === 'boolean') {
      gameState.weatherOverride = val.active;
    } else {
      gameState.weatherOverride = false;
    }
    updateGlobalCycle();
    updateHUD();
  });

  db.ref('globalRestockLuck').on('value', snap => {
    const val = snap.val();
    if (val && val.multiplier) {
      gameState.restockLuckMultiplier = Number(val.multiplier) || 1.0;
      gameState.lastShopCycle = null;
      updateShopForCurrentCycle(true);
      if (timeSynced) {
        showToast(`🍀 Restock Luck: ${val.multiplier}X active!`);
      }
    }
  });

  let initialBacklogLoaded = false;
  db.ref('adminCommands').once('value', () => {
    initialBacklogLoaded = true;
  });

  db.ref('adminCommands').limitToLast(20).on('child_added', snap => {
    if (!initialBacklogLoaded) return;
    const cmd = snap.val();
    if (!cmd) return;

    if (cmd.type === 'cash') {
      gameState.cash += cmd.amount;
      updateHUD();
      playSFX('sell');
      showToast(`ADMIN: Granted ${formatCash(cmd.amount)}!`);
    } else if (cmd.type === 'seed') {
      if (EVENT_SEED_CATALOG.some(s=>s.id===cmd.seedId)) return;
      gameState.seedInventory[cmd.seedId] = (gameState.seedInventory[cmd.seedId] || 0) + cmd.amount;
      updateHUD();
      showToast(`ADMIN: Granted ${cmd.amount}x ${cmd.seedId}!`);
    } else if (cmd.type === 'broadcast') {
      playSFX('harvest');
      showToast(`📢 ADMIN: ${cmd.message}`);
    } else if (cmd.type === 'restock') {
      const s = SEED_CATALOG.find(x => x.id === cmd.seedId);
      if (s) {
        s.currentStock = cmd.amount;
        renderShopItems();
        showToast(`ADMIN: Restocked ${s.name}!`);
      }
    } else if (cmd.type === 'skipGrow') {
      gameState.fields.forEach(field => {
        field.forEach(p => {
          if (p.crop && !p.isReady) {
            p.progress = 100;
            p.isReady = true;
          }
        });
      });
      playSFX('sell');
      updateHUD();
      renderPlots();
      showToast(`ADMIN: Matured all crops!`);
    }
  });

  db.ref('.info/connected').on('value', snap => {
    const networkStatusText = el('network-status-text');
    if (snap.val() === true) {
      isOnline = true;
      updateShopForCurrentCycle(true);
      if (networkStatusText) {
        networkStatusText.textContent = "Online 🟢";
        networkStatusText.classList.add('online');
        networkStatusText.classList.remove('offline');
      }
      const myRef = db.ref('players/' + myPlayerId);
      myRef.onDisconnect().remove();
      myRef.set({ playerId: myPlayerId, level: gameState.level, online: true, inTrade: false, lastActive: getServerTime() });
    } else {
      const wasOnline=isOnline;isOnline = false;
      if(wasOnline)updateShopForCurrentCycle(true);
      if (networkStatusText) {
        networkStatusText.textContent = "Offline 🔴";
        networkStatusText.classList.add('offline');
        networkStatusText.classList.remove('online');
      }
    }
  });

  db.ref('players').on('value', snap => {
    const players = snap.val() || {};
    const activePlayersList = el('active-players-list');
    if (!activePlayersList) return;
    activePlayersList.innerHTML = '';
    let count = 0;
    
    for (let id in players) {
      if (id === myPlayerId) continue;
      const pData = players[id];
      if (!validPresence(id,pData)) continue;
      count++;
      const pRow = document.createElement('div');
      pRow.className = 'player-list-row';
      const btnStatus = pData.inTrade ? 'disabled' : '';
      const btnText = pData.inTrade ? 'In Trade' : 'Trade';
      pRow.innerHTML = `<span class="player-list-info">ID: ${id} <span class="player-lvl-tag">(Lvl ${pData.level})</span></span> <button class="btn player-trade-btn" ${btnStatus}>${btnText}</button>`;
      
      if (!pData.inTrade) pRow.querySelector('button').addEventListener('click', () => sendTradeRequest(id));
      activePlayersList.appendChild(pRow);
    }
    if (count === 0) activePlayersList.innerHTML = `<p class="empty-list-notice">No other players online.</p>`;
  });

  db.ref('players/' + myPlayerId + '/tradeRequest').on('value', snap => {
    const req = snap.val();
    const tradeRequestId = el('trade-request-id');
    if (req && req.from) {
      if (tradeRequestId) tradeRequestId.textContent = req.from;
      openModal(el('trade-request-modal'));
      pendingTradeReq = req.from;
    } else {
      closeModal(el('trade-request-modal'));
      pendingTradeReq = null;
    }
  });

  db.ref('players/' + myPlayerId + '/activeTrade').on('value', snap => {
    const tId = snap.val();
    if (tId) {
      currentTradeId = tId;
      amIReady = false;
      myOfferedItems = [];
      closeModal(el('friends-modal'));
      closeModal(el('trade-request-modal'));
      closeModal(el('trade-backpack-modal'));
      renderTradeSlots(null, null);
      openModal(el('trade-session-modal'));
      
      db.ref('trades/' + tId).on('value', tSnap => {
        const tData = tSnap.val();
        if (!tData) return;
        
        const tradePartnerTitle = el('trade-partner-title');
        const theirTradeStatus = el('their-trade-status');
        if (tradePartnerTitle) tradePartnerTitle.textContent = `Partner: ${tData.p1 === myPlayerId ? tData.p2 : tData.p1}`;
        const tk = tData.p1 === myPlayerId ? 'p2Ready' : 'p1Ready';
        if (theirTradeStatus) {
          theirTradeStatus.textContent = tData[tk] ? 'Partner is READY ✅' : 'Waiting for partner...';
          theirTradeStatus.classList.toggle('partner-ready', !!tData[tk]);
          theirTradeStatus.classList.toggle('partner-waiting', !tData[tk]);
        }
        renderTradeSlots(tData.p1 === myPlayerId ? tData.p1Items : tData.p2Items, tData.p1 === myPlayerId ? tData.p2Items : tData.p1Items);
        
        if (tData.status === 'completed') {
          db.ref('trades/' + tId).off();
          if (tData.p1 === myPlayerId) {
            (tData.p1Items || []).forEach(i => {
              if (i.type === 'seed') gameState.seedInventory[i.seedId]--;
              else gameState.produceInventory.splice(gameState.produceInventory.findIndex(x => x.id === i.id), 1);
            });
            (tData.p2Items || []).forEach(i => {
              if (i.type === 'seed') gameState.seedInventory[i.seedId] = (gameState.seedInventory[i.seedId] || 0) + 1;
              else gameState.produceInventory.push(i);
            });
            db.ref('trades/' + tId).remove();
          } else {
            (tData.p2Items || []).forEach(i => {
              if (i.type === 'seed') gameState.seedInventory[i.seedId]--;
              else gameState.produceInventory.splice(gameState.produceInventory.findIndex(x => x.id === i.id), 1);
            });
            (tData.p1Items || []).forEach(i => {
              if (i.type === 'seed') gameState.seedInventory[i.seedId] = (gameState.seedInventory[i.seedId] || 0) + 1;
              else gameState.produceInventory.push(i);
            });
          }
          showToast("✅ Trade Successful!");
          updateHUD();
          saveGame();
          closeModal(el('trade-session-modal'));
          db.ref('players/' + myPlayerId).update({ activeTrade: null, inTrade: false });
          currentTradeId = null;
        } else if (tData.status === 'cancelled') {
          db.ref('trades/' + tId).off();
          showToast("❌ Trade Cancelled");
          closeModal(el('trade-session-modal'));
          db.ref('players/' + myPlayerId).update({ activeTrade: null, inTrade: false });
          currentTradeId = null;
        }
      });
    } else if (currentTradeId) {
      db.ref('trades/' + currentTradeId).off();
      closeModal(el('trade-session-modal'));
      currentTradeId = null;
      db.ref('players/' + myPlayerId).update({ inTrade: false });
    }
  });

  db.ref('chat').limitToLast(15).on('child_added', snap => {
    const c = snap.val();
    if (!c) return;
    const chatMessagesContainer = el('chat-messages-container');
    if (!chatMessagesContainer) return;
    const isMe = c.sender === myPlayerId;
    const d = document.createElement('div');
    d.className = `chat-bubble ${isMe ? 'chat-me' : 'chat-them'}`;
    d.innerHTML = `<div class="chat-sender-id">${c.sender}</div>${c.text}`;
    chatMessagesContainer.appendChild(d);
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
  });
}

function createEmptyPlot() {
  return {
    crop: null,
    progress: 0,
    actualGrowTime: 0,
    isReady: false,
    isHoloMutated: false,
    plantedAt: 0,
    rolledKg: 0,
    rolledMeters: 0,
    vineFruits: []
  };
}

function initFields() {
  gameState.fields = [];
  for (let f = 0; f < gameState.maxFields; f++) {
    const fieldPlots = [];
    for (let p = 0; p < PLOTS_PER_FIELD; p++) {
      fieldPlots.push(createEmptyPlot());
    }
    gameState.fields.push(fieldPlots);
  }
}

function buildPlotDOMStructure() {
  const farmGrid = el('plots-grid') || el('plot-grid') || el('farm-grid') || el('grid-container') || document.querySelector('.grid-container');
  if (!farmGrid) return;

  farmGrid.innerHTML = '';
  plotDomNodes = [];

  for (let i = 0; i < PLOTS_PER_FIELD; i++) {
    const plotEl = document.createElement('div');
    plotEl.className = 'plot';
    plotEl.dataset.index = i;
    plotEl.tabIndex = 0;plotEl.setAttribute('role','button');plotEl.setAttribute('aria-label','Garden plot '+(i+1));

    plotEl.innerHTML = `
      <div class="dirt-bed"></div>
      <div class="plant-soil-hole hidden"></div>
      <div class="crop-container">
        <div class="crop-icon"></div>
      </div>
      <div class="growth-bar hidden"><div class="growth-progress"></div></div>
      <div class="crop-timer-badge hidden"></div>
    `;

    plotEl.addEventListener('click', (e) => handlePlotClick(i, e));
    plotEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'A' || e.key === 'a') {
        e.preventDefault();
        handlePlotClick(i, null);
      }
    });

    farmGrid.appendChild(plotEl);
    plotDomNodes.push(plotEl);
  }
}

function handlePlotClick(index, event) {
  if (gameState.currentField >= gameState.unlockedFields) return;
  const currentPlots = gameState.fields[gameState.currentField];
  if (!currentPlots || !currentPlots[index]) return;
  const plot = currentPlots[index];

  if (gameState.selectedTool === 'shovel') {
    if (plot.crop) {
      plot.crop = null;
      plot.progress = 0;
      plot.isReady = false;
      plot.isHoloMutated = false;
      plot.vineFruits = [];
      playSFX('shovel');
      showToast("Cleared plot!");
      renderPlots();
      saveGame();
    }
    return;
  }

  if (plot.crop && plot.crop.isVine) {
    gameState.selectedVinePlotIndex = index;
    openVineModal();
    return;
  }

  if (plot.crop && plot.isReady) {
    performHarvest(index, event ? event.clientX : window.innerWidth / 2, event ? event.clientY : window.innerHeight / 2);
    return;
  }

  if (plot.crop && !plot.isReady) {
    openSkipModal(index);
    return;
  }

  if (!plot.crop && gameState.selectedSeedId) {
    const seedId = gameState.selectedSeedId;
    const count = gameState.seedInventory[seedId] || 0;

    if (count <= 0) {
      showToast("❌ No seeds left!");
      return;
    }

    const allSeeds = getAllGameSeeds();
    const seed = allSeeds.find(s => s.id === seedId);
    if (!seed) return;

    gameState.seedInventory[seedId]--;
    const stats = rollCropWeight(seed);

    // 5% Mutation Chance during Prismatic Rain
    const willMutateHolo = gameState.isPrismaticRain ? (Math.random() < 0.05) : false;

    plot.crop = { ...seed };
    plot.progress = 0;
    plot.isReady = false;
    plot.plantedAt = getServerTime();
    plot.actualGrowTime = seed.baseGrowTime;
    plot.rolledKg = stats.rolledKg;
    plot.rolledMeters = stats.rolledMeters;
    plot.isHoloMutated = willMutateHolo;

    if (seed.isVine) {
      plot.vineFruits = [];
      const numFruits = seed.maxFruits || 3;
      for (let f = 0; f < numFruits; f++) {
        const fStats = rollFruitStats(seed);
        plot.vineFruits.push({
          name: seed.produceName || seed.name,
          icon: seed.produceIcon || seed.icon,
          progress: 0,
          isReady: false,
          rolledKg: fStats.fruitKg,
          rolledMeters: fStats.fruitMeters,
          growTime: fStats.fruitGrowTime
        });
      }
    }

    if (!gameState.codex[seedId]) {
      gameState.codex[seedId] = { discovered: true, totalHarvested: 0 };
      checkCodexCompletion();
    }

    playSFX('plant');
    updateHUD();
    renderPlots();
    renderSeedDrawer();
    saveGame();
  }
}

function performHarvest(index, x, y) {
  const plot = gameState.fields[gameState.currentField][index];
  if (!plot || !plot.crop) return;

  const crop = plot.crop;
  const isHolo = plot.isHoloMutated;
  const earn = calculateProduceEarnings(crop.baseSellPrice, plot.rolledKg, crop.isVine, isHolo);

  gameState.produceInventory.push({
    id: Date.now() + Math.random(),
    seedId: crop.id,
    name: crop.name.replace(' Seed', ''),
    icon: crop.icon,
    kg: plot.rolledKg,
    meters: plot.rolledMeters,
    value: earn,
    isHolo: isHolo,
    isOG: crop.isOG || false
  });
        recordHarvest(gameState.produceInventory[gameState.produceInventory.length-1]);

  if (gameState.codex[crop.id]) {
    gameState.codex[crop.id].totalHarvested = (gameState.codex[crop.id].totalHarvested || 0) + 1;
  }

  if (isHolo && !gameState.holoCodex[crop.id]) {
    gameState.holoCodex[crop.id] = { discovered: true, timestamp: Date.now() };
  }

  addXP(crop.baseGrowTime * 2);
  playSFX('harvest');
  createFloatingText(x || window.innerWidth / 2, y || window.innerHeight / 2, `+${crop.icon} ${formatKg(plot.rolledKg)} (${formatMeters(plot.rolledMeters)})!`, isHolo ? '#00e5ff' : '#aed581');

  plot.crop = null;
  plot.progress = 0;
  plot.isReady = false;
  plot.isHoloMutated = false;
  plot.vineFruits = [];

  updateHUD();
  renderPlots();
  saveGame();
}

/* REBLOOM botanical renderer. Reusable SVG art, no raster assets or emoji crops. */
const botanicalCache = new Map();
function botanicalSVG(id,stage=3){
 const key=id+':'+stage;if(botanicalCache.has(key))return botanicalCache.get(key);
 const defs=`<defs>
 <linearGradient id="soil" x2=".2" y2="1"><stop stop-color="#c2986a"/><stop offset="1" stop-color="#604332"/></linearGradient>
 <linearGradient id="leaf" x2="1" y2="1"><stop stop-color="#c0df89"/><stop offset=".45" stop-color="#689b60"/><stop offset="1" stop-color="#314b47"/></linearGradient>
 <linearGradient id="darkleaf" x2="1" y2="1"><stop stop-color="#a7a573"/><stop offset=".5" stop-color="#454b80"/><stop offset="1" stop-color="#243c42"/></linearGradient>
 <linearGradient id="stem"><stop stop-color="#283c3c"/><stop offset=".45" stop-color="#84935c"/><stop offset="1" stop-color="#344b36"/></linearGradient>
 <linearGradient id="purple" x2=".8" y2="1"><stop stop-color="#e294dd"/><stop offset=".4" stop-color="#9c45b1"/><stop offset="1" stop-color="#34205b"/></linearGradient>
 <linearGradient id="rose" x2=".2" y2="1"><stop stop-color="#ffb4d7"/><stop offset=".3" stop-color="#bc4fae"/><stop offset="1" stop-color="#4a1c70"/></linearGradient>
 <linearGradient id="gold" x2=".7" y2="1"><stop stop-color="#fff9d0"/><stop offset=".4" stop-color="#ffd779"/><stop offset="1" stop-color="#c58b37"/></linearGradient>
 <radialGradient id="cap" cx=".3" cy=".18" r=".95"><stop stop-color="#c9a4ff"/><stop offset=".4" stop-color="#7954cb"/><stop offset=".72" stop-color="#4e62b6"/><stop offset="1" stop-color="#7ae6f4"/></radialGradient>
 <radialGradient id="gill"><stop stop-color="#c2ffff"/><stop offset=".5" stop-color="#65e0ff"/><stop offset="1" stop-color="#5151b3"/></radialGradient>
 <linearGradient id="ms"><stop stop-color="#7865a1"/><stop offset=".45" stop-color="#e9cde7"/><stop offset="1" stop-color="#9a86cd"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#ffedc2" stop-opacity=".7"/><stop offset="1" stop-color="#f5a7ff" stop-opacity="0"/></radialGradient>
 <radialGradient id="red" cx=".28" cy=".2" r=".9"><stop stop-color="#ffb08a"/><stop offset=".5" stop-color="#dc5547"/><stop offset="1" stop-color="#8f263d"/></radialGradient>
 <radialGradient id="berry" cx=".25" cy=".15" r=".9"><stop stop-color="#c1a2ed"/><stop offset=".5" stop-color="#7954b2"/><stop offset="1" stop-color="#3b3168"/></radialGradient>
 <linearGradient id="carrot" x2="1" y2=".5"><stop stop-color="#ffcb73"/><stop offset=".5" stop-color="#ef8e3b"/><stop offset="1" stop-color="#ba5026"/></linearGradient>
 <radialGradient id="potato" cx=".25" cy=".2"><stop stop-color="#f4d3a0"/><stop offset="1" stop-color="#a57543"/></radialGradient>
 <radialGradient id="melon" cx=".3" cy=".2"><stop stop-color="#a7d58a"/><stop offset="1" stop-color="#467b53"/></radialGradient>
 <linearGradient id="aqua" x2="1" y2="1"><stop stop-color="#dcfffa"/><stop offset=".45" stop-color="#8edbd9"/><stop offset="1" stop-color="#777ac5"/></linearGradient>
 </defs>`;
 const soil=`<ellipse cx="110" cy="218" rx="77" ry="13" fill="#1c221b" opacity=".18"/><path d="M34 213 Q45 198 72 199 Q95 188 120 197 Q156 190 179 207 Q190 218 176 225 Q113 242 47 225Z" fill="url(#soil)"/><path d="M45 213 Q57 203 68 214 L65 221 L48 220Z" fill="#8b8272"/><path d="M154 216 Q165 204 177 215 L171 223 L155 223Z" fill="#7c6c5d"/>`;
 function leaf(x,y,r,s=1,dark=false){return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0 C-28 1 -48 -23 -43 -44 C-13 -49 9 -28 0 0Z" fill="url(#${dark?'darkleaf':'leaf'})" stroke="${dark?'#bca063':'#48654b'}" stroke-width="1.1"/><path d="M0 0 Q-17 -19 -37 -37 M-15 -17 L-34 -14 M-23 -25 L-18 -38" fill="none" stroke="#d4d796" opacity=".55" stroke-width="1.2"/></g>`}
 function spark(x,y,s=1){return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7" fill="#fff5c7"/>`}
 function stem(dark=false){return `<path d="M105 211 C127 179 87 148 111 93" stroke="url(#stem)" stroke-width="12" stroke-linecap="round" fill="none"/>${leaf(106,181,-10,1.08,dark)}${leaf(110,158,110,1.05,dark)}${leaf(109,127,-5,.7,dark)}`}
 function mushroom(x,y,s,r){let lines='';for(let i=0;i<15;i++){let a=i*Math.PI/14;lines+=`<path d="M0 0 Q${Math.cos(a)*24} ${Math.sin(a)*12} ${Math.cos(a)*58} ${Math.sin(a)*21}" stroke="#c0f4ff" stroke-width="1.7" fill="none" opacity=".45"/>`}
 return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-16 67 C-25 40 -17 24 -10 7 L15 5 C9 32 26 45 18 67 Q0 78 -16 67Z" fill="url(#ms)" stroke="#8f7bae"/><ellipse rx="61" ry="23" fill="url(#gill)"/>${lines}<path d="M-61 0 C-68 -18 -46 -65 -13 -77 C13 -87 43 -48 59 -14 C76 13 38 15 17 9 Q-10 -4 -30 9 Q-54 17 -61 0Z" fill="url(#cap)" stroke="#7160b8" stroke-width="1.3"/><path d="M-44 -21 Q-48 -36 -23 -52 Q-5 -61 -4 -49 Q-16 -28 -44 -21" fill="#f1ccff" opacity=".34"/><g fill="#a9dfff" opacity=".8"><ellipse cx="25" cy="-44" rx="8" ry="5" transform="rotate(24 25 -44)"/><ellipse cx="-18" cy="-19" rx="7" ry="4"/><ellipse cx="43" cy="-18" rx="5" ry="3"/><ellipse cx="4" cy="-65" rx="5" ry="3"/></g></g>`}
 function petals(color,count,scale,cy=82){let a='';for(let i=0;i<count;i++)a+=`<path d="M-9 9 C-34 -7 -48 -37 -23 -58 Q6 -75 30 -48 C43 -21 22 -4 8 10 Q-2 17 -9 9Z" fill="url(#${color})" stroke="#eac1aa" stroke-width=".8" transform="translate(110 ${cy}) rotate(${i*360/count}) scale(${scale})"/>`;return a}
 function star(x,y,r){let pts=Array.from({length:10},(_,i)=>{let a=i*Math.PI/5-Math.PI/2,d=i%2?r*.46:r;return `${Math.cos(a)*d},${Math.sin(a)*d}`}).join(' ');return `<g transform="translate(${x} ${y})"><circle r="${r*1.5}" fill="url(#halo)"/><polygon points="${pts}" fill="url(#gold)" stroke="#fff1ae" stroke-width="1.4"/>${spark(0,0,.6)}</g>`}
 function fruit(x,y,r,kind){return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#${kind})" stroke="#ffffff" stroke-opacity=".18"/><ellipse cx="${-r*.3}" cy="${-r*.38}" rx="${r*.24}" ry="${r*.13}" fill="#fff" opacity=".3"/></g>`}
 function flower(color='rose',n=8,scale=.9){return stem()+petals(color,n,scale)+petals(color,n-3,scale*.56)+`<circle cx="110" cy="82" r="16" fill="url(#gold)"/><circle cx="105" cy="77" r="4" fill="#fff4bd"/>`}
 function shrub(){return `<path d="M110 216 Q80 155 110 72 M105 164 Q60 139 53 100 M108 132 Q151 99 168 81" stroke="url(#stem)" stroke-width="8" fill="none" stroke-linecap="round"/>${leaf(106,200,-8,.96)}${leaf(106,171,110,.95)}${leaf(91,145,0,.9)}${leaf(117,116,112,.85)}${leaf(111,86,10,.8)}${leaf(150,102,95,.7)}${leaf(63,113,-20,.7)}`}
 let art='';
 if(stage===0){art=`<ellipse cx="110" cy="205" rx="10" ry="6" fill="url(#potato)" stroke="#e5ce9e" transform="rotate(-22 110 205)"/>`;}
 else if(stage===1){art=`<path d="M110 211 Q104 184 110 164" stroke="url(#stem)" stroke-width="6" fill="none"/>${leaf(110,182,8,.62)}${leaf(110,169,95,.54)}`;}
 else {
 switch(id){
 case 'glowshroom':case 'spore_mushroom':art=`${leaf(100,214,10,.85)}${leaf(130,214,105,.8)}${mushroom(110,113,1.08,-4)}${mushroom(53,174,.54,-21)}${mushroom(165,166,.61,19)}${mushroom(92,209,.26,-12)}${mushroom(137,207,.24,11)}`;break;
 case 'cosmic_rose':art=stem(true)+petals('purple',7,.88)+petals('rose',5,.62)+petals('purple',5,.37)+petals('rose',4,.19)+`<path d="M101 81 C81 63 138 64 119 88 C111 102 89 85 106 76 Q122 70 114 84" stroke="#ffd0ca" stroke-width="2.6" fill="none"/><ellipse cx="110" cy="86" rx="75" ry="24" transform="rotate(-24 110 86)" fill="none" stroke="#ffe0aa" stroke-width="1.8" opacity=".86"/>${spark(34,109,.8)}${spark(175,51,1.1)}${spark(80,34,.7)}${spark(139,158,.6)}`;break;
 case 'singularity':{let vp='',spiral='';for(let i=0;i<7;i++)vp+=`<path d="M-14 19 C-51 0 -62 -49 -25 -61 C-36 -37 16 -47 34 -23 C54 4 18 31 -14 19Z" fill="url(#purple)" stroke="#cb86db" stroke-width="1.2" transform="translate(110 85) rotate(${i*360/7})"/>`;for(let i=0;i<6;i++)spiral+=`<path d="M0 -11 C-38 -19 -43 14 -15 28 C15 40 40 18 33 -12 C18 11 1 11 0 -11Z" fill="${['#ffce8e','#f498c5','#a07bee'][i%3]}" opacity=".7" transform="rotate(${i*60})"/>`;
 art=`<path d="M110 218 C144 182 65 160 110 111" stroke="#56346e" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M109 213 C137 178 77 162 113 112" stroke="#9871be" stroke-width="5" fill="none" opacity=".7"/>${leaf(103,185,-8,1.03,true)}${leaf(114,167,116,1.15,true)}${vp}<circle cx="110" cy="85" r="49" fill="url(#halo)"/><g transform="translate(110 85)"><g class="vortex">${spiral}<circle r="13" fill="#1a1029" stroke="#ffe7b9" stroke-width="2.5"/></g></g><ellipse cx="110" cy="85" rx="91" ry="32" transform="rotate(-24 110 85)" stroke="#e0adff" stroke-width="1.6" fill="none" opacity=".8"/><g fill="url(#purple)" stroke="#dba8f5"><path d="M32 60 L43 49 L51 64 L42 75Z"/><path d="M171 27 L183 22 L190 35 L180 42Z"/><path d="M185 122 L196 111 L203 130 L193 135Z"/></g>${spark(37,132,.8)}${spark(160,42)}${spark(82,54,.5)}`;break;}
 case 'celestial_moon':art=`<path d="M110 213 Q119 177 74 147 C-1 89 67 -9 158 27 C72 27 45 114 120 145 Q154 159 186 111 Q174 181 112 181 L122 213Z" fill="url(#gold)" stroke="#e7bd6e" stroke-width="1.2"/><path d="M103 214 C140 174 45 156 53 96 Q51 47 117 29" stroke="url(#stem)" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M66 72 Q85 26 135 40 Q162 48 148 62 Q136 68 139 55 M111 177 Q155 167 150 147 Q143 132 134 144" fill="none" stroke="#b39e52" stroke-width="4" stroke-linecap="round"/>${leaf(74,68,-18,.9,true)}${leaf(123,37,15,.75,true)}${leaf(78,149,-12,1.02,true)}${leaf(113,189,110,.9,true)}${leaf(112,214,-12,.9,true)}<g fill="none" stroke="#857b43" stroke-width="3" stroke-linecap="round"><path d="M108 38 Q128 43 125 77"/><path d="M158 55 Q183 62 177 105"/><path d="M76 57 Q94 64 87 100"/></g>${star(125,92,25)}${star(177,120,16)}${star(87,113,15)}${spark(42,104,.7)}${spark(194,53,.8)}${spark(144,188,.6)}`;break;
 case 'carrot':art=[[-35,5,-17],[2,-4,2],[35,5,15]].map(([x,y,r])=>`<g transform="translate(${110+x} ${170+y}) rotate(${r})"><path d="M-16 0 Q-27 -25 0 -29 Q26 -29 17 0 L1 46 Q-9 23 -16 0Z" fill="url(#carrot)" stroke="#ae602e"/><path d="M-12 -10 l12 3 M-8 7 l9 3 M-3 22 l5 2" stroke="#b96a30" fill="none" stroke-width="2"/>${leaf(0,-22,2,.9)}${leaf(0,-22,62,1.05)}${leaf(0,-22,110,.9)}</g>`).join('');break;
 case 'potato':art=`${shrub()}${fruit(76,196,29,'potato')}${fruit(136,194,32,'potato')}${fruit(110,217,20,'potato')}<g fill="#86673f"><circle cx="66" cy="188" r="3"/><circle cx="83" cy="202" r="2"/><circle cx="141" cy="181" r="3"/><circle cx="126" cy="204" r="2"/></g>`;break;
 case 'tomato':art=shrub()+[[66,143,23],[150,125,27],[114,181,24]].map(([x,y,r])=>fruit(x,y,r,'red')+`<path d="M${x} ${y-r+4} l-12 -6 l7 12 l-12 4 l15 1 l14 -6 l-9 -1 l-3 -10Z" fill="#527c3e"/>`).join('');break;
 case 'grape_vine':{
 const grapeLeaf=(x,y,r,k)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="M0 19 L-14 12 -29 14 -25 2 -39 -8 -23 -13 -24 -29 -9 -23 0 -43 10 -23 25 -29 23 -12 39 -8 26 3 30 14 14 12Z" fill="url(#leaf)" stroke="#527b43"/><path d="M0 19 L0 -34 M0 6 L-26 -8 M0 6 L26 -8 M0 0 L-17 -22 M0 0 L17 -22" stroke="#d4e2ac" stroke-width="1.3" fill="none" opacity=".7"/></g>`;
 art=`<path d="M110 215 Q96 180 109 145 Q122 110 106 83 Q94 55 118 30" stroke="#765739" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M106 83 Q80 52 53 75 L53 96 M112 109 Q140 64 168 82 L168 102 M110 61 Q145 32 161 48 Q174 64 159 66 Q150 62 158 55" fill="none" stroke="#638546" stroke-width="5" stroke-linecap="round"/>`;
 for(const [x,y] of [[53,96],[168,102]]){art+=`<g transform="translate(${x} ${y}) scale(.78)"><path d="M0 -2 L0 24 M0 2 L-20 17 M0 2 L20 17" stroke="#668747" stroke-width="4" fill="none"/>`+[[-18,19],[18,19],[0,14],[-25,37],[24,37],[-8,35],[9,35],[-17,54],[17,54],[0,53],[-9,71],[9,71],[0,87]].map(([a,b])=>fruit(a,b,13,'berry')).join('')+'</g>';}
 art+=grapeLeaf(53,68,-50,.65)+grapeLeaf(88,52,-20,.75)+grapeLeaf(124,35,20,.72)+grapeLeaf(170,76,45,.65)+grapeLeaf(107,145,-65,.55);break;}
 case 'watermelon_vine':case 'moonmelon':art=`<path d="M45 210 Q79 147 122 208 Q154 160 181 205" stroke="#769c52" stroke-width="7" fill="none"/>${leaf(65,201,-12,1.2)}${leaf(155,200,100,1.2)}${fruit(112,180,43,id==='moonmelon'?'berry':'melon')}<path d="M88 147 Q65 183 94 215 M110 137 Q90 182 116 224 M132 141 Q150 179 132 218" stroke="${id==='moonmelon'?'#e4bbf4':'#3d6946'}" stroke-width="6" stroke-linecap="round" fill="none" opacity=".65"/>`;break;
 case 'starfruit':art=shrub()+star(66,145,28)+star(152,126,34)+star(115,184,25);break;
 case 'sunflower':case 'solarbloom':art=stem()+petals('gold',12,.91)+`<circle cx="110" cy="82" r="29" fill="#88603d" stroke="#c8954b" stroke-width="4"/>`+Array.from({length:37},(_,i)=>`<circle cx="${110+Math.cos(i*2.399)*Math.sqrt(i)*4}" cy="${82+Math.sin(i*2.399)*Math.sqrt(i)*4}" r="2" fill="#d8ac62"/>`).join('')+(id==='solarbloom'?spark(35,70)+spark(177,44):'');break;
 case 'strawberry':art=`<path d="M110 211 Q87 160 63 133 M110 211 Q130 143 155 120 M110 211 Q109 167 110 105" stroke="url(#stem)" stroke-width="5" fill="none"/>`+leaf(108,181,-12,1.1)+leaf(111,165,105,1.1)+leaf(110,127,35,.9)+[[65,150,-15],[151,140,14],[110,190,0]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 -23 C-19 -38 -35 -21 -29 -3 C-24 13 -10 29 0 34 C10 29 24 13 29 -3 C35 -21 19 -38 0 -23Z" fill="url(#red)" stroke="#a94439" stroke-width="1.2"/><path d="M-20 -14 Q-24 -23 -13 -25" stroke="#ffd0ac" stroke-width="4" stroke-linecap="round" opacity=".6" fill="none"/><path d="M0 -24 Q-14 -35 -24 -28 L-11 -17 L-16 -9 L0 -18 L14 -10 L11 -20 L24 -28 Q10 -32 0 -24Z" fill="url(#leaf)"/>${[[-16,-9],[0,-8],[16,-9],[-20,2],[-8,4],[8,4],[20,2],[-12,15],[0,17],[12,15],[0,26]].map(([a,b])=>`<ellipse cx="${a}" cy="${b}" rx="2" ry="3" fill="#a83f36"/><ellipse cx="${a}" cy="${b-1}" rx="1.1" ry="1.8" fill="#ffe4a0"/>`).join('')}</g>`).join('');break;
 case 'cococatus':art=`<path d="M87 207 L87 91 Q87 63 109 63 Q132 63 132 91 L132 207Z M87 158 Q51 154 51 117 Q51 99 65 99 Q80 99 80 119 L80 136 L87 139 M132 139 Q165 137 165 101 Q165 82 179 82 Q193 82 193 101 Q193 157 132 165" fill="url(#leaf)" stroke="#4c7952" stroke-width="2"/>${fruit(66,105,18,'potato')}${fruit(170,91,19,'potato')}${fruit(109,82,21,'potato')}`;break;
 case 'banana_pepper':art=shrub()+[[68,132],[142,122],[109,169]].map(([x,y])=>`<path d="M${x} ${y} Q${x-30} ${y+45} ${x+19} ${y+65} Q${x+3} ${y+38} ${x+14} ${y+12} Q${x+15} ${y-6} ${x} ${y}Z" fill="url(#gold)" stroke="#bf934a"/>`).join('');break;
 case 'cherrylime':art=shrub()+fruit(68,137,22,'red')+fruit(144,127,25,'melon')+fruit(111,183,22,'red');break;
 case 'holofern':art=`<path d="M110 214 Q107 116 110 36" stroke="url(#stem)" stroke-width="7" fill="none"/>`+Array.from({length:7},(_,i)=>leaf(110,190-i*22,-20,.95-i*.075,true)+leaf(110,190-i*22,117,.95-i*.075,true)).join('')+spark(51,80)+spark(161,134);break;
 case 'paintroot':art=flower('aqua',7,.85)+spark(40,95)+spark(168,45);break;
 case 'splatterbloom':art=flower('purple',9,.95)+petals('gold',5,.37)+spark(43,112);break;
 case 'bubblebloom':art=shrub()+fruit(66,131,31,'aqua')+fruit(145,113,36,'aqua')+fruit(111,168,27,'aqua')+spark(148,56);break;
 case 'berryblossom':art=flower('rose',8,.8)+fruit(75,165,15,'berry')+fruit(145,154,18,'berry');break;
 case 'venturebloom':art=flower('gold',9,1)+petals('rose',6,.5)+spark(41,70)+spark(179,100);break;
 case 'streak_seed':art=flower('gold',7,.86)+petals('carrot',5,.56);break;
 case 'nectarroot':default:art=flower('rose',8,.88);break;
 }
 if(stage===2){art=`<g transform="translate(110 214) scale(.64) translate(-110 -214)">${art}</g>`;}
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 240"><style>.vortex{animation:spin 10s linear infinite;transform-origin:0 0}@keyframes spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.vortex{animation:none}}</style>${defs}${soil}${art}</svg>`;
 const uri='data:image/svg+xml,'+encodeURIComponent(svg);botanicalCache.set(key,uri);return uri;
}
function botanicalIcon(id,stage=3){return `<img class="botanical-thumb" alt="" draggable="false" src="${botanicalSVG(id,stage)}">`}
function renderBotanical(iconEl,seedId,stage){const key=seedId+':'+stage;if(iconEl.dataset.botanical===key)return;iconEl.dataset.botanical=key;iconEl.innerHTML=botanicalIcon(seedId,stage);}

function renderPlots() {
  const currentPlots = gameState.fields[gameState.currentField];
  if (!currentPlots) return;

  const isFieldUnlocked = gameState.currentField < gameState.unlockedFields;
  const fieldLockOverlay = el('field-locked-overlay');
  const fieldReqLabel = el('field-req-level-label') || el('locked-field-req');

  if (fieldLockOverlay) {
    if (isFieldUnlocked) {
      fieldLockOverlay.classList.add('hidden');
    } else {
      fieldLockOverlay.classList.remove('hidden');
      if (fieldReqLabel) {
        fieldReqLabel.textContent = `Requires Level ${FIELD_LEVEL_REQS[gameState.currentField]}`;
      }
    }
  }

  for (let i = 0; i < PLOTS_PER_FIELD; i++) {
    const plot = currentPlots[i];
    let plotEl = plotDomNodes[i];
    if (!plotEl) continue;

    const iconEl = plotEl.querySelector('.crop-icon');
    const barEl = plotEl.querySelector('.growth-bar');
    const fillEl = plotEl.querySelector('.growth-progress');
    const badgeEl = plotEl.querySelector('.crop-timer-badge');
    const holeEl = plotEl.querySelector('.plant-soil-hole');

    if (!plot || !plot.crop) {
      plotEl.className = 'plot empty';
      if (iconEl) {
        iconEl.textContent = '';
        delete iconEl.dataset.botanical;
        iconEl.className = 'crop-icon';
        iconEl.style.transform = 'scale(0)';
      }
      if (barEl) barEl.classList.add('hidden');
      if (badgeEl) badgeEl.classList.add('hidden');
      if (holeEl) holeEl.classList.add('hidden');
      continue;
    }

    if (holeEl) holeEl.classList.remove('hidden');

    const holoClass = plot.isHoloMutated ? 'is-holo-mutated' : '';
    const vineClass = plot.crop.isVine ? 'vine-plot' : '';
    const customPlantClass = plot.crop.cssClass || '';
    const readyClass = plot.isReady ? 'ready' : 'growing';

    plotEl.className = `plot ${readyClass} ${vineClass}`;

    const progressRatio = Math.max(0.2, plot.progress / 100);
    const weightFactor = Math.min(1.5, 0.8 + (plot.rolledKg / 300) * 0.4);
    const plantScale = (progressRatio * weightFactor).toFixed(2);

    if (iconEl) {
      const stage=plot.isReady?3:plot.progress<10?0:plot.progress<40?1:2;
      renderBotanical(iconEl,plot.crop.id,stage);
      iconEl.className = `crop-icon botanical-crop ${plot.isReady ? 'mature' : ''} ${holoClass}`;
      iconEl.style.transform = '';
      iconEl.style.setProperty('--crop-scale', String(Math.min(1.13,0.9+Math.max(0,Number(plot.rolledKg)||0)/900)));
    }

    const currentGrowingKg = (plot.rolledKg * (plot.progress / 100)).toFixed(1);

    if (plot.crop.isVine) {
      if (barEl) barEl.classList.add('hidden');
      if (badgeEl) {
        badgeEl.classList.remove('hidden');
        badgeEl.className = 'crop-timer-badge ready-badge';
        const readyCount = (plot.vineFruits || []).filter(f => f.isReady).length;
        badgeEl.textContent = `🍇 ${readyCount}/${(plot.vineFruits || []).length}`;
      }
    } else if (plot.isReady) {
      if (barEl) barEl.classList.add('hidden');
      if (badgeEl) {
        badgeEl.classList.remove('hidden');
        badgeEl.className = 'crop-timer-badge ready-badge';
        badgeEl.textContent = `${formatKg(plot.rolledKg)}`;
      }
    } else {
      if (barEl) {
        barEl.classList.remove('hidden');
        if (fillEl) fillEl.style.width = `${Math.min(100, Math.floor(plot.progress))}%`;
      }
      if (badgeEl) {
        badgeEl.classList.remove('hidden');
        badgeEl.className = 'crop-timer-badge';
        badgeEl.textContent = `${formatTime(remainingGrowth(plot.crop,plot,plot.actualGrowTime))} · ${Math.floor(plot.progress)}%`;
      }
    }
  }
}

function renderSeedDrawer() {
  const seedsList = el('drawer-seeds-list') || el('seed-inventory-list');
  const produceList = el('drawer-produce-list') || el('produce-inventory-list');
  const tabSeeds = el('tab-seeds-btn');
  const tabProduce = el('tab-produce-btn');

  const isSeeds = gameState.activeDrawerTab === 'seeds';
  if (tabSeeds) tabSeeds.classList.toggle('active', isSeeds);
  if (tabProduce) tabProduce.classList.toggle('active', !isSeeds);
  if (seedsList) seedsList.classList.toggle('hidden', !isSeeds);
  if (produceList) produceList.classList.toggle('hidden', isSeeds);

  if (isSeeds && seedsList) {
    seedsList.innerHTML = '';
    const allSeeds = getAllGameSeeds();
    let hasSeeds = false;

    allSeeds.forEach(seed => {
      const qty = gameState.seedInventory[seed.id] || 0;
      if (qty > 0) {
        hasSeeds = true;
        const isSelected = gameState.selectedSeedId === seed.id && gameState.selectedTool === 'plant';
        const card = document.createElement('div');
        card.className = `seed-select-card ${isSelected ? 'active' : ''}`;card.tabIndex=0;card.setAttribute('role','button');card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click();}});
        card.innerHTML = `
          <div class="drawer-seed-icon">${botanicalIcon(seed.id)}</div>
          <div class="drawer-seed-info">
            <div class="drawer-seed-name">${seed.name}</div>
            <span class="rarity-tag rarity-${seed.rarity}">${seed.rarity}</span>
          </div>
          <div class="drawer-seed-qty">x${qty}</div>
        `;
        card.onclick = () => {
          gameState.selectedSeedId = seed.id;
          gameState.selectedTool = 'plant';
          updateHUD();
          renderSeedDrawer();
        };
        seedsList.appendChild(card);
      }
    });

    if (!hasSeeds) {
      seedsList.innerHTML = `<p class="empty-drawer-notice">No seeds in bag.</p>`;
    }
  } else if (!isSeeds && produceList) {
    produceList.innerHTML = '';
    if (gameState.produceInventory.length === 0) {
      produceList.innerHTML = `<p class="empty-drawer-notice">No produce yet.</p>`;
    } else {
      gameState.produceInventory.forEach(item => {
        const holoTag = item.isHolo ? ' <span class="holo-badge-tag">HOLO</span>' : '';
        const card = document.createElement('div');
        card.className = 'produce-item-card';
        card.innerHTML = `
          <div class="produce-item-left">
            <span class="produce-item-icon">${botanicalIcon(item.seedId||'carrot')}</span>
            <div>
              <div class="produce-item-name">${item.name}${holoTag}</div>
              <div class="produce-item-kg">${formatKg(item.kg)} • ${formatMeters(item.meters || 0.5)}</div>
            </div>
          </div>
          <div class="produce-item-value">${formatCash(item.value)}</div>
        `;
        produceList.appendChild(card);
      });
    }
  }
}

function renderShopItems() {
  const shopList = el('shop-items-list') || el('shop-manifest-list');
  const refillCountdown = el('shop-refill-timer') || el('shop-refill-countdown');
  
  if (refillCountdown) refillCountdown.textContent = formatTime(gameState.shopRefillTimeLeft || 180);
  if (!shopList) return;
  shopList.innerHTML = '';

  SEED_CATALOG.forEach(seed => {
    const card = document.createElement('div');
    card.className = 'shop-item-card wr-rarity-'+seed.rarity;
    const canAfford = gameState.cash >= seed.cost;
    const isStocked = seed.currentStock > 0;

    card.innerHTML = `
      <div class="shop-item-icon">${botanicalIcon(seed.id)}</div>
      <div class="shop-item-name">${seed.name}</div>
      <span class="rarity-tag rarity-${seed.rarity}">${seed.rarity}</span>
      <div class="shop-item-price">${formatCash(seed.cost)}</div>
      <div class="shop-item-stock">Stock: ${seed.currentStock}</div>
      <button class="btn btn-buy ${!canAfford || !isStocked ? 'unaffordable' : ''}" ${!canAfford || !isStocked ? 'disabled' : ''}>
        ${!isStocked ? 'Sold Out' : 'Buy'}
      </button>
    `;

    const buyBtn = card.querySelector('button');
    if (buyBtn && isStocked && canAfford) {
      buyBtn.onclick = () => buySeedItem(seed);
    }
    shopList.appendChild(card);
  });
}

function updateHUD() {
  const cashVal = el('cash-val') || el('currency-amount') || el('cash-amount');
  const levelVal = el('level-val') || el('level-display');
  const fieldName = el('field-name-display') || el('field-title-text') || el('field-title');
  const selectedToolName = el('selected-tool-name');
  const tokenVal = el('fusion-token-count') || el('token-count-display');
  const ogBadge = el('og-badge-hud');
  const rebirthBadge = el('rebirth-badge-hud');
  const rebirthLvlText = el('rebirth-level-hud');
  const rebirthMultText = el('rebirth-mult-hud');

  const idElements = [el('user-id-badge'), el('player-id-hud'), el('player-id-splash')];
  idElements.forEach(elem => {
    if (elem) elem.textContent = `ID: ${myPlayerId}`;
  });
  document.querySelectorAll('.user-id-badge').forEach(elem => {
    elem.textContent = `ID: ${myPlayerId}`;
  });

  if (cashVal) cashVal.textContent = formatCash(gameState.cash);
  if (levelVal) {
    const req = getRequiredXP(gameState.level);
    levelVal.textContent = `🌟 Level ${gameState.level} (${gameState.xp} / ${req} XP)`;
  }
  if (tokenVal) tokenVal.textContent = gameState.fusionTokens || 0;
  if (ogBadge) ogBadge.style.display = gameState.hasOgBadge ? 'inline-flex' : 'none';

  if (rebirthBadge) {
    if (gameState.rebirthLevel > 0) {
      rebirthBadge.classList.remove('hidden');
      if (rebirthLvlText) rebirthLvlText.textContent = gameState.rebirthLevel;
      if (rebirthMultText) rebirthMultText.textContent = `${getRebirthMultiplier().toFixed(1)}×`;
    } else {
      rebirthBadge.classList.add('hidden');
    }
  }

  const bagLabel=el('current-seed-name');if(bagLabel){const seed=getAllGameSeeds().find(s=>s.id===gameState.selectedSeedId);bagLabel.textContent=gameState.selectedTool==='shovel'?'Shovel selected':seed?seed.name+' · '+(gameState.seedInventory[seed.id]||0)+' in bag':'Seed bag';}
  if (fieldName) fieldName.textContent = `Field ${gameState.currentField + 1} / ${gameState.maxFields}`;
  if (selectedToolName) {
    if (gameState.selectedTool === 'shovel') {
      selectedToolName.textContent = "Tool: Shovel";
    } else {
      const allSeeds = getAllGameSeeds();
      const s = allSeeds.find(x => x.id === gameState.selectedSeedId);
      selectedToolName.textContent = `Plant: ${s ? s.icon + ' ' + s.name : 'None'}`;
    }
  }
}

function updateFenceSkin() {
  const fenceStructure = el('fence-structure') || el('farm-area') || el('farm-yard') || document.querySelector('.wooden-fence-structure');
  if (!fenceStructure) return;

  fenceStructure.classList.remove('fence-skin-articular');
  FENCE_SKINS_CATALOG.forEach(s => {
    fenceStructure.classList.remove(`fence-skin-${s.id}`);
  });

  if (gameState.articularSkinActive) {
    fenceStructure.classList.add('fence-skin-articular');
  } else if (gameState.currentFenceSkin && gameState.currentFenceSkin !== 'classic') {
    fenceStructure.classList.add(`fence-skin-${gameState.currentFenceSkin}`);
  }
}

function updateGlobalCycle() {
  const now = getServerTime();
  const CYCLE_LENGTH = 600000;
  const cycleIndex = Math.floor(now / CYCLE_LENGTH);
  const cycleTime = now % CYCLE_LENGTH;
  const phaseEnd = cycleTime < 270000 ? 270000 : cycleTime < 300000 ? 300000 : cycleTime < 570000 ? 570000 : CYCLE_LENGTH;
  const cycleSecondsLeft = Math.ceil((phaseEnd - cycleTime) / 1000);

  gameState.cycleTimeLeft = cycleSecondsLeft;

  if (gameState.weatherOverride) {
    gameState.isPrismaticRain = true;
    gameState.isDay = false;
    gameState.isDawn = false;
    gameState.isDusk = false;
  } else {
    if (cycleTime < 270000) {
      // Daytime (0:00 - 4:30)
      gameState.isDay = true;
      gameState.isDawn = false;
      gameState.isDusk = false;
      gameState.isPrismaticRain = false;
    } else if (cycleTime < 300000) {
      // Dusk (4:30 - 5:00)
      gameState.isDay = true;
      gameState.isDawn = false;
      gameState.isDusk = true;
      gameState.isPrismaticRain = false;
    } else if (cycleTime < 570000) {
      // Nighttime (5:00 - 9:30); admin-only rain
      gameState.isDay = false;
      gameState.isDawn = false;
      gameState.isDusk = false;
      gameState.isPrismaticRain = false;
    } else {
      // Dawn (9:30 - 10:00)
      gameState.isDay = false;
      gameState.isDawn = true;
      gameState.isDusk = false;
      gameState.isPrismaticRain = false;
    }
  }

  gameState.isNaturalRain = !gameState.isPrismaticRain && cycleIndex % 3 === 1 && cycleTime >= 60000 && cycleTime < 180000;
  document.body.classList.toggle('natural-rain-theme',gameState.isNaturalRain);
  updateRainAudio();
  const themeClass = gameState.isPrismaticRain ? 'prismatic-rain-theme' : (gameState.isDawn ? 'dawn-theme' : (gameState.isDusk ? 'dusk-theme' : (gameState.isDay ? 'day-theme' : 'night-theme')));
  if(!document.body.classList.contains(themeClass)){document.body.classList.remove("day-theme","night-theme","dawn-theme","dusk-theme","prismatic-rain-theme");document.body.classList.add(themeClass);}

  const rainLayer = el('prismatic-rain-layer');
  if (rainLayer && gameState.isPrismaticRain && !rainLayer.dataset.ready) {
    rainLayer.dataset.ready='1';
    rainLayer.innerHTML=Array.from({length:48},(_,i)=>`<i class="prism-drop" style="--x:${(i*61.8)%100}%;--h:${i*47%360};--d:${1.1+i%7*.17}s;--delay:-${i*.137}s"></i>`).join('');
    const ground=el('prismatic-globs-layer');
    if(ground)ground.innerHTML=Array.from({length:12},(_,i)=>`<i class="prism-ripple" style="--x:${(i*61.8)%94}%;--y:${48+(i*31.7)%47}%;--h:${i*49%360};--delay:-${i*.31}s"></i>`).join('')+Array.from({length:18},(_,i)=>`<i class="prism-spark" style="--x:${(i*37.7)%98}%;--y:${(i*61.8)%95}%;--delay:-${i*.23}s">✦</i>`).join('');
  }
  const feed=el('weather-feed');
  if(feed){feed.hidden=!(gameState.isPrismaticRain||gameState.isNaturalRain);feed.textContent=gameState.isPrismaticRain?"🌈 Prismatic Rain (Admin Triggered)":"🌧 Natural Rain · 1.25× growth";}
  const cycleLabel = el('cycle-label');
  const cycleTimer = el('cycle-timer');
  const celestialIcon = el('cycle-icon') || el('celestial-icon');

  if (cycleLabel && cycleTimer) {
    cycleTimer.textContent = gameState.isPrismaticRain ? "Admin triggered" : `(${formatTime(cycleSecondsLeft)})`;
    if (gameState.isPrismaticRain) {
      cycleLabel.textContent = "🌧️ Prismatic Rain";
      if (celestialIcon) celestialIcon.textContent = "🌧️";
    } else if (gameState.isNaturalRain) {
      cycleLabel.textContent="🌧 Natural Rain";cycleTimer.textContent=`(${formatTime(Math.ceil((180000-cycleTime)/1000))})`;if(celestialIcon)celestialIcon.textContent="🌧";
    } else if (gameState.isDawn) {
      cycleLabel.textContent = "🌅 Dawn";
      if (celestialIcon) celestialIcon.textContent = "🌅";
    } else if (gameState.isDusk) {
      cycleLabel.textContent = "🌇 Dusk";
      if (celestialIcon) celestialIcon.textContent = "🌇";
    } else if (gameState.isDay) {
      cycleLabel.textContent = "☀️ Daytime";
      if (celestialIcon) celestialIcon.textContent = "☀️";
    } else {
      cycleLabel.textContent = "🌙 Nighttime";
      if (celestialIcon) celestialIcon.textContent = "🌙";
    }
  }
}

function updateShopForCurrentCycle(force = false) {
  const now = getServerTime();
  const REFILL_CYCLE = 180000;
  const currentCycleIndex = Math.floor(now / REFILL_CYCLE);

  gameState.shopRefillTimeLeft = Math.ceil((REFILL_CYCLE - now % REFILL_CYCLE) / 1000);
  if (force || gameState.lastShopCycle !== currentCycleIndex) {
    gameState.lastShopCycle = currentCycleIndex;

    if (isOnline && db) {
      syncGlobalShopStock(currentCycleIndex);
    } else {
      const stockMap = calculateStockForCycle(currentCycleIndex, gameState.restockLuckMultiplier || 1.0);
      SEED_CATALOG.forEach(s => {
        if (stockMap.seeds[s.id] !== undefined) s.currentStock = stockMap.seeds[s.id];
      });
      EVENT_SEED_CATALOG.forEach(s=>{s.currentStock=0;});
      FENCE_SKINS_CATALOG.forEach(skin => {
        if (stockMap.fences[skin.id] !== undefined) skin.currentStock = stockMap.fences[skin.id];
      });
      renderShopItems();
      renderDecorShop();
    }
  }

  const elapsedInRefill = now % REFILL_CYCLE;
  gameState.shopRefillTimeLeft = Math.ceil((REFILL_CYCLE - elapsedInRefill) / 1000);
}

function gameLoop() {
  const now = Date.now();
  const dt = Math.max(0,(now - lastTickTime) / 1000);
  lastTickTime = now;

  gameState.fields.forEach((field, fieldIdx) => {
    if (fieldIdx >= gameState.unlockedFields) return;
    field.forEach(plot => {
      if (plot.crop) {
        const mult = getGrowthMultiplier(plot.crop);
        if (!plot.isReady) {
          const step = (100 / (plot.actualGrowTime || 10)) * mult * dt;
          plot.progress = Math.min(100, plot.progress + step);
          if (plot.progress >= 100) {
            plot.progress = 100;
            plot.isReady = true;
          }
        }

        if (plot.crop.isVine && plot.vineFruits) {
          plot.vineFruits.forEach(fruit => {
            if (!fruit.isReady) {
              const fStep = (100 / (fruit.growTime || 10)) * mult * dt;
              fruit.progress = Math.min(100, fruit.progress + fStep);
              if (fruit.progress >= 100) {
                fruit.progress = 100;
                fruit.isReady = true;
              }
            }
          });
        }
      }
    });
  });

  renderPlots();
  if(el('skip-timer-modal')?.classList.contains('open'))refreshSkipModal();
}

function secondTick() {
  updateGlobalCycle();
  updateShopForCurrentCycle();
  if(el('daily-rewards-modal')?.classList.contains('open'))renderDailyRewards();
  for(const id of ['shop-refill-timer','shop-refill-countdown','decor-refill-timer']){const t=el(id);if(t)t.textContent=formatTime(gameState.shopRefillTimeLeft);}
  if(el('skip-timer-modal')?.classList.contains('open'))refreshSkipModal();
  if(el('vine-modal')?.classList.contains('open')&&!el('skip-timer-modal')?.classList.contains('open'))refreshVineTimers();
  if(el('weather-modal')?.classList.contains('open'))updateWeatherModalContent();
}

function saveGame() {
  const saveKey = isPlaytesterMode ? 'gardenVenture2PlaytesterSave' : 'gardenVenture2Save';
  try {
    localStorage.setItem(saveKey, JSON.stringify(gameState));
  } catch (e) {
    console.warn(e);
  }
}

function loadGame() {
  const saveKey = isPlaytesterMode ? 'gardenVenture2PlaytesterSave' : 'gardenVenture2Save';
  const raw = localStorage.getItem(saveKey);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      gameState = {
        ...createDefaultGameState(),
        ...parsed,
        milestones: parsed.milestones || { since: Date.now(), founded: null, count: 0, earnings: 0, biggest: null, valuable: null },
        seedInventory: { ...createDefaultGameState().seedInventory, ...(parsed.seedInventory || {}) },
        codex: { ...createDefaultGameState().codex, ...(parsed.codex || {}) },
        fusionCodex: { ...createDefaultGameState().fusionCodex, ...(parsed.fusionCodex || {}) },
        holoCodex: { ...createDefaultGameState().holoCodex, ...(parsed.holoCodex || {}) },
        ownedFenceSkins: Array.from(new Set([...(parsed.ownedFenceSkins || ['classic'])]))
      };
      if (gameState.activeFusion) {
        const f=gameState.activeFusion, seed=FUSION_SEED_CATALOG.find(s=>s.id===f.targetSeedId);
        if(seed){gameState.seedInventory[seed.id]=(gameState.seedInventory[seed.id]||0)+1;
          gameState.fusionCodex[seed.id]={discovered:true,timestamp:Date.now()};
          gameState.codex[seed.id]=gameState.codex[seed.id]||{discovered:true,totalHarvested:0};
          if(f.isHoloResult)gameState.holoCodex[seed.id]={discovered:true,timestamp:Date.now()};}
        gameState.activeFusion=null;gameState.fuseSlots=[null,null,null,null];saveGame();
      }
      if (!gameState.fields || gameState.fields.length === 0) {
        initFields();
      }
    } catch (e) {
      console.warn(e);
      gameState = createDefaultGameState();
      initFields();
    }
  } else {
    gameState = createDefaultGameState();
    initFields();
  }
}

function populateAdminDropdowns() {
  const adminSeedSelect = el('admin-seed-select');
  const adminRestockSelect = el('admin-restock-select');
  if (!adminSeedSelect || !adminRestockSelect) return;
  adminSeedSelect.innerHTML = '';
  adminRestockSelect.innerHTML = '';

  const allSeeds = getAllGameSeeds().filter(s=>!s.isEventSeed);
  allSeeds.forEach(s => {
    if (!s) return;
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.icon} ${s.name} (${s.rarity.toUpperCase()})`;
    adminSeedSelect.appendChild(opt);
  });

  SEED_CATALOG.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.icon} ${s.name} (Stock: ${s.currentStock})`;
    adminRestockSelect.appendChild(opt);
  });
}

function setupDOMEventListeners() {
 on('wr-journal-toggle','click',()=>{const b=el('wr-milestones');b.hidden=!b.hidden;el('wr-journal-toggle').setAttribute('aria-expanded',String(!b.hidden));renderMilestones();});
  on('btn-confirm-skip','click',confirmGrowthSkip);
  on('btn-close-skip','click',()=>{currentSkipTarget=null;closeModal(el('skip-timer-modal'));});
  on('btn-market-back','click',renderSellMainOptions);
  on('qty-max-btn','click',()=>{const g=sellQuantityState.selectedCropGroup;if(g){sellQuantityState.quantityToSell=g.items.length;renderSellQuantityPicker();}});
  on('wr-music-toggle','click',()=>{gameState.bgmMuted=!gameState.bgmMuted;if(lofiTimer)clearInterval(lofiTimer);lofiTimer=null;if(!gameState.bgmMuted){initAudioContext();playNextLofiChord();lofiTimer=setInterval(playNextLofiChord,gameState.isDay?3400:4500);}renderSettingsAudio();saveGame();});
  on('wr-sfx-toggle','click',()=>{gameState.sfxMuted=!gameState.sfxMuted;renderSettingsAudio();saveGame();});
  on('shop-index-link','click',()=>{closeModal(el('shop-modal'));renderIndexCodex();openModal(el('index-modal'));});
  on('btn-open-daily-rewards', 'click', openDailyRewardsModal);
  on('btn-daily-rewards', 'click', openDailyRewardsModal);
  on('close-daily-rewards-btn', 'click', () => closeModal(el('daily-rewards-modal')));
  on('btn-claim-daily-reward', 'click', claimDailyReward);

  on('shovel-btn', 'click', () => {
    gameState.selectedTool = gameState.selectedTool === 'shovel' ? 'plant' : 'shovel';
    const sBtn = el('shovel-btn');
    if (sBtn) sBtn.classList.toggle('tool-active', gameState.selectedTool === 'shovel');
    updateHUD();
  });

  on('seed-bag-btn', 'click', () => toggleDrawer(el('seed-bag-drawer')));
  on('close-drawer-btn', 'click', () => closeDrawer(el('seed-bag-drawer')));
  on('tab-seeds-btn', 'click', () => { gameState.activeDrawerTab = 'seeds'; renderSeedDrawer(); });
  on('tab-produce-btn', 'click', () => { gameState.activeDrawerTab = 'produce'; renderSeedDrawer(); });

  document.querySelectorAll('[data-index-filter]').forEach(b=>b.addEventListener('click',()=>{rbIndexFilter=b.dataset.indexFilter;renderIndexCodex();}));
  on('index-rarity','change',renderIndexCodex);
  on('open-index-btn', 'click', () => {
    renderIndexCodex();
    openModal(el('index-modal'));
  });

  on('btn-shop-open-index', 'click', () => {
    renderIndexCodex();
    openModal(el('index-modal'));
  });
  
  on('close-index-btn', 'click', () => closeModal(el('index-modal')));
  on('close-index-bottom-btn', 'click', () => closeModal(el('index-modal')));

  on('sell-btn', 'click', () => {
    if (gameState.produceInventory.length === 0) {
      showToast("❌ Harvest Bag is empty!");
      return;
    }
    openModal(el('sell-modal'));
    renderSellMainOptions();
  });
  
  on('close-sell-btn', 'click', () => closeModal(el('sell-modal')));

  on('btn-sell-all-modal', 'click', () => {
    if (gameState.produceInventory.length === 0) return;
    const payout = calculateCashYield(gameState.produceInventory);
    gameState.cash += payout; gameState.milestones.earnings += payout;
    const count = gameState.produceInventory.length;
    gameState.produceInventory = [];
    playSFX('sell');
    createFloatingText(window.innerWidth / 2, window.innerHeight / 2, `+${formatCash(payout)}! 💰`, "#ffd54f");
    showToast(`💰 Sold all ${count} items for ${formatCash(payout)}!`);
    updateHUD();
    saveGame();
    closeModal(el('sell-modal'));
  });

  on('btn-sell-select-modal', 'click', renderSellItemPicker);


  on('qty-minus-btn', 'click', () => {
    if (sellQuantityState.quantityToSell > 1) {
      sellQuantityState.quantityToSell--;
      renderSellQuantityPicker();
    }
  });

  on('qty-plus-btn', 'click', () => {
    const g = sellQuantityState.selectedCropGroup;
    if (g && sellQuantityState.quantityToSell < g.items.length) {
      sellQuantityState.quantityToSell++;
      renderSellQuantityPicker();
    }
  });

  on('qty-confirm-sell-btn', 'click', () => {
    const g = sellQuantityState.selectedCropGroup;
    if (!g) return;
    const toSell = g.items.slice(0, sellQuantityState.quantityToSell);
    const p = calculateCashYield(toSell);
    gameState.cash += p; gameState.milestones.earnings += p;
    toSell.forEach(item => {
      const idx = gameState.produceInventory.findIndex(x => x.id === item.id);
      if (idx !== -1) gameState.produceInventory.splice(idx, 1);
    });
    playSFX('sell');
    createFloatingText(window.innerWidth / 2, window.innerHeight / 2, `+${formatCash(p)}! 💰`, "#ffd54f");
    showToast(`💰 Sold ${toSell.length}x ${g.name}!`);
    updateHUD();
    saveGame();
    if (gameState.produceInventory.length === 0) {
      closeModal(el('sell-modal'));
    } else {
      renderSellItemPicker();
    }
  });

  on('qty-back-btn', 'click', renderSellItemPicker);

  on('btn-start-bargain', 'click', () => {
    if (gameState.cash < currentBargainFee) {
      showToast("❌ Not enough cash for appraisal!");
      return;
    }
    if (gameState.produceInventory.length === 0) return;

    gameState.cash -= currentBargainFee;
    updateHUD();

    const roll = Math.random();
    let mult = 1.0;
    let desc = "Standard Offer";

    if (roll < 0.35) {
      mult = 0.65;
      desc = "📉 Lowball Offer (0.65×)";
    } else if (roll < 0.70) {
      mult = 1.4;
      desc = "📈 Premium Offer (1.4×)";
    } else if (roll < 0.92) {
      mult = 2.2;
      desc = "🔥 Fortune Offer (2.2×)";
    } else {
      mult = 5.0;
      desc = "🌟 JACKPOT OFFER (5.0×)";
    }

    currentBargainMultiplier = mult;
    currentBargainPayout = Math.round(currentBargainBase * mult);

    const projectedCashEl = el('npc-projected-cash');
    const dialogueEl = el('npc-dialogue-text');
    const offerTierEl = el('npc-offer-tier');
    const btnStart = el('btn-start-bargain');
    const btnAccept = el('btn-accept-bargain');
    const btnDecline = el('btn-decline-bargain');
    const dailyDealWrapper = el('daily-deal-wrapper');

    if (projectedCashEl) projectedCashEl.textContent = formatCash(currentBargainPayout);
    if (dialogueEl) dialogueEl.textContent = `"Offer ready!"`;
    if (offerTierEl) {
      offerTierEl.textContent = desc;
      offerTierEl.classList.remove('hidden');
    }
    if (btnStart) btnStart.classList.add('hidden');
    if (btnAccept) btnAccept.classList.remove('hidden');
    if (btnDecline) btnDecline.classList.remove('hidden');
    if (dailyDealWrapper) dailyDealWrapper.classList.remove('hidden');
  });

  on('btn-daily-deal', 'click', () => {
    const TWELVE_HOURS = 12 * 60 * 60 * 1000;
    if (Date.now() - (gameState.lastDailyDealTime || 0) < TWELVE_HOURS) {
      showToast("⏳ Daily Deal on cooldown!");
      return;
    }
    gameState.lastDailyDealTime = Date.now();
    isDailyDealActive = true;
    currentBargainMultiplier = 20.0;
    currentBargainPayout = Math.round(currentBargainBase * 20.0);

    const projectedCashEl = el('npc-projected-cash');
    const dialogueEl = el('npc-dialogue-text');
    const offerTierEl = el('npc-offer-tier');
    if (projectedCashEl) projectedCashEl.textContent = formatCash(currentBargainPayout);
    if (dialogueEl) dialogueEl.textContent = `"20× BOOST ACTIVATED!"`;
    if (offerTierEl) {
      offerTierEl.textContent = "🔥 20X BOOST ACTIVE!";
      offerTierEl.classList.remove('hidden');
    }
    playSFX('mutate');
    updateDailyDealTimer();
    saveGame();
  });

  on('btn-accept-bargain', 'click', () => {
    if (gameState.produceInventory.length === 0) return;
    gameState.cash += currentBargainPayout;
    const count = gameState.produceInventory.length;
    gameState.produceInventory = [];
    playSFX('sell');
    createFloatingText(window.innerWidth / 2, window.innerHeight / 2, `+${formatCash(currentBargainPayout)}! 💰`, "#69f0ae");
    showToast(`💰 Sold ${count} items for ${formatCash(currentBargainPayout)}!`);
    updateHUD();
    saveGame();
    closeModal(el('sell-modal'));
  });

  on('btn-decline-bargain', 'click', () => {
    showToast("Deal declined.");
    renderSellMainOptions();
  });

  on('btn-bargain-back', 'click', renderSellMainOptions);

  on('shop-btn', 'click', () => { renderShopItems(); openModal(el('shop-modal')); });
  on('close-shop-btn', 'click', () => closeModal(el('shop-modal')));
  on('decor-btn', 'click', () => { renderDecorShop(); refreshDecorReward(); openModal(el('decor-modal')); });
  on('close-decor-btn', 'click', () => closeModal(el('decor-modal')));

  on('tab-fence-skins-btn', 'click', () => {
    const tabFence = el('tab-fence-skins-btn');
    const tabSpecial = el('tab-special-skins-btn');
    const listFence = el('fence-skins-list');
    const listSpecial = el('special-skins-list');
    if (tabFence) tabFence.classList.add('active');
    if (tabSpecial) tabSpecial.classList.remove('active');
    if (listFence) listFence.classList.remove('hidden');
    if (listSpecial) listSpecial.classList.add('hidden');
  });

  on('tab-special-skins-btn', 'click', () => {
    const tabFence = el('tab-fence-skins-btn');
    const tabSpecial = el('tab-special-skins-btn');
    const listFence = el('fence-skins-list');
    const listSpecial = el('special-skins-list');
    if (tabSpecial) tabSpecial.classList.add('active');
    if (tabFence) tabFence.classList.remove('active');
    if (listSpecial) listSpecial.classList.remove('hidden');
    if (listFence) listFence.classList.add('hidden');
    refreshDecorReward();
  });

  on('articular-skin-toggle-btn', 'click', () => {
    const requiredSeeds = getRequiredCodexSeeds();
    let discoveredCount = 0;
    requiredSeeds.forEach(s => {
      if (gameState.codex[s.id] && gameState.codex[s.id].discovered) discoveredCount++;
    });

    if (discoveredCount >= requiredSeeds.length) {
      gameState.articularSkinActive = !gameState.articularSkinActive;
      updateFenceSkin();
      showToast(gameState.articularSkinActive ? "✨ Equipped Artistic Promise!" : "Equipped standard fence.");
      saveGame();refreshDecorReward();
    } else {
      closeModal(el('decor-modal'));renderIndexCodex();openModal(el('index-modal'));
    }
  });

  on('prev-field-btn', 'click', () => {
    if (gameState.currentField > 0) {
      gameState.currentField--;
      updateHUD();
      renderPlots();
    }
  });

  on('next-field-btn', 'click', () => {
    if (gameState.currentField < gameState.maxFields - 1) {
      gameState.currentField++;
      updateHUD();
      renderPlots();
    }
  });

  on('btn-unlock-field', 'click', () => {
    const req = FIELD_LEVEL_REQS[gameState.currentField];
    if (gameState.level >= req) {
      gameState.unlockedFields++;
      playSFX('sell');
      showToast(`🎉 Field ${gameState.currentField + 1} Unlocked!`);
      updateHUD();
      renderPlots();
      saveGame();
    } else {
      showToast(`❌ Requires Level ${req}!`);
    }
  });

  on('rebirth-btn', 'click', () => {
    renderRebirthModal();
    openModal(el('rebirth-modal'));
  });
  
  on('close-rebirth-btn', 'click', () => closeModal(el('rebirth-modal')));

  on('tab-rebirth-shrine', 'click', () => {
    const tabShrine = el('tab-rebirth-shrine');
    const tabPerks = el('tab-rebirth-perks');
    const viewShrine = el('rebirth-shrine-view');
    const viewPerks = el('rebirth-perks-view');
    if (tabShrine) tabShrine.classList.add('active');
    if (tabPerks) tabPerks.classList.remove('active');
    if (viewShrine) viewShrine.classList.remove('hidden');
    if (viewPerks) viewPerks.classList.add('hidden');
    renderRebirthModal();
  });

  on('tab-rebirth-perks', 'click', () => {
    const tabShrine = el('tab-rebirth-shrine');
    const tabPerks = el('tab-rebirth-perks');
    const viewShrine = el('rebirth-shrine-view');
    const viewPerks = el('rebirth-perks-view');
    if (tabPerks) tabPerks.classList.add('active');
    if (tabShrine) tabShrine.classList.remove('active');
    if (viewPerks) viewPerks.classList.remove('hidden');
    if (viewShrine) viewShrine.classList.add('hidden');
  });

  on('btn-do-rebirth', 'click', () => {
    const reqs = getRebirthRequirements();
    if (gameState.level >= reqs.levelReq && gameState.cash >= reqs.cashReq) {
      gameState.rebirthLevel++;
      gameState.cash = 50;
      gameState.level = 1;
      gameState.xp = 0;
      gameState.unlockedFields = 1;
      gameState.currentField = 0;
      gameState.produceInventory = [];
      initFields();

      playSFX('rebirth');
      createFloatingText(window.innerWidth / 2, window.innerHeight / 2 - 60, `REBIRTH ${gameState.rebirthLevel}! ♻️✨`, "#00e5ff");
      showToast(`🎉 Ascended to Rebirth ${gameState.rebirthLevel}!`);

      updateHUD();
      renderPlots();
      renderRebirthModal();
      saveGame();
      closeModal(el('rebirth-modal'));
    }
  });

  on('settings-btn', 'click', () => {
    const statsSummaryEl = el('stats-summary');
    if (statsSummaryEl) {
      statsSummaryEl.innerHTML='<div class="wr-settings-profile"><span>🌻</span><div><small>YOUR GARDEN</small><strong></strong><small>Level '+gameState.level+' gardener</small></div></div><div class="wr-stats-grid"></div>';
      statsSummaryEl.querySelector('strong').textContent=myPlayerId;
      const grid=statsSummaryEl.querySelector('.wr-stats-grid');
      for(const [label,value] of [['Fields',gameState.unlockedFields+' / '+gameState.maxFields],['Harvest bag',gameState.produceInventory.length],['Garden cash',formatCash(gameState.cash)],['Legacy rank',gameState.rebirthLevel],['Legacy tokens',gameState.fusionTokens||0]]){const cell=document.createElement('div');cell.innerHTML='<small></small><strong></strong>';cell.firstChild.textContent=label;cell.lastChild.textContent=value;grid.appendChild(cell);}
    }
    renderSettingsAudio();
    openModal(el('settings-modal'));
  });
  
  on('close-settings-btn', 'click', () => closeModal(el('settings-modal')));

  on('btn-verify-gv1', 'click', () => {
    const inp = el('gv1-verify-code');
    const code = inp ? inp.value.trim().toUpperCase() : '';
    if (code === 'GV1VET') {
      gameState.isGv1Veteran = true;
      gameState.seedInventory['venturebloom'] = (gameState.seedInventory['venturebloom'] || 0) + 1;
      localStorage.setItem('gv1_veteran_key', 'true');
      showToast("🏆 Veteran Verified! +1 VentureBloom Seed granted!");
      playSFX('mutate');
      saveGame();
      updateHUD();
    } else {
      showToast("❌ Invalid Code!");
    }
  });

  on('btn-open-playtester-menu', 'click', () => {
    const status = el('playtester-mode-status');
    const btnToggle = el('btn-toggle-playtester-mode');
    if (status) status.textContent = isPlaytesterMode ? "🧪 Playtester Mode" : "🏠 Main Mode";
    if (btnToggle) btnToggle.textContent = isPlaytesterMode ? "Exit Playtester Mode" : "Enter Playtester Mode";
    openModal(el('playtester-modal'));
    closeModal(el('settings-modal'));
  });
  
  on('close-playtester-btn', 'click', () => {
    closeModal(el('playtester-modal'));
    openModal(el('settings-modal'));
  });

  on('btn-toggle-playtester-mode', 'click', () => {
    saveGame();
    isPlaytesterMode = !isPlaytesterMode;
    loadGame();
    updateHUD();
    renderPlots();
    showToast(isPlaytesterMode ? "Switched to Playtester Mode!" : "Switched to Main Mode!");
  });

  on('btn-reset-playtester', 'click', () => {
    playtesterActionPending = 'reset';
    openModal(el('playtester-confirm-modal'));
  });

  on('btn-confirm-playtester-action', 'click', () => {
    localStorage.removeItem('gardenVenture2PlaytesterSave');
    if (isPlaytesterMode) {
      gameState = createDefaultGameState();
      initFields();
      updateHUD();
      renderPlots();
    }
    closeModal(el('playtester-confirm-modal'));
    showToast("🧪 Playtester Data Cleared!");
  });
  
  on('btn-cancel-playtester-action', 'click', () => closeModal(el('playtester-confirm-modal')));

  on('btn-open-admin-auth', 'click', () => {
    const p1 = el('admin-pass-1');
    const p2 = el('admin-pass-2');
    if (p1) p1.value = '';
    if (p2) p2.value = '';
    openModal(el('admin-login-modal'));
    closeModal(el('settings-modal'));
  });
  
  on('btn-close-admin-login', 'click', () => closeModal(el('admin-login-modal')));

  function submitAdminLogin() {
    const p1 = el('admin-pass-1') ? el('admin-pass-1').value.trim() : '';
    const p2 = el('admin-pass-2') ? el('admin-pass-2').value.trim() : '';
    if (p1 === '0313' && p2 === '789') {
      isAdminAuthenticated = true;
      closeModal(el('admin-login-modal'));
      populateAdminDropdowns();
      openModal(el('admin-modal'));
      showToast("🛡️ Admin Suite Unlocked!");
    } else {
      showToast("❌ Invalid Passwords! Requires Code 1 & Code 2.");
    }
  }

  on('btn-submit-admin', 'click', submitAdminLogin);

  const pass1 = el('admin-pass-1');
  const pass2 = el('admin-pass-2');
  if (pass1) {
    pass1.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submitAdminLogin();
    });
  }
  if (pass2) {
    pass2.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submitAdminLogin();
    });
  }

  on('admin-btn-trigger-luck', 'click', () => {
    const lVal = el('admin-luck-select') ? Number(el('admin-luck-select').value) : 2;
    const scope = el('admin-target-scope') ? el('admin-target-scope').value : 'global';
    if (scope === 'global' && db) {
      db.ref('globalRestockLuck').set({ multiplier: lVal, timestamp: getServerTime() });
      showToast(`Global Luck set to ${lVal}X for everyone!`);
    } else {
      gameState.restockLuckMultiplier = lVal;
      gameState.lastShopCycle = null;
      updateShopForCurrentCycle();
      showToast(`Local Luck set to ${lVal}X!`);
    }
  });

  on('admin-btn-toggle-weather', 'click', () => {
    const willRain = !gameState.weatherOverride;
    if (db) {
      db.ref('globalWeatherOverride').set({ active: willRain, timestamp: getServerTime() });
    }
    gameState.weatherOverride = willRain;
    updateGlobalCycle();
    updateHUD();
    showToast(willRain ? "🌈 Prismatic Rain (Admin Triggered)" : "☀️ Natural Weather Restored");
  });

  on('admin-btn-grant', 'click', () => {
    const sId = el('admin-seed-select') ? el('admin-seed-select').value : 'carrot';
    if (EVENT_SEED_CATALOG.some(s=>s.id===sId)) return;
    const qty = el('admin-seed-qty') ? Math.max(1, Number(el('admin-seed-qty').value)) : 5;
    const scope = el('admin-target-scope') ? el('admin-target-scope').value : 'local';

    if (scope === 'global' && db) {
      db.ref('adminCommands').push({ type: 'seed', seedId: sId, amount: qty, timestamp: getServerTime() });
      showToast(`Granted ${qty}x ${sId} to Everyone!`);
    } else {
      gameState.seedInventory[sId] = (gameState.seedInventory[sId] || 0) + qty;
      updateHUD();
      showToast(`Granted ${qty}x ${sId}!`);
    }
  });

  on('admin-btn-grant-og', 'click', () => {
    const qty = el('admin-og-seed-qty') ? Math.max(1, Number(el('admin-og-seed-qty').value)) : 1;
    const scope = el('admin-target-scope') ? el('admin-target-scope').value : 'local';

    if (scope === 'global' && db) {
      db.ref('adminCommands').push({ type: 'seed', seedId: 'venturebloom', amount: qty, timestamp: getServerTime() });
      showToast(`Granted ${qty}x VentureBloom (OG) to Everyone!`);
    } else {
      gameState.seedInventory['venturebloom'] = (gameState.seedInventory['venturebloom'] || 0) + qty;
      updateHUD();
      showToast(`Granted ${qty}x VentureBloom (OG)!`);
    }
  });

  on('admin-btn-grant-cash', 'click', () => {
    const amt = el('admin-cash-qty') ? Math.max(1, Number(el('admin-cash-qty').value)) : 1000000;
    const scope = el('admin-target-scope') ? el('admin-target-scope').value : 'local';

    if (scope === 'global' && db) {
      db.ref('adminCommands').push({ type: 'cash', amount: amt, timestamp: getServerTime() });
      showToast(`Sent ${formatCash(amt)} to Everyone!`);
    } else {
      gameState.cash += amt;
      updateHUD();
      playSFX('sell');
      showToast(`Added ${formatCash(amt)}!`);
    }
  });

  on('admin-btn-skip-grow', 'click', () => {
    const scope = el('admin-target-scope') ? el('admin-target-scope').value : 'local';
    if (scope === 'global' && db) {
      db.ref('adminCommands').push({ type: 'skipGrow', timestamp: getServerTime() });
      showToast(`Matured all crops for Everyone!`);
    } else {
      gameState.fields.forEach(field => {
        field.forEach(p => {
          if (p.crop && !p.isReady) {
            p.progress = 100;
            p.isReady = true;
          }
        });
      });
      playSFX('sell');
      updateHUD();
      renderPlots();
      showToast("Matured all crops!");
    }
  });

  on('admin-btn-broadcast', 'click', () => {
    const msg = el('admin-broadcast-msg') ? el('admin-broadcast-msg').value.trim() : '';
    if (msg && db) {
      db.ref('adminCommands').push({ type: 'broadcast', message: msg, timestamp: getServerTime() });
      el('admin-broadcast-msg').value = '';
    }
  });

  on('btn-close-admin-suite', 'click', () => closeModal(el('admin-modal')));

  on('btn-open-reset-confirm', 'click', () => {
    openModal(el('reset-confirm-modal'));
    closeModal(el('settings-modal'));
  });

  on('btn-confirm-reset', 'click', () => {
    if (isPlaytesterMode) {
      localStorage.removeItem('gardenVenture2PlaytesterSave');
    } else {
      localStorage.removeItem('gardenVenture2Save');
      localStorage.removeItem('gv1_veteran_key');
      localStorage.removeItem('gv2_admin_auth');
    }
    
    gameState = createDefaultGameState();
    document.body.className = 'dawn-theme';

    initFields();
    updateFenceSkin();
    updateHUD();
    renderPlots();
    
    closeModal(el('reset-confirm-modal'));
    showToast("♻️ Save Data reset!");
    setTimeout(() => { location.reload(); }, 500);
  });
  
  on('btn-cancel-reset', 'click', () => closeModal(el('reset-confirm-modal')));

  on('friends-btn', 'click', () => openModal(el('friends-modal')));
  on('close-friends-btn', 'click', () => closeModal(el('friends-modal')));

  on('tab-public-trade', 'click', () => {
    const tabPublic = el('tab-public-trade');
    const tabPrivate = el('tab-private-trade');
    const tabChat = el('tab-global-chat');
    const viewPublic = el('public-trade-view');
    const viewPrivate = el('private-trade-view');
    const viewChat = el('global-chat-view');
    if (tabPublic) tabPublic.classList.add('active');
    if (tabPrivate) tabPrivate.classList.remove('active');
    if (tabChat) tabChat.classList.remove('active');
    if (viewPublic) viewPublic.classList.remove('hidden');
    if (viewPrivate) viewPrivate.classList.add('hidden');
    if (viewChat) viewChat.classList.add('hidden');
  });

  on('tab-private-trade', 'click', () => {
    const tabPublic = el('tab-public-trade');
    const tabPrivate = el('tab-private-trade');
    const tabChat = el('tab-global-chat');
    const viewPublic = el('public-trade-view');
    const viewPrivate = el('private-trade-view');
    const viewChat = el('global-chat-view');
    if (tabPrivate) tabPrivate.classList.add('active');
    if (tabPublic) tabPublic.classList.remove('active');
    if (tabChat) tabChat.classList.remove('active');
    if (viewPrivate) viewPrivate.classList.remove('hidden');
    if (viewPublic) viewPublic.classList.add('hidden');
    if (viewChat) viewChat.classList.add('hidden');
  });

  on('tab-global-chat', 'click', () => {
    const tabPublic = el('tab-public-trade');
    const tabPrivate = el('tab-private-trade');
    const tabChat = el('tab-global-chat');
    const viewPublic = el('public-trade-view');
    const viewPrivate = el('private-trade-view');
    const viewChat = el('global-chat-view');
    if (tabChat) tabChat.classList.add('active');
    if (tabPublic) tabPublic.classList.remove('active');
    if (tabPrivate) tabPrivate.classList.remove('active');
    if (viewChat) viewChat.classList.remove('hidden');
    if (viewPublic) viewPublic.classList.add('hidden');
    if (viewPrivate) viewPrivate.classList.add('hidden');
    const chatContainer = el('chat-messages-container');
    if (chatContainer) chatContainer.scrollTop = chatContainer.scrollHeight;
  });

  on('btn-send-private-trade', 'click', () => {
    const privateTradeIdInput = el('private-trade-id-input');
    const t = privateTradeIdInput ? privateTradeIdInput.value.trim() : '';
    if (t && t !== myPlayerId) sendTradeRequest(t);
  });

  on('btn-decline-trade', 'click', () => {
    if (db) db.ref('players/' + myPlayerId + '/tradeRequest').remove();
    closeModal(el('trade-request-modal'));
  });

  on('btn-accept-trade', 'click', () => {
    const p = pendingTradeReq;
    const tId = myPlayerId + "_" + p + "_" + Date.now();
    if (db) {
      db.ref('trades/' + tId).set({ p1: myPlayerId, p2: p, p1Ready: false, p2Ready: false, status: 'negotiating' });
      db.ref('players/' + myPlayerId + '/tradeRequest').remove();
      db.ref('players/' + myPlayerId).update({ activeTrade: tId, inTrade: true });
      db.ref('players/' + p).update({ activeTrade: tId, inTrade: true });
    }
  });

  on('btn-trade-cancel', 'click', () => {
    if (currentTradeId && db) db.ref('trades/' + currentTradeId).update({ status: 'cancelled' });
  });

  on('btn-trade-ready', 'click', () => {
    if (currentTradeId && db) {
      amIReady = !amIReady;
      db.ref('trades/' + currentTradeId).once('value', snap => {
        const t = snap.val();
        if (t) {
          const mk = t.p1 === myPlayerId ? 'p1Ready' : 'p2Ready';
          const tk = t.p1 === myPlayerId ? 'p2Ready' : 'p1Ready';
          db.ref('trades/' + currentTradeId).update({ [mk]: amIReady });
          if (amIReady && t[tk] === true) db.ref('trades/' + currentTradeId).update({ status: 'completed' });
        }
      });
    }
  });

  on('btn-open-backpack', 'click', () => {
    if (amIReady) return;
    openModal(el('trade-backpack-modal'));
    renderTradeBackpack('seeds');
  });
  
  on('btn-close-trade-backpack', 'click', () => closeModal(el('trade-backpack-modal')));
  on('trade-tab-seeds', 'click', () => renderTradeBackpack('seeds'));
  on('trade-tab-produce', 'click', () => renderTradeBackpack('produce'));

  on('btn-send-chat', 'click', () => {
    const chatInput = el('chat-input');
    const msg = chatInput ? chatInput.value.trim() : '';
    if (msg !== '' && isOnline && !isPlaytesterMode && db) {
      db.ref('chat').push({ sender: myPlayerId, text: msg, timestamp: getServerTime() });
      chatInput.value = '';
    }
  });

  on('status-banner', 'click', () => {
    updateWeatherModalContent();
    openModal(el('weather-modal'));
  });
  on('weather-click-area', 'click', () => {
    updateWeatherModalContent();
    openModal(el('weather-modal'));
  });
  on('close-weather-btn', 'click', () => closeModal(el('weather-modal')));

  on('harvest-all-vine-btn', 'click', () => {
    if (gameState.selectedVinePlotIndex === null) return;
    const p = gameState.fields[gameState.currentField][gameState.selectedVinePlotIndex];
    if (!p || !p.vineFruits) return;
    let hCount = 0;

    p.vineFruits.forEach(f => {
      if (f.isReady) {
        const sKg = f.rolledKg || p.crop.minKg || 20;
        const earn = calculateProduceEarnings(p.crop.baseSellPrice, sKg, true, p.isHoloMutated);
        addXP(Math.ceil((p.crop.baseGrowTime * 1.5) / (p.crop.maxFruits || 3)));
        gameState.produceInventory.push({ id: Date.now() + Math.random(), seedId: p.crop.id, name: f.name, icon: f.icon, kg: sKg, meters: f.rolledMeters || 1.0, value: earn, isHolo: p.isHoloMutated });
        recordHarvest(gameState.produceInventory[gameState.produceInventory.length-1]);
        f.progress = 0;
        f.isReady = false;
        const rs = rollFruitStats(p.crop);
        f.rolledKg = rs.fruitKg;
        f.growTime = rs.fruitGrowTime;
        f.rolledMeters = rs.fruitMeters;
        hCount++;
      }
    });

    if (hCount > 0) {
      playSFX('harvest');
      showToast(`🎒 Harvested ${hCount} vine crops!`);
      updateHUD();
      renderVineModalContent();
      saveGame();
    }
  });

  on('close-vine-btn', 'click', () => closeModal(el('vine-modal')));

  on('admin-btn-restock', 'click', () => {
    const sId = el('admin-restock-select') ? el('admin-restock-select').value : 'carrot';
    const qty = el('admin-restock-qty') ? Math.max(1, Number(el('admin-restock-qty').value)) : 5;
    const scope = el('admin-target-scope') ? el('admin-target-scope').value : 'local';

    if (scope === 'global' && db) {
      db.ref('shopStock/seeds/' + sId).set(qty);
      db.ref('adminCommands').push({ type: 'restock', seedId: sId, amount: qty, timestamp: getServerTime() });
      showToast(`🛒 Restocked ${sId} to ${qty} for Everyone!`);
    } else {
      const s = SEED_CATALOG.find(x => x.id === sId);
      if (s) s.currentStock = qty;
      renderShopItems();
      showToast(`Stock updated!`);
    }
  });

  window.addEventListener('keydown', (e) => {
    if(e.defaultPrevented || document.querySelector('.modal.open') || document.querySelector('.seed-drawer.open'))return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName==='SELECT')) return;
    if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'Q') {
      if (gameState.currentField > 0) {
        gameState.currentField--;
        updateHUD();
        renderPlots();
      }
    } else if (e.key === 'ArrowRight' || e.key === 'e' || e.key === 'E') {
      if (gameState.currentField < gameState.maxFields - 1) {
        gameState.currentField++;
        updateHUD();
        renderPlots();
      }
    } else if (e.key === 's' || e.key === 'S') {
      gameState.selectedTool = gameState.selectedTool === 'shovel' ? 'plant' : 'shovel';
      const sBtn = el('shovel-btn');
      if (sBtn) sBtn.classList.toggle('tool-active', gameState.selectedTool === 'shovel');
      updateHUD();
    }
  });
}

function initSplashScreen() {
  const ss = el('splash-screen');
  const pf = el('splash-progress-fill');
  const pe = el('splash-prompt');
  if (!ss) return;
  
  let p = 0;
  const int = setInterval(() => {
    p += 5.0;
    if (p > 100) p = 100;
    if (pf) pf.style.width = `${p}%`;
    if (p >= 100) {
      clearInterval(int);
      if (pe) {
        pe.textContent = 'PRESS TO START';
        pe.classList.add('ready-start');
      }
    }
  }, 20);
  
  function dismissSplash() {
    if(ss.classList.contains('fade-out'))return;
    initAudioContext();
    if (!gameState.bgmMuted) {
      if (lofiTimer) clearInterval(lofiTimer);
      playNextLofiChord();
      lofiTimer = setInterval(playNextLofiChord, gameState.isDay ? 3400 : 4500);
    }
    playSFX('harvest');
    ss.classList.add('fade-out');
    setTimeout(() => { ss.style.display = 'none'; }, 300);
  }

  ss.addEventListener('pointerdown', dismissSplash);
  ss.addEventListener('click', dismissSplash);
}

// Gamepad: D-pad / left stick navigate, A select, B back, X shop, Y bag, LB/RB fields.
function initRebloomController(){
 if(!navigator.getGamepads)return;
 let prev=[],lastMove=0,selected=null;
 let carrotOn=localStorage.getItem('gv2-carrot-cursor')==='1', speed=Number(localStorage.getItem('gv2-carrot-speed'))||800;
 let cx=innerWidth/2,cy=innerHeight/2,frame=performance.now(),connected=false,hover=null;
 const cursor=document.createElement('div');cursor.id='wr-carrot-cursor';cursor.hidden=true;cursor.setAttribute('aria-hidden','true');cursor.innerHTML='<svg viewBox="0 0 80 96"><path d="M7 5 L61 33 L40 41 L49 64 L34 70 L25 46 L13 61Z" fill="#ef9c48" stroke="#744b30" stroke-width="3" stroke-linejoin="round"/><path d="M36 67 Q18 67 21 82 Q33 84 40 72 Q43 92 52 85 Q55 74 45 64" fill="#689b49" stroke="#38663a" stroke-width="2"/><path d="M14 16 L22 39" stroke="#ffd69b" stroke-width="3" stroke-linecap="round"/></svg>';document.body.append(cursor);
 const toggle=el('wr-carrot-toggle'),range=el('wr-carrot-speed');
 function sync(){toggle.textContent='🥕 Carrot Arrow · '+(carrotOn?'On':'Off');toggle.setAttribute('aria-pressed',String(carrotOn));range.value=speed;cursor.hidden=!(carrotOn&&connected);document.body.classList.toggle('wr-carrot-active',!cursor.hidden);if(cursor.hidden&&hover){hover.classList.remove('wr-carrot-hover');hover=null;}}
 toggle.addEventListener('click',()=>{carrotOn=!carrotOn;localStorage.setItem('gv2-carrot-cursor',carrotOn?'1':'0');if(selected)delete selected.dataset.rbFocus;selected=null;sync();});range.addEventListener('input',()=>{speed=Number(range.value);localStorage.setItem('gv2-carrot-speed',String(speed));});sync();
 const axis=v=>Math.abs(v||0)<.17?0:Math.sign(v)*(Math.abs(v)-.17)/.83;
 function target(){return document.elementFromPoint(cx,cy);}
 function animate(now){const dt=Math.min(.05,(now-frame)/1000);frame=now;const p=Array.from(navigator.getGamepads()).find(Boolean);if(connected!==!!p){connected=!!p;sync();}if(carrotOn&&p){cx=Math.max(0,Math.min(innerWidth-1,cx+axis(p.axes[0])*speed*dt));cy=Math.max(0,Math.min(innerHeight-1,cy+axis(p.axes[1])*speed*dt));cursor.style.left=cx+'px';cursor.style.top=cy+'px';const t=target();const next=t?.closest('button,.plot,.seed-select-card,.index-entry-header,.shop-catalog-item,input,select');if(next!==hover){hover?.classList.remove('wr-carrot-hover');hover=next;hover?.classList.add('wr-carrot-hover');}const sy=axis(p.axes[3]);if(sy){let n=t;while(n&&n!==document.body){if(/auto|scroll/.test(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight){n.scrollTop+=sy*650*dt;break;}n=n.parentElement;}}}requestAnimationFrame(animate);}requestAnimationFrame(animate);
 function carrotClick(){const t=target();if(!t)return;cursor.classList.remove('wr-carrot-press');void cursor.offsetWidth;cursor.classList.add('wr-carrot-press');const n=t.closest('button,input,select,textarea,a,.plot,.seed-select-card,.index-entry-header,.shop-catalog-item')||t;if(n.disabled)return;if(n.matches('input,select,textarea'))n.focus();n.click();}

 const visible=n=>n && !n.disabled && n.getClientRects().length && getComputedStyle(n).visibility!=='hidden' && !n.closest('.hidden');
 function scope(){const m=[...document.querySelectorAll('.modal.open')].filter(visible).sort((a,b)=>(Number(getComputedStyle(a).zIndex)||0)-(Number(getComputedStyle(b).zIndex)||0));return m.at(-1)||document.querySelector('.seed-drawer.open')||el('game-container');}
 function choices(){return [...scope().querySelectorAll('button,.plot,.seed-select-card,.index-entry-header,.shop-catalog-item,select,input')].filter(n=>visible(n)&&!n.closest('.splash-screen')&&!(n.classList.contains('plot')&&gameState.currentField>=gameState.unlockedFields));}
 function select(n){if(!n)return;if(selected)delete selected.dataset.rbFocus;selected=n;n.dataset.rbFocus='true';if(n.tagName!=='INPUT'&&n.tagName!=='SELECT')n.scrollIntoView({block:'nearest',inline:'nearest'});}
 function move(dx,dy){const list=choices();if(!list.includes(selected)){select(list.find(n=>n.classList.contains('plot'))||list[0]);return;}const a=selected.getBoundingClientRect(),x=a.x+a.width/2,y=a.y+a.height/2;let best=null,score=Infinity;for(const n of list){if(n===selected)continue;const r=n.getBoundingClientRect(),vx=r.x+r.width/2-x,vy=r.y+r.height/2-y,forward=vx*dx+vy*dy;if(forward<5)continue;const side=Math.abs(vx*dy-vy*dx),cost=forward+side*3;if(cost<score){score=cost;best=n;}}select(best);}
 function back(){const sc=scope();if(sc.classList.contains('modal'))closeModal(sc);else if(sc.classList.contains('seed-drawer'))closeDrawer(sc);else if(gameState.selectedTool==='shovel')el('shovel-btn').click();if(selected)delete selected.dataset.rbFocus;selected=null;}
 setInterval(()=>{const p=[...navigator.getGamepads()].find(Boolean);if(!p)return;el('game-container').classList.add('rb-controller');const buttons=p.buttons.map(b=>b.pressed);const hit=i=>buttons[i]&&!prev[i];const splash=el('splash-screen');if(splash&&visible(splash)&&!splash.classList.contains('fade-out')){if(hit(0)||hit(9))splash.click();prev=buttons;return;}
 if(carrotOn){if(hit(0))carrotClick();if(hit(1))back();if(hit(2)&&scope()===el('game-container'))el('shop-btn').click();if(hit(3)&&!document.querySelector('.modal.open'))el('seed-bag-btn').click();if(scope()===el('game-container')){if(hit(4))el('prev-field-btn').click();if(hit(5))el('next-field-btn').click();}prev=buttons;return;}
 let dx=(buttons[15]||p.axes[0]>.55?1:0)-(buttons[14]||p.axes[0]<-.55?1:0),dy=(buttons[13]||p.axes[1]>.55?1:0)-(buttons[12]||p.axes[1]<-.55?1:0);if((dx||dy)&&Date.now()-lastMove>165){move(Math.abs(dx)>=Math.abs(dy)?dx:0,Math.abs(dy)>Math.abs(dx)?dy:0);lastMove=Date.now();}
 if(hit(0)){if(!choices().includes(selected))select(choices().find(n=>n.classList.contains('plot'))||choices()[0]);if(selected){selected.click();if(!choices().includes(selected)){delete selected.dataset.rbFocus;selected=null;}}}
 if(hit(1))back();if(hit(2)&&scope()===el('game-container'))el('shop-btn').click();if(hit(3)&&!document.querySelector('.modal.open'))el('seed-bag-btn').click();if(scope()===el('game-container')){if(hit(4))el('prev-field-btn').click();if(hit(5))el('next-field-btn').click();}prev=buttons;
 },50);
}
function initGame() {
  initFields();
  loadGame();
  buildPlotDOMStructure();
  initSplashScreen();
  
  updateGlobalCycle();
  updateShopForCurrentCycle(true);
  updateFenceSkin();
  updateHUD();
  renderPlots();
  checkCodexCompletion();
  setupDOMEventListeners();
  initRebloomController();
  initFirebasePresence();
  
  lastTickTime=Date.now();
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){gameLoop();secondTick();}});
  setInterval(gameLoop, 100);
  setInterval(secondTick, 1000);
  setInterval(saveGame, 5000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}

let wrRainSource=null;
function updateRainAudio(){
 const active=gameState.isNaturalRain&&!gameState.sfxMuted&&audioCtx&&audioCtx.state==='running';
 if(!active){if(wrRainSource){wrRainSource.stop();wrRainSource=null;}return;}
 if(wrRainSource)return;
 const b=audioCtx.createBuffer(1,audioCtx.sampleRate*2,audioCtx.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 const src=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();src.buffer=b;src.loop=true;filter.type='lowpass';filter.frequency.value=900;gain.gain.value=.045;src.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);src.start();wrRainSource=src;
}
