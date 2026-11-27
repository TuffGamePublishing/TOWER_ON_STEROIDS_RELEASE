const cfg = window.GAME_CONFIG || {};
const assets = cfg.static || {};
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const livesHud = document.getElementById("livesHud");
let livesEl = null;
const modeNameEl = document.getElementById("modeName");
const timeEl = document.getElementById("timeLeft");
const GAME_OVER_URL = cfg.gameOverUrl || "/";
const VICTORY_URL = cfg.victoryUrl || "/";
const livesDisplaySize = cfg.livesDisplaySize || "clamp(32px, 5vw, 58px)";
function createLivesDisplay() {
  if (!livesHud) return;
  livesHud.replaceChildren();
  livesHud.style.display = "flex";
  livesHud.style.alignItems = "center";
  livesHud.style.gap = "10px";
  livesHud.style.color = "#ff1f3d";
  livesHud.style.fontFamily = "Arial, sans-serif";
  livesHud.style.fontSize = livesDisplaySize;
  livesHud.style.fontWeight = "800";
  livesHud.style.lineHeight = "1";
  livesHud.style.textShadow = "0 2px 8px rgba(0, 0, 0, 0.8)";
  const icon = document.createElement("img");
  icon.src = assets.heart || "/static/life.png";
  icon.alt = "";
  icon.setAttribute("aria-hidden", "true");
  icon.style.width = livesDisplaySize;
  icon.style.height = livesDisplaySize;
  icon.style.objectFit = "contain";
  livesEl = document.createElement("span");
  livesEl.id = "lives";
  livesHud.append(icon, livesEl);
}
createLivesDisplay();
const playerImg = new Image();
const bulletImg = new Image();
const gunImg = new Image();
playerImg.src = assets.player || "";
bulletImg.src = assets.bullet || "";
gunImg.src = "/static/gun.png";
const TYPES = {
  arba:                { hp: 5,   speed: 4,   r: 32, anim: "pulse",   zigzag: 0,   heal: 0,    orbit: 0,   knockback: 2,  livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  herdy:               { hp: 15,  speed: 1.5, r: 32, anim: "pulse",   zigzag: 0,   heal: 0,    orbit: 0,   knockback: 2,  livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  goral:               { hp: 7,   speed: 2.5, r: 28, anim: "pulse",   zigzag: 500, heal: 0,    orbit: 0,   knockback: 2,  livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  kilpo:               { hp: 150, speed: 1,   r: 70, anim: "jitter",  zigzag: 0,   heal: 0,    orbit: 0,   knockback: 0,  livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  tumpa:               { hp: 40,  speed: 3.5, r: 50, anim: "spin",    zigzag: 0,   heal: 0,    orbit: 0,   knockback: 0,  livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  shocker_older:       { hp: 40,  speed: 3,   r: 50, anim: "jitter",  zigzag: 0,   heal: 0,    orbit: 0.7, knockback: 2,  livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  sorgeo:              { hp: 120, speed: 1.5, r: 50, anim: "jitter",  zigzag: 0,   heal: 0,    orbit: 0,   knockback: 6,  livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  tries:               { hp: 120, speed: 3,   r: 70, anim: "pulse",   zigzag: 800, heal: 0,    orbit: 0,   knockback: 2,  livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  xerbo:               { hp: 120, speed: 8,   r: 70, anim: "spin",    zigzag: 0,   heal: 0,    orbit: 0,   knockback: 4,  livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  shocker_old:         { hp: 50,  speed: 3.5, r: 49, anim: "jitter",  zigzag: 0,   heal: 0,    orbit:-0.7, knockback: 2,  livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },

  arba_scary:          { hp: 5,   speed: 24,  r: 32, anim: "pulse",   zigzag: 0,   heal: 0,    orbit: 0,   knockback: 2,  livesTaken: 2,    shield_cooldown: 0, shield_duration: 0 },
  herdy_scary:         { hp: 15,  speed: 3.5, r: 32, anim: "pulse",   zigzag: 0,   heal: 0,    orbit: 0,   knockback: 2,  livesTaken: 2,    shield_cooldown: 0, shield_duration: 0 },
  goral_scary:         { hp: 9,   speed: 7.5, r: 28, anim: "pulse",   zigzag: 1200,heal: 0,    orbit: 0,   knockback: 2,  livesTaken: 2,    shield_cooldown: 0, shield_duration: 0 },
  kilpo_scary:         { hp: 375, speed: 1,   r: 70, anim: "jitter",  zigzag: 0,   heal: 0,    orbit: 0,   knockback: 0,  livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  tumpa_scary:         { hp: 40,  speed: 8.5, r: 50, anim: "spin",    zigzag: 0,   heal: 0,    orbit: 0,   knockback: 0,  livesTaken: 2,    shield_cooldown: 0, shield_duration: 0 },
  sorgeo_scary:        { hp: 120, speed: 4,   r: 50, anim: "jitter",  zigzag: 0,   heal: 0,    orbit: 0,   knockback: 10, livesTaken: 2,    shield_cooldown: 0, shield_duration: 0 },
  tries_scary:         { hp: 121, speed: 3,   r: 70, anim: "pulse",   zigzag: 800, heal: 0,    orbit: 0,   knockback: 2,  livesTaken: 2,    shield_cooldown: 0, shield_duration: 0 },
  xerbo_scary:         { hp: 120, speed: 16,  r: 70, anim: "spin",    zigzag: 0,   heal: 0,    orbit: 0,   knockback: 11, livesTaken: 2,    shield_cooldown: 0, shield_duration: 0 },
  shocker_old_scary:   { hp: 75,  speed: 4.5, r: 49, anim: "jitter",  zigzag: 0,   heal: 0,    orbit:-2,   knockback: 2,  livesTaken: 2,    shield_cooldown: 0, shield_duration: 0 },

  lg1:                 { hp: 65,  speed: 4.5, r: 60, anim: "lg", zigzag: 0,   heal: 0,    orbit: 1.4,  knockback: 6, livesTaken: 3,    shield_cooldown: 0, shield_duration: 0 },
  lg2:                 { hp: 50,  speed: 7,   r: 60, anim: "lg", zigzag: 0,   heal: 0,    orbit:-1.4,  knockback: 6, livesTaken: 3,    shield_cooldown: 0, shield_duration: 0 },
  lg5:                 { hp: 125, speed: 2,   r: 60, anim: "lg", zigzag: 0,   heal: 0,    orbit: 3,    knockback: 0, livesTaken: 3,    shield_cooldown: 0, shield_duration: 0 },
  lg19:                { hp: 100, speed: 1.5, r: 60, anim: "lg", zigzag: 0,   heal: 0,    orbit:-0.5,  knockback: 6, livesTaken: 9999, shield_cooldown: 5, shield_duration: 7 },
  lg30:                { hp: 225, speed: 1.5, r: 60, anim: "lg", zigzag: 0,   heal: 3,    orbit:0,     knockback: 0, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  lg40:                { hp: 5,   speed: 47,  r: 60, anim: "lg", zigzag: 0,   heal: 0,    orbit:0,     knockback: 0, livesTaken: 3,    shield_cooldown: 0, shield_duration: 0 },
  lg43:                { hp: 5,   speed: 40,  r: 40, anim: "lg", zigzag: 2400,heal: 0,    orbit:0,     knockback: 0, livesTaken: 3,    shield_cooldown: 0, shield_duration: 0 },
  lg44:                { hp: 17,  speed: 4,   r: 40, anim: "lg", zigzag: 0,   heal: 9,    orbit:0,     knockback: 0, livesTaken: 9,    shield_cooldown: 0, shield_duration: 0 },
  lg51:                { hp: 45,  speed: 3.5, r: 70, anim: "lg", zigzag: 0,   heal: 0,    orbit:-0.1,  knockback: 4, livesTaken: 9,    shield_cooldown:0.5,shield_duration: 0.5 },
  lg88:                { hp: 45,  speed: 3.5, r: 40, anim: "lg", zigzag: 0,   heal: 0,    orbit:0.2,   knockback: 4, livesTaken: 9,    shield_cooldown: 3, shield_duration: 3 },
  lg90:                { hp:200,  speed: 11,  r: 70, anim: "lg", zigzag: 44,  heal: -1,   orbit:0.1,   knockback:11, livesTaken: 9999, shield_cooldown: 0, shield_duration:999},

  bv1:                 { hp: 1,   speed: 108, r: 50, anim: "bv",    zigzag: 0,   heal: 0,    orbit:0,     knockback: 0, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  bv2:                 { hp: 1,   speed: 50,  r: 18, anim: "bv",    zigzag: 0,   heal: 0,    orbit:0,     knockback: 0, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  bv3:                 { hp: 42,  speed: 1.6, r: 85, anim: "bv",    zigzag: 0,   heal:10,    orbit:0,     knockback: 0, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  bv4:                 { hp: 1,   speed: 58,  r: 50, anim: "bv",    zigzag: 0,   heal: 0,    orbit:0,     knockback: 0, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  bv5:                 { hp: 5,   speed: 58,  r: 60, anim: "bv",    zigzag: 0,   heal: 0,    orbit:-1.3,  knockback: 0, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  bv6:                 { hp: 160, speed: 11,  r: 70, anim: "bv",    zigzag: 0,   heal: -1,   orbit:-1.1,  knockback:32, livesTaken: 9999, shield_cooldown: 0, shield_duration:999},
  bv7:                 { hp: 120, speed: 11,  r: 70, anim: "bv",    zigzag: 0,   heal: -1,   orbit:-1.1,  knockback:32, livesTaken: 9999, shield_cooldown: 0, shield_duration:999},
  bv8:                 { hp: 1,   speed: 17,  r: 50, anim: "bv",    zigzag: 0,   heal: 0,    orbit:0.2,   knockback: 0, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },

  glitch1:             { hp: 69,  speed:69,  r: 50, anim: "spin",    zigzag: 0,   heal:69,    orbit:69,    knockback: 0, livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  glitch2:             { hp: 69,  speed:69,  r: 50, anim: "spin",    zigzag: 0,   heal:69,    orbit:-69,   knockback: 0, livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  
  royal_xerbo:         { hp: 120, speed:11,   r: 70, anim: "spin",    zigzag: 0,   heal: 0,    orbit: 0,    knockback: 4, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  proton_png:          { hp: 1488,speed:0.75, r: 99, anim: "jitter",  zigzag: 0,   heal: 0,    orbit:0.01,  knockback: 0, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },

  slime_t1:            { hp: 10,  speed: 15,  r: 32, anim: "pulse",   zigzag: 0,   heal: 0,    orbit:0,     knockback: 2, livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  snake_t1:            { hp: 45,  speed: 11,  r: 40, anim: "pulse",   zigzag: 0,   heal: 7,    orbit:0,     knockback: 2, livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  appex_t1:            { hp: 100, speed: 9,   r: 72, anim: "pulse",   zigzag: 0,   heal: 0,    orbit:2.5,   knockback: 2, livesTaken: 1,    shield_cooldown: 0, shield_duration: 0 },
  slime_t2:            { hp: 50,  speed: 15,  r: 48, anim: "pulse",   zigzag: 0,   heal: 0,    orbit:0,     knockback: 2, livesTaken: 3,    shield_cooldown: 0, shield_duration: 0 },
  snake_t2:            { hp: 45,  speed: 12,  r: 60, anim: "pulse",   zigzag: 0,   heal:10,    orbit:0.2,   knockback: 2, livesTaken: 3,    shield_cooldown: 0, shield_duration: 0 },
  appex_t2:            { hp: 100, speed: 9,   r: 84, anim: "pulse",   zigzag: 0,   heal: 0,    orbit:4.5,   knockback: 2, livesTaken: 3,    shield_cooldown: 0, shield_duration: 0 },

  lg4:                 { hp: 30,  speed: 14,  r: 60, anim: "lg", zigzag: 0,   heal:-1,    orbit:0,     knockback:18, livesTaken: 9,    shield_cooldown: 0, shield_duration: 999 },
  lg6:                 { hp: 100, speed: 3.5, r: 60, anim: "lg", zigzag: 0,   heal: 0,    orbit:-3,    knockback: 0, livesTaken: 9,    shield_cooldown: 0, shield_duration: 0 },
  lg8:                 { hp: 120, speed: 21.5,r: 60, anim: "lg", zigzag: 0,   heal:-1,    orbit:-1.7,  knockback:18, livesTaken: 9,    shield_cooldown: 0, shield_duration: 999 },
  lg13:                { hp: 5,   speed: 23,  r: 40, anim: "lg", zigzag: 0,   heal: 0,    orbit:0,     knockback: 0, livesTaken: 3,    shield_cooldown: 0, shield_duration: 0 },
  lg20:                { hp: 5,   speed: 36,  r: 60, anim: "lg", zigzag: 0,   heal: 0,    orbit:5.5,   knockback: 0, livesTaken: 3,    shield_cooldown: 0, shield_duration: 0 },
  lg25:                { hp: 99,  speed: 3,   r: 60, anim: "lg", zigzag: 0,   heal: 7,    orbit:0,     knockback: 0, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  lg36:                { hp: 199, speed: 1.5, r: 54, anim: "lg", zigzag: 0,   heal: 0,    orbit:-1,    knockback: 6, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  lg71:                { hp: 375, speed: 13,  r:128, anim: "lg", zigzag: 0,   heal: 0,    orbit:2.5,   knockback:14, livesTaken: 9999, shield_cooldown: 0, shield_duration: 0 },
  lg86:                { hp: 17,  speed: 14,  r: 60, anim: "lg", zigzag: 0,   heal: 0,    orbit:0,     knockback: 0, livesTaken: 9,    shield_cooldown: 0, shield_duration: 0 },

};
const enemyImgs = {};
const enemySrc = assets.enemies || {};
function loadEnemyImage(key) {
  const image = new Image();
  const fallback = `${"/static/"}${key}.png`;
  image.onerror = () => {
    if (image.src !== new URL(fallback, window.location.href).href) {
      image.src = fallback;
    }
  };
  image.src = enemySrc[key] || fallback;
  return image;
}
Object.keys(TYPES).forEach((key) => {
  enemyImgs[key] = loadEnemyImage(key);
});
const MODE_PRESETS = {
  mode1: {
    lives: 3,
    duration: 200,
    spawners: [
      { start: 10,  end: 50,  every: 2750,  maxSpawns: 999, spawn: 0, type: "arba" },
      { start: 20,  end: 65,  every: 6000,  maxSpawns: 999, spawn: 0, type: "herdy" },
      { start: 30,  end: 85,  every: 8000,  maxSpawns: 999, spawn: 0, type: "goral" },
      { start: 60,  end: 999, every: 1,     maxSpawns: 1,   spawn: 1, type: "kilpo" },
      { start: 120, end: 999, every: 1,     maxSpawns: 1,   spawn: 2, type: "kilpo" },
      { start: 160, end: 999, every: 1,     maxSpawns: 1,   spawn: 1, type: "kilpo" },
      { start: 50,  end: 180, every: 22000, maxSpawns: 999, spawn: 0, type: "tumpa" },
      { start: 65,  end: 180, every: 37000, maxSpawns: 999, spawn: 0, type: "sorgeo" },
      { start: 65,  end: 180, every: 18000, maxSpawns: 999, spawn: 0, type: "shocker_older" },
      { start: 85,  end: 180, every: 20000, maxSpawns: 999, spawn: 0, type: "tries" },
      { start: 85,  end: 180, every: 14080, maxSpawns: 999, spawn: 0, type: "shocker_old" },
      { start: 135, end: 180, every: 25000, maxSpawns: 999, spawn: 0, type: "xerbo" },
      { start: 180, end: 999, every: 1,     maxSpawns: 18,  spawn: 0, type: "herdy" },
    ]
  },
  mode2: {
    lives: 1,
    duration: 150,
    spawners: [
      { start: 1,   end: 75,  every: 2750,  maxSpawns: 999, spawn: 0, type: "herdy_scary" },
      { start: 8,   end: 125, every: 8000,  maxSpawns: 999, spawn: 0, type: "goral_scary" },
      { start: 14,  end: 999, every: 400,   maxSpawns: 3,   spawn: 1, type: "lg2" },
      { start: 25,  end: 999, every: 1,     maxSpawns: 1,   spawn: 1, type: "kilpo_scary" },
      { start: 25,  end: 150, every: 22500, maxSpawns: 999, spawn: 0, type: "tumpa_scary" },
      { start: 50,  end: 150, every: 45000, maxSpawns: 999, spawn: 0, type: "tries_scary" },
      { start: 50,  end: 150, every: 31000, maxSpawns: 999, spawn: 0, type: "shocker_old_scary" },
      { start: 85,  end: 999, every: 1,     maxSpawns: 1,   spawn: 2, type: "kilpo_scary" },
      { start: 142, end: 999, every: 400,   maxSpawns: 2,   spawn: 2, type: "lg2" },
    ]
  },
  mode3: {
    lives: 18,
    duration: 169,
    spawners: [
      { start: 1,  end: 69,  every: 400,   maxSpawns: 20,  spawn: 0, type: "lg40" },
      { start: 1,  end: 169, every: 13000, maxSpawns: 999, spawn: 0, type: "tumpa_scary" },
      { start: 1,  end: 75,  every: 21000, maxSpawns: 999, spawn: 0, type: "sorgeo_scary" },
      { start: 1,  end: 999, every: 1,     maxSpawns: 1,   spawn: 1, type: "lg19" },
      { start: 10, end: 999, every: 21000, maxSpawns: 1,   spawn: 0, type: "shocker_older" },
      { start: 10, end: 999, every: 21000, maxSpawns: 1,   spawn: 0, type: "shocker_older" },
      { start: 10, end: 999, every: 21000, maxSpawns: 1,   spawn: 0, type: "shocker_older" },
      { start: 65, end: 169, every: 24000, maxSpawns: 999, spawn: 0, type: "xerbo_scary" },
      { start: 45, end: 999, every: 400,   maxSpawns: 2,   spawn: 2, type: "lg1" },
      { start: 45, end: 999, every: 400,   maxSpawns: 3,   spawn: 1, type: "lg2" },
      { start: 133,end: 999, every: 400,   maxSpawns: 2,   spawn: 1, type: "lg2" },
      { start: 133,end: 999, every: 1,     maxSpawns: 1,   spawn: 2, type: "lg5" },
      { start: 25, end: 133, every: 12000, maxSpawns: 999, spawn: 0, type: "lg43" },
      { start: 133,end: 169, every: 4000,  maxSpawns: 999, spawn: 0, type: "lg43" },
    ]
  },
  mode4: {
    lives: 77,
    duration: 220,
    spawners: [
      { start: 0,  end: 999, every: 550,   maxSpawns: 50,  spawn: 0, type: "lg43" },
      { start: 3,  end: 221, every: 21000, maxSpawns: 999, spawn: 0, type: "lg2" },
      { start: 3,  end: 221, every: 37003, maxSpawns: 999, spawn: 0, type: "lg51" },
      { start: 15, end: 221, every: 22700, maxSpawns: 999, spawn: 0, type: "lg43" },
      { start: 40, end: 221, every: 38975, maxSpawns: 999, spawn: 0, type: "lg88" },
      { start: 93, end: 221, every: 21001, maxSpawns: 999, spawn: 0, type: "lg1" },
      { start: 60, end: 999, every: 1500,  maxSpawns: 1,   spawn: 0, type: "lg5" },
      { start: 60, end: 999, every: 1,     maxSpawns: 1,   spawn: 1, type: "lg30" },
      { start: 170,end: 999, every: 1500,  maxSpawns: 2,   spawn: 0, type: "lg5" },
      { start: 170,end: 999, every: 1,     maxSpawns: 1,   spawn: 2, type: "lg30" },
      { start: 120,end: 999, every: 1,     maxSpawns: 2,   spawn: 0, type: "lg44" },
      { start: 75, end: 999, every: 332,   maxSpawns: 14,  spawn: 0, type: "herdy" },
      { start: 85, end: 999, every: 332,   maxSpawns: 14,  spawn: 0, type: "goral" },
      { start: 75, end: 999, every: 332,   maxSpawns: 1,   spawn: 0, type: "tumpa" },
      { start: 100,end: 999, every: 332,   maxSpawns: 2,   spawn: 0, type: "sorgeo" },
      { start: 87, end: 999, every: 332,   maxSpawns: 3,   spawn: 1, type: "shocker_older" },
      { start: 90, end: 999, every: 332,   maxSpawns: 3,   spawn: 2, type: "shocker_old" },
      { start: 92, end: 999, every: 332,   maxSpawns: 1,   spawn: 0, type: "tries_scary" },
      { start: 115,end: 999, every: 332,   maxSpawns: 2,   spawn: 0, type: "xerbo" },
      { start: 122,end: 999, every: 69,    maxSpawns: 1,   spawn: 0, type: "herdy" },
      { start: 123,end: 999, every: 69,    maxSpawns: 1,   spawn: 0, type: "goral" },
      { start: 124,end: 999, every: 69,    maxSpawns: 1,   spawn: 0, type: "tumpa" },
      { start: 125,end: 999, every: 69,    maxSpawns: 1,   spawn: 0, type: "sorgeo" },
      { start: 126,end: 999, every: 69,    maxSpawns: 1,   spawn: 0, type: "shocker_older" },
      { start: 127,end: 999, every: 69,    maxSpawns: 1,   spawn: 0, type: "shocker_old" },
      { start: 128,end: 999, every: 69,    maxSpawns: 1,   spawn: 0, type: "tries" },
      { start: 129,end: 999, every: 69,    maxSpawns: 1,   spawn: 0, type: "xerbo" },
    ]
  },
  mode5: {
    lives: 0.1,
    duration: 313,
    spawners: [
      { start: 0,   end: 30,  every: 2500,   maxSpawns: 4,   spawn: 0, type: "lg44" },
      { start: 0,   end: 54,  every: 1500,   maxSpawns: 999, spawn: 0, type: "lg40" },
      { start: 42,  end: 54,  every: 3000,   maxSpawns: 999, spawn: 0, type: "lg40" },
      { start: 43,  end: 54,  every: 4500,   maxSpawns: 999, spawn: 0, type: "lg40" },
      { start: 30,  end: 999, every: 1,      maxSpawns: 1,   spawn: 2, type: "lg90" },
      { start: 40,  end: 86,  every: 6000,   maxSpawns: 999, spawn: 0, type: "goral_scary" },
      { start: 55,  end: 86,  every: 3000,   maxSpawns: 999, spawn: 0, type: "herdy_scary" },
      { start: 60,  end: 150, every: 19000,  maxSpawns: 999, spawn: 0, type: "shocker_old_scary" },
      { start: 75,  end: 150, every: 29000,  maxSpawns: 999, spawn: 0, type: "tumpa_scary" },
      { start: 130, end: 300, every: 32000,  maxSpawns: 999, spawn: 0, type: "sorgeo_scary" },
      { start: 145, end: 300, every: 39000,  maxSpawns: 999, spawn: 0, type: "tries_scary" },
      { start: 160, end: 300, every: 53000,  maxSpawns: 999, spawn: 0, type: "xerbo_scary" },
      { start: 35,  end: 300, every: 17000,  maxSpawns: 999, spawn: 0, type: "lg40" },
      { start: 50,  end: 300, every: 22020,  maxSpawns: 999, spawn: 0, type: "lg43" },
      { start: 95,  end: 300, every: 37501,  maxSpawns: 999, spawn: 0, type: "lg51" },
      { start: 260, end: 999, every: 1,      maxSpawns: 1,   spawn: 1, type: "lg5" },
    ]
  },
  mode6: {
    lives: 1488,
    duration: 350,
    spawners: [
      { start: 0,  end: 23,  every: 50,    maxSpawns: 370, spawn: 0, type: "glitch1" },
      { start: 0,  end: 23,  every: 50,    maxSpawns: 370, spawn: 0, type: "glitch2" },
      { start: 1,  end: 20,  every: 400,   maxSpawns: 999, spawn: 0, type: "bv1" },

      { start: 20, end: 48,  every: 300,   maxSpawns: 999, spawn: 0, type: "arba_scary" },
      { start: 16, end: 48,  every: 6101,  maxSpawns: 999, spawn: 0, type: "bv5" },
      { start: 16, end: 48,  every: 6502,  maxSpawns: 999, spawn: 0, type: "bv5" },
      { start: 16, end: 48,  every: 6903,  maxSpawns: 999, spawn: 0, type: "bv5" },
      { start: 16, end: 48,  every: 7304,  maxSpawns: 999, spawn: 0, type: "bv5" },
      { start: 16, end: 48,  every: 7705,  maxSpawns: 999, spawn: 0, type: "bv5" },

      { start: 48, end:85,   every: 625,   maxSpawns: 999, spawn: 0, type: "arba_scary" },
      { start: 39, end:85,   every: 12121, maxSpawns: 999, spawn: 0, type: "royal_xerbo" },
      { start: 48, end:85,   every: 9191,  maxSpawns: 999, spawn: 0, type: "bv5" },
      { start: 48, end:85,   every: 4191,  maxSpawns: 999, spawn: 0, type: "bv4" },
      { start: 51, end:85,   every: 3191,  maxSpawns: 999, spawn: 0, type: "bv4" },

      { start: 85, end:151,  every: 1545,  maxSpawns: 999, spawn: 0, type: "arba_scary" },
      { start: 70, end:85,   every: 1,     maxSpawns: 1,   spawn: 1, type: "bv3" },
      { start: 70, end:85,   every: 1,     maxSpawns: 1,   spawn: 2, type: "bv3" },
      { start: 85, end:135,  every: 3000,  maxSpawns: 999, spawn: 0, type: "bv4" },
      { start: 103,end:135,  every: 3000,  maxSpawns: 999, spawn: 0, type: "bv4" },
      { start: 118,end:135,  every: 1500,  maxSpawns: 999, spawn: 0, type: "bv4" },
      { start: 92, end:103,  every: 1500,  maxSpawns: 999, spawn: 0, type: "bv2" },
      { start: 106,end:118,  every: 2166,  maxSpawns: 999, spawn: 0, type: "bv2" },
      { start: 118,end:135,  every: 1250,  maxSpawns: 999, spawn: 0, type: "bv2" },

      { start: 134,end:151,  every: 1850,  maxSpawns: 999, spawn: 0, type: "bv2" },
      { start: 134,end:151,  every: 3500,  maxSpawns: 999, spawn: 0, type: "bv4" },

      { start: 151,end:190,  every: 545,   maxSpawns: 999, spawn: 0, type: "arba_scary" },
      { start: 151,end:190,  every: 600,   maxSpawns: 999, spawn: 1, type: "bv8" },
      { start: 151,end:190,  every: 600,   maxSpawns: 999, spawn: 2, type: "bv8" },
      { start: 162,end:190,  every: 4144,  maxSpawns: 999, spawn: 0, type: "bv5" },
      { start: 173,end:190,  every: 5177,  maxSpawns: 999, spawn: 0, type: "bv2" },
      { start: 173,end:190,  every: 4177,  maxSpawns: 999, spawn: 0, type: "bv2" },

      { start: 190,end:265,  every: 575,   maxSpawns: 999, spawn: 0, type: "arba_scary" },
      { start: 210,end:265,  every: 3000,  maxSpawns: 999, spawn: 0, type: "bv4" },
      { start: 250,end:265,  every: 2750,  maxSpawns: 999, spawn: 0, type: "bv4" },
      { start: 190,end:230,  every: 1300,  maxSpawns: 999, spawn: 1, type: "bv8" },
      { start: 190,end:230,  every: 1300,  maxSpawns: 999, spawn: 2, type: "bv8" },
      { start: 230,end:265,  every: 950,   maxSpawns: 999, spawn: 1, type: "bv8" },
      { start: 230,end:265,  every: 950,   maxSpawns: 999, spawn: 2, type: "bv8" },
      { start: 190,end:265,  every: 1000,  maxSpawns: 1,   spawn: 1, type: "bv6" },
      { start: 190,end:265,  every: 1000,  maxSpawns: 1,   spawn: 2, type: "bv7" },

      { start: 265,end:310,  every: 300,   maxSpawns: 999, spawn: 0, type: "arba_scary" },
      { start: 261,end:310,  every: 7101,  maxSpawns: 999, spawn: 0, type: "bv5" },
      { start: 261,end:310,  every: 80502, maxSpawns: 999, spawn: 0, type: "bv5" },
      { start: 261,end:310,  every: 91903, maxSpawns: 999, spawn: 0, type: "bv5" },
      { start: 261,end:310,  every: 10305, maxSpawns: 999, spawn: 0, type: "bv5" },
      
      { start: 317,end:999,  every: 1,     maxSpawns: 1,   spawn: 1, type: "proton_png" },
      { start: 310,end:350,  every: 666,   maxSpawns: 999, spawn: 0, type: "arba_scary" },
      { start: 325,end:340,  every: 333,   maxSpawns: 999, spawn: 0, type: "arba_scary" },
      { start: 340,end:350,  every: 111,   maxSpawns: 999, spawn: 0, type: "arba_scary" },
      { start: 316,end:999,  every: 300,   maxSpawns: 4,   spawn: 0, type: "bv1" },
      { start: 310,end:325,  every: 299,   maxSpawns: 999, spawn: 2, type: "bv8" },
      { start: 310,end:325,  every: 299,   maxSpawns: 999, spawn: 1, type: "bv8" },
      
    ]
  },
  ex_mode1: {
    lives: 3,
    duration: 140,
    spawners: [
      { start: 2,   end: 65,  every: 1100,  maxSpawns: 999, spawn: 0, type: "slime_t1" },
      { start: 12,  end: 90,  every: 3400,  maxSpawns: 999, spawn: 0, type: "snake_t1" },
      { start: 30,  end: 85,  every: 10000, maxSpawns: 999, spawn: 0, type: "appex_t1" },
      { start: 1,   end: 999, every: 10000, maxSpawns: 5,   spawn: 1, type: "kilpo" },
      { start: 40,  end: 999, every: 10000, maxSpawns: 5,   spawn: 2, type: "kilpo" },
      { start: 66,  end: 140, every: 4000,  maxSpawns: 999, spawn: 0, type: "slime_t1" },
      { start: 66,  end: 140, every: 10000, maxSpawns: 999, spawn: 0, type: "snake_t1" },
      { start: 66,  end: 140, every: 21000, maxSpawns: 999, spawn: 0, type: "appex_t1" },
      { start: 50,  end: 130, every: 8000,  maxSpawns: 999, spawn: 0, type: "tumpa" },
      { start: 25,  end: 110, every: 12000, maxSpawns: 999, spawn: 0, type: "sorgeo" },
      { start: 65,  end: 120, every: 6000,  maxSpawns: 999, spawn: 0, type: "shocker_older" },
      { start: 85,  end: 140, every: 20000, maxSpawns: 999, spawn: 0, type: "tries" },
      { start: 85,  end: 120, every: 5080,  maxSpawns: 999, spawn: 0, type: "shocker_old" },
      { start: 140, end: 999, every: 700,   maxSpawns: 49,  spawn: 0, type: "slime_t1" },
    ]
  },
  ex_mode2: {
    lives: 1,
    duration: 180,
    spawners: [
      { start: 2,   end: 90,  every: 1450,  maxSpawns: 999, spawn: 0, type: "herdy_scary" },
      { start: 2,   end: 90,  every: 5000,  maxSpawns: 999, spawn: 0, type: "goral_scary" },
      { start: 2,   end: 50,  every: 1600,  maxSpawns: 999, spawn: 0, type: "slime_t1" },
      { start: 6,   end: 50,  every: 9500,  maxSpawns: 999, spawn: 0, type: "snake_t1" },
      { start: 10,  end: 50,  every: 8000,  maxSpawns: 999, spawn: 0, type: "appex_t1" },
      { start: 40,  end: 999, every: 200,   maxSpawns: 2,   spawn: 1, type: "lg6" },
      { start: 30,  end: 999, every: 200,   maxSpawns: 2,   spawn: 1, type: "lg5" },
      { start: 38,  end: 100, every: 1,     maxSpawns: 1,   spawn: 1, type: "kilpo_scary" },
      { start: 38,  end: 100, every: 1,     maxSpawns: 1,   spawn: 2, type: "kilpo_scary" },
      { start: 52,  end: 100, every: 9500,  maxSpawns: 999, spawn: 0, type: "tumpa_scary" },
      { start: 32,  end: 105, every: 22500, maxSpawns: 999, spawn: 0, type: "shocker_old_scary" },
      { start: 33,  end: 105, every: 22500, maxSpawns: 999, spawn: 0, type: "shocker_old_scary" },
      { start: 34,  end: 105, every: 22500, maxSpawns: 999, spawn: 0, type: "shocker_old_scary" },
      { start: 35,  end: 105, every: 22500, maxSpawns: 999, spawn: 0, type: "shocker_old_scary" },
      { start: 52,  end: 115, every: 13000, maxSpawns: 999, spawn: 0, type: "xerbo_scary" },
      { start: 108, end: 999, every: 100,   maxSpawns: 4,   spawn: 2, type: "lg5" },
      { start: 128, end: 185, every: 3200,  maxSpawns: 999, spawn: 0, type: "slime_t1" },
      { start: 128, end: 185, every: 13000, maxSpawns: 999, spawn: 0, type: "snake_t1" },
      { start: 128, end: 170, every: 21000, maxSpawns: 999, spawn: 0, type: "appex_t1" },
      { start: 132, end: 185, every: 4500,  maxSpawns: 999, spawn: 0, type: "slime_t2" },
      { start: 132, end: 170, every: 9500,  maxSpawns: 999, spawn: 0, type: "snake_t2" },
      { start: 132, end: 185, every: 14000, maxSpawns: 999, spawn: 0, type: "appex_t2" },
      { start: 178, end: 999, every: 100,   maxSpawns: 6,   spawn: 2, type: "lg6" },

    ]
  },
  ex_mode3: {
    lives: 9.11,
    duration: 150,
    spawners: [
      { start: 1,  end: 69,  every: 750,   maxSpawns: 12,  spawn: 0, type: "lg40" },
      { start: 1,  end: 69,  every: 750,   maxSpawns: 16,  spawn: 0, type: "lg20" },
      { start: 3,  end: 999, every: 313,   maxSpawns: 12,  spawn: 1, type: "lg36" },
      { start: 9,  end: 140, every: 14000, maxSpawns: 999, spawn: 0, type: "slime_t2" },
      { start: 7,  end: 140, every: 17000, maxSpawns: 999, spawn: 0, type: "xerbo" },
      { start: 32, end: 140, every: 13000, maxSpawns: 999, spawn: 0, type: "lg1" },
      { start: 72, end: 140, every: 17000, maxSpawns: 999, spawn: 0, type: "lg2" },
      { start: 7,  end: 165, every: 18000, maxSpawns: 999, spawn: 0, type: "lg86" },

      { start: 32, end: 999, every: 500,   maxSpawns: 2,   spawn: 1, type: "shocker_older" },
      { start: 32, end: 999, every: 500,   maxSpawns: 2,   spawn: 2, type: "shocker_older" },
      { start: 32, end: 999, every: 500,   maxSpawns: 2,   spawn: 3, type: "shocker_older" },
      { start: 32, end: 999, every: 500,   maxSpawns: 2,   spawn: 4, type: "shocker_older" },
      { start: 24, end: 54,  every: 2800,  maxSpawns: 999, spawn: 0, type: "tumpa_scary" },
      { start: 34, end: 69,  every: 1500,  maxSpawns: 3,   spawn: 0, type: "lg40" },

      { start: 79, end: 999, every: 500,   maxSpawns: 2,   spawn: 1, type: "shocker_old" },
      { start: 79, end: 999, every: 500,   maxSpawns: 2,   spawn: 2, type: "shocker_old" },
      { start: 79, end: 999, every: 500,   maxSpawns: 2,   spawn: 3, type: "shocker_old" },
      { start: 79, end: 999, every: 500,   maxSpawns: 2,   spawn: 4, type: "shocker_old" },
      { start: 92, end: 102, every: 8000,  maxSpawns: 999, spawn: 0, type: "lg86" },
      { start: 82, end: 169, every: 1500,  maxSpawns: 5,   spawn: 0, type: "lg40" },

      { start: 139, end: 999, every: 500,   maxSpawns: 2,   spawn: 1, type: "shocker_old_scary" },
      { start: 139, end: 999, every: 500,   maxSpawns: 2,   spawn: 2, type: "shocker_old_scary" },
      { start: 139, end: 999, every: 500,   maxSpawns: 2,   spawn: 3, type: "shocker_old_scary" },
      { start: 139, end: 999, every: 500,   maxSpawns: 2,   spawn: 4, type: "shocker_old_scary" },
      { start: 129, end: 999, every: 1000,  maxSpawns: 4,   spawn: 0, type: "lg86" },
      { start: 165, end: 999, every: 80,    maxSpawns: 6,   spawn: 1, type: "lg6" },
      { start: 161, end: 999, every: 80,    maxSpawns: 6,   spawn: 2, type: "lg5" },
      { start: 116, end: 999, every: 1500,  maxSpawns: 22,  spawn: 0, type: "lg20" },

      { start: 15, end: 115, every: 8000,  maxSpawns: 999, spawn: 0, type: "lg43" },
      { start: 115,end: 169, every: 1500,  maxSpawns: 999, spawn: 0, type: "lg43" },
    ]
  },
  ex_mode4: {
    lives: 69,
    duration: 206,
    spawners: [
      { start: 0,  end: 26, every: 1300,   maxSpawns: 999, spawn: 0, type: "lg20" },
      { start: 0,  end: 26, every: 1300,   maxSpawns: 999, spawn: 0, type: "lg40" },
      { start: 0,  end: 26, every: 1300,   maxSpawns: 999, spawn: 0, type: "lg43" },
      { start: 0,  end: 26, every: 1300,   maxSpawns: 999, spawn: 0, type: "lg86" },
      
      { start: 12, end: 175, every: 18000, maxSpawns: 999, spawn: 0, type: "lg6" },
      { start: 3,  end: 175, every: 13033, maxSpawns: 999, spawn: 0, type: "lg86" },
      { start: 15, end: 175, every: 5700,  maxSpawns: 999, spawn: 0, type: "lg20" },

      { start: 50, end: 175, every: 18000, maxSpawns: 999, spawn: 0, type: "lg5" },
      { start: 61, end: 175, every: 1100,  maxSpawns: 999, spawn: 0, type: "lg13" },

      { start: 150,end: 175, every: 1400,  maxSpawns: 999, spawn: 0, type: "lg40" },
      { start: 146,end: 175, every: 1100,  maxSpawns: 999, spawn: 0, type: "lg13" },

      { start: 27, end: 69,  every: 125,   maxSpawns: 5,   spawn: 1, type: "lg1" },
      { start: 31, end: 69,  every: 125,   maxSpawns: 5,   spawn: 2, type: "lg2" },
      { start: 27, end: 69,  every: 0,     maxSpawns: 1,   spawn: 5, type: "lg25" },
      { start: 27, end: 69,  every: 0,     maxSpawns: 1,   spawn: 6, type: "lg25" },
      { start: 27, end: 69,  every: 0,     maxSpawns: 1,   spawn: 7, type: "lg25" },
      { start: 27, end: 69,  every: 0,     maxSpawns: 1,   spawn: 8, type: "lg25" },

      { start: 47, end: 999, every: 3000,  maxSpawns: 3,   spawn: 0, type: "snake_t2" },
      { start: 37, end: 69,  every: 0,     maxSpawns: 1,   spawn: 1, type: "lg25" },
      { start: 37, end: 69,  every: 0,     maxSpawns: 1,   spawn: 2, type: "lg25" },

      { start: 79, end: 999, every: 0,     maxSpawns: 1,   spawn: 5, type: "lg25" },
      { start: 79, end: 999, every: 0,     maxSpawns: 1,   spawn: 7, type: "lg25" },
      { start: 80, end: 999, every: 5000,  maxSpawns: 5,   spawn: 0, type: "snake_t2" },

      { start: 104,end: 999, every: 400,   maxSpawns: 30,  spawn: 0, type: "lg43" },
      { start: 106,end: 999, every: 0,     maxSpawns: 1,   spawn: 1, type: "lg51" },
      { start: 106,end: 999, every: 0,     maxSpawns: 1,   spawn: 2, type: "lg51" },
      { start: 106,end: 999, every: 0,     maxSpawns: 1,   spawn: 3, type: "lg51" },
      { start: 106,end: 999, every: 0,     maxSpawns: 1,   spawn: 4, type: "lg51" },

      { start: 113,end: 999, every: 0,     maxSpawns: 1,   spawn: 6, type: "lg25" },
      { start: 113,end: 999, every: 0,     maxSpawns: 1,   spawn: 8, type: "lg25" },

      { start: 130,end: 999, every: 0,     maxSpawns: 1,   spawn: 5, type: "lg51" },

      { start: 175,end: 185, every: 1000,  maxSpawns: 999, spawn: 0, type: "lg40" },
      { start: 185,end: 195, every: 675,   maxSpawns: 999, spawn: 0, type: "lg40" },
      { start: 195,end: 205, every: 380,   maxSpawns: 999, spawn: 0, type: "lg40" },
      { start: 205,end: 217, every: 250,   maxSpawns: 999, spawn: 0, type: "lg40" },
    ]
  },
  ex_mode5: {
    lives: 1e-69,
    duration: 222,
    spawners: [
      { start: 0,   end: 10,  every: 500,   maxSpawns: 999,  spawn: 0, type: "lg20" },
      { start: 0,   end: 10,  every: 400,   maxSpawns: 999,  spawn: 0, type: "lg13" },
      { start: 0,   end: 10,  every: 2000,  maxSpawns: 999,  spawn: 0, type: "lg86" },

      { start: 11,  end: 999, every: 0,     maxSpawns: 1,     spawn: 1, type: "lg4" },
      { start: 11,  end: 999, every: 0,     maxSpawns: 1,     spawn: 2, type: "lg4" },
      { start: 11,  end: 999, every: 0,     maxSpawns: 1,     spawn: 1, type: "lg8" },

      { start: 5,   end: 45,  every: 12000, maxSpawns: 999,   spawn: 0, type: "appex_t2" },
      { start: 7,   end: 41,  every: 11000, maxSpawns: 999,   spawn: 0, type: "xerbo" },
      { start: 7,   end: 45,  every: 7000,  maxSpawns: 999,   spawn: 0, type: "lg20" },
      { start: 9,   end: 45,  every: 7650,  maxSpawns: 999,   spawn: 0, type: "lg44" },

      { start: 41,  end: 999, every: 0,     maxSpawns: 1,     spawn: 5, type: "lg4" },
      { start: 41,  end: 999, every: 0,     maxSpawns: 1,     spawn: 7, type: "lg4" },
      { start: 71,  end: 999, every: 0,     maxSpawns: 1,     spawn: 8, type: "lg4" },
      { start: 71,  end: 999, every: 0,     maxSpawns: 1,     spawn: 6, type: "lg4" },

      { start: 41,  end: 61,  every: 17000, maxSpawns: 999,   spawn: 0, type: "xerbo" },
      { start: 52,  end: 64,  every: 1400,  maxSpawns: 999,   spawn: 0, type: "lg13" },
      { start: 42,  end: 64,  every: 5500,  maxSpawns: 999,   spawn: 0, type: "tumpa_scary" },
      { start: 63,  end: 999, every: 200,   maxSpawns: 30,    spawn: 0, type: "herdy_scary" },
      { start: 62,  end: 99,  every: 2800,  maxSpawns: 999,   spawn: 0, type: "lg13" },
      { start: 62,  end: 99,  every: 11000, maxSpawns: 999,   spawn: 0, type: "tumpa_scary" },

      { start: 98,  end: 131, every: 1300,  maxSpawns: 999,   spawn: 0, type: "slime_t1" },
      { start: 98,  end: 131, every: 4900,  maxSpawns: 999,   spawn: 0, type: "snake_t1" },
      { start: 96,  end: 131, every: 11000, maxSpawns: 2,     spawn: 0, type: "appex_t2" },

      { start: 131, end: 999, every: 0,     maxSpawns: 1,     spawn: 5, type: "lg4" },
      { start: 131, end: 999, every: 0,     maxSpawns: 1,     spawn: 6, type: "lg4" },
      { start: 131, end: 999, every: 0,     maxSpawns: 1,     spawn: 7, type: "lg4" },
      { start: 131, end: 999, every: 0,     maxSpawns: 1,     spawn: 8, type: "lg4" },
      { start: 161, end: 999, every: 0,     maxSpawns: 1,     spawn: 5, type: "lg4" },
      { start: 161, end: 999, every: 0,     maxSpawns: 1,     spawn: 6, type: "lg4" },
      { start: 161, end: 999, every: 0,     maxSpawns: 1,     spawn: 7, type: "lg4" },
      { start: 161, end: 999, every: 0,     maxSpawns: 1,     spawn: 8, type: "lg4" },

      { start: 131, end: 191, every: 2600,  maxSpawns: 999,   spawn: 0, type: "slime_t1" },
      { start: 161, end: 161, every: 9800,  maxSpawns: 999,   spawn: 0, type: "snake_t1" },
      { start: 131, end: 161, every: 2750,  maxSpawns: 999,   spawn: 0, type: "lg86" },
      { start: 161, end: 191, every: 6500,  maxSpawns: 999,   spawn: 0, type: "lg86" },
      { start: 161, end: 191, every: 1000,  maxSpawns: 999,   spawn: 0, type: "lg20" },

      { start: 191, end: 999, every: 0,     maxSpawns: 1,     spawn: 5, type: "lg4" },
      { start: 191, end: 999, every: 0,     maxSpawns: 1,     spawn: 6, type: "lg4" },
      { start: 191, end: 999, every: 0,     maxSpawns: 1,     spawn: 7, type: "lg4" },
      { start: 191, end: 999, every: 0,     maxSpawns: 1,     spawn: 8, type: "lg4" },
      { start: 191, end: 999, every: 0,     maxSpawns: 1,     spawn: 1, type: "lg4" },
      { start: 191, end: 999, every: 0,     maxSpawns: 1,     spawn: 2, type: "lg4" },

      { start: 191, end: 221, every: 3500,  maxSpawns: 999,   spawn: 0, type: "lg86" },
      { start: 220, end: 999, every: 0,     maxSpawns: 1,     spawn: 0, type: "xerbo" },
    ]
  }
};
const MODE_KEY = cfg.mode;
const mode = MODE_PRESETS[MODE_KEY];
let bgImg = new Image();
let mode6OverlayImgs = [];
function createMode6Overlay(src) {
  const overlayImg = document.createElement("img");
  const mode6OverlaySrc = src || assets.mode6Overlay || "/static/flames.gif";
  overlayImg.src = mode6OverlaySrc +
    (mode6OverlaySrc.includes("?") ? "&" : "?") + "animated=1";
  overlayImg.alt = "";
  overlayImg.setAttribute("aria-hidden", "true");
  overlayImg.draggable = false;
  Object.assign(overlayImg.style, {
    position: "absolute",
    pointerEvents: "none",
    opacity: "0.85",
    mixBlendMode: "screen",
    transformOrigin: "center",
    objectFit: "cover",
    zIndex: "10"
  });
  overlayImg.classList.add("screen-shake");
  return overlayImg;
}
function attachMode6Overlay(src) {
  const stage = document.getElementById("stage");
  if (!stage) return;

  if (getComputedStyle(stage).position === "static") {
    stage.style.position = "relative";
  }
  const overlayImg = createMode6Overlay(src);
  Object.assign(overlayImg.style, {
    inset: "0",
    width: "100%",
    height: "100%",
    display: "block",
  });
  stage.appendChild(overlayImg);
  mode6OverlayImgs = [overlayImg];
}
if (MODE_KEY === "mode6") {
  attachMode6Overlay(assets.mode6Overlay || "/static/flames.gif");
}
function loadModeBackground() {
  bgImg = new Image();
  bgImg.onload = draw;
  bgImg.onerror = function () {
    if (!this.dataset.fallback) {
      this.dataset.fallback = "1";
      this.src = assets.background || "";
    } else if (this.dataset.fallback === "1") {
      this.dataset.fallback = "2";
      this.src = assets.backgroundFallback || "";
    }
  };
  const bgs = assets.backgrounds || {};
  bgImg.src = bgs[MODE_KEY] || assets.background || "";
}
let width = 0, height = 0, cx = 0, cy = 0;
let running = false;
let lives = 3;
let timeLeft = 0;
let elapsed = 0;
let bullets = [];
let shotParticles = [];
let enemies = [];
let bloodSplashes = [];
let bloodPuddles = [];
let shakePower = 0;
let shakeDuration = 0;
let lastTime = 0;
let mouseDown = false;
let mouseX = 0, mouseY = 0;
let shootCooldown = 0;
let spawnerTimers = [];
let spawnerSpawnCounts = [];
let auto_shoot = false;
const SHOOT_COOLDOWN = 0.04;
const PLAYER_R = 42;
const BULLET_R = 20;
const BULLET_SPEED = 1000;
let base_enemy_speed = 7;
const RING_RADIUS = 800;
const GAME_START_TIME = 0;
const GAME_SIZE = 1000;
function resize() {
  width = height = canvas.width = canvas.height = GAME_SIZE;
  canvas.style.width = canvas.style.height = "100%";
  cx = cy = GAME_SIZE / 2;
}
function resetGame() {
  lives = mode.lives;
  timeLeft = mode.duration;
  elapsed = GAME_START_TIME;
  bullets = [];
  shotParticles = [];
  enemies = [];
  bloodSplashes = [];
  bloodPuddles = [];
  shakePower = 0;
  shakeDuration = 0;
  shootCooldown = 0;
  mouseDown = false;
  spawnerTimers = mode.spawners.map(spawner =>
    spawner.start === 0 ? Math.max(1, spawner.every ?? 1000) : 0
  );
  spawnerSpawnCounts = mode.spawners.map(() => 0);
  if (livesEl) livesEl.textContent = String(mode.lives);
  if (modeNameEl) modeNameEl.textContent = mode.name || MODE_KEY;
}
function createBloodSplash(x, y, amount) {
  const count = amount || 12;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 75 + Math.random() * 450;
    bloodSplashes.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 2 + Math.random() * 4,
      life: 0.35 + Math.random() * 0.35,
      maxLife: 0.7
    });
  }
}
function createBloodPuddle(x, y, radius) {
  const size = (radius * 2.3) || 18;
  const count = 3 + Math.floor(Math.random() * 4);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const offset = Math.random() * size * 0.7;
    bloodPuddles.push({
      x: x + Math.cos(angle) * offset,
      y: y + Math.sin(angle) * offset,
      r: size * (0.35 + Math.random() * 0.45),
      alpha: 0.55 + Math.random() * 0.2,
      rotation: Math.random() * Math.PI
    });
  }
}
function spawnerType(spawner) {
  if (spawner.type) return spawner.type;
  const types = spawner.weights ? Object.keys(spawner.weights) : [];
  return types.length ? types[0] : null;
}
function getSpawnAngle(spawnPoint) {
  if (typeof spawnPoint === "number" && Number.isFinite(spawnPoint)) {
    if (spawnPoint === 0) return Math.random() * Math.PI * 2;
    if (spawnPoint === 1) return Math.PI;
    if (spawnPoint === 2) return 0;
    if (spawnPoint === 3) return Math.PI * 1.5;
    if (spawnPoint === 4) return Math.PI * 0.5;
    if (spawnPoint === 5) return Math.PI * 0.25;
    if (spawnPoint === 6) return Math.PI * 0.75;
    if (spawnPoint === 7) return Math.PI * 1.25;
    if (spawnPoint === 8) return Math.PI * 1.75;
    return spawnPoint;
  }
  return Math.random() * Math.PI * 2;
}
function createEnemy(kind, angle, spec) {
  const x = cx + Math.cos(angle) * RING_RADIUS;
  const y = cy + Math.sin(angle) * RING_RADIUS;
  return {
    kind,
    x,
    y,
    approach: spec.speed,
    r: spec.r,
    hp: spec.hp,
    maxHp: spec.hp,
    zigzag: spec.zigzag,
    heal: spec.heal,
    orbit: spec.orbit,
    knockback: spec.knockback,
    shield_cooldown: spec.shield_cooldown,
    shield_duration: spec.shield_duration,
    livesTaken: spec.livesTaken || 1,
    anim: spec.anim,
    facingX: cx - x,
    phase: Math.random() * Math.PI * 2,
    age: 0
  };
}
function spawnEnemy(spawner) {
  const kind = spawnerType(spawner);
  const spawnPoint = spawner.spawnPoint != null ? spawner.spawnPoint : spawner.spawn;
  const spec = TYPES[kind];
  if (!spec) return;
  enemies.push(createEnemy(kind, getSpawnAngle(spawnPoint), spec));
}
function isEnemyShielded(e) {
  const cooldown = e.shield_cooldown || 0;
  const duration = e.shield_duration || 0;
  const cycle = cooldown + duration;
  return cycle > 0 && e.age >= cooldown &&
    (e.age - cooldown) % cycle < duration;
}
function runSpawners(dt) {
  const elapsedMs = dt * 1000;
  for (let index = 0; index < mode.spawners.length; index++) {
    const spawner = mode.spawners[index];
    const start = spawner.start || 0;
    const end = spawner.end == null ? Infinity : spawner.end;
    if (elapsed < start || elapsed >= end) continue;
    if (spawner.maxSpawns != null && spawnerSpawnCounts[index] >= spawner.maxSpawns) continue;
    spawnerTimers[index] += elapsedMs;
    const interval = Math.max(1, spawner.every ?? 1000);
    if (spawnerTimers[index] < interval) continue;
    spawnerTimers[index] %= interval;
    if (!TYPES[spawnerType(spawner)]) {
      spawnerTimers[index] = 0;
      continue;
    }
    spawnEnemy(spawner);
    spawnerSpawnCounts[index]++;
  }
}
function allSpawnersReleased() {
  return mode.spawners.every((spawner, index) =>
    (spawner.maxSpawns != null && spawnerSpawnCounts[index] >= spawner.maxSpawns) ||
    elapsed >= (spawner.end == null ? Infinity : spawner.end)
  );
}
function shoot(mx, my) {
  if (shootCooldown > 0) return;
  const dx = mx - cx;
  const dy = my - cy;
  const angle = Math.atan2(dy, dx);
  const muzzleX = cx + Math.cos(angle) * PLAYER_R + 6;
  const muzzleY = cy + Math.sin(angle) * PLAYER_R + 6;
  for (let i = 0; i < 24; i++) {
    const spread = angle + (Math.random() - 0.5) * 0.8;
    const speed = 570 + Math.random() * 660;
    shotParticles.push({
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(spread) * speed,
      vy: Math.sin(spread) * speed,
      r: 2 + Math.random() * 7,
      life: 0.12 + Math.random() * 0.14,
      maxLife: 0.26
    });
  }
  screenShake(6, 0.04);
  if (MODE_KEY.startsWith("ex")) {
    const bulletSpread = Math.PI / 16;
    for (let i = -1; i <= 1; i++) {
      const shotAngle = angle + i * bulletSpread;
      bullets.push({
        x: muzzleX, y: muzzleY,
        vx: Math.cos(shotAngle) * BULLET_SPEED,
        vy: Math.sin(shotAngle) * BULLET_SPEED,
        r: BULLET_R
      });
    } 
  } else {
      bullets.push({
        x: muzzleX, y: muzzleY,
        vx: Math.cos(angle) * BULLET_SPEED,
        vy: Math.sin(angle) * BULLET_SPEED,
        r: BULLET_R
      });
    };
  shootCooldown = SHOOT_COOLDOWN;
}
function screenShake(power, duration) {
  shakePower = Math.max(shakePower, power || 0);
  shakeDuration = Math.max(shakeDuration, duration || 0);
}
function updateParticles(particles, dt, drag) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const particle = particles[i];
    particle.life -= dt;
    if ("vx" in particle) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= drag;
      particle.vy *= drag;
    }
    if (particle.life <= 0) {
      particles.splice(i, 1);
    }
  }
}
function updatePuddles(dt) {
  for (const puddle of bloodPuddles) puddle.alpha -= dt * 0.05;
  bloodPuddles = bloodPuddles.filter(puddle => puddle.alpha > 0);
}
function updateBullets(dt) {
  for (const bullet of bullets) {
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
  }
  bullets = bullets.filter(isBulletOnScreen);
}
function isBulletOnScreen(bullet) {
  const dx = bullet.x - cx;
  const dy = bullet.y - cy;
  return dx * dx + dy * dy < RING_RADIUS * RING_RADIUS &&
    bullet.x > -40 && bullet.x < width + 40 &&
    bullet.y > -40 && bullet.y < height + 40;
}
function updateShake(dt) {
  if (shakeDuration <= 0) return;
  shakeDuration -= dt;
  if (shakeDuration <= 0) {
    shakeDuration = 0;
    shakePower = 0;
  }
}
function moveEnemy(e, dt) {
  e.age += dt;
  if (e.heal > 0 && e.hp > 0 && e.hp < e.maxHp) {
    e.hp = Math.min(e.maxHp, e.hp + e.heal * dt);
  } else if (e.heal < 0 && e.hp > 0) {
    e.hp = Math.max(0, e.hp + e.heal * dt);
  }
  const dx = cx - e.x;
  const dy = cy - e.y;
  const distance = Math.hypot(dx, dy) || 1;
  const ux = dx / distance;
  const uy = dy / distance;
  const moveSpeed = (e.approach || 0) * base_enemy_speed;
  if (e.orbit) {
    const angle = Math.atan2(e.y - cy, e.x - cx) + e.orbit * dt;
    const nextDistance = Math.max(8, distance - moveSpeed * dt);
    const nextX = cx + Math.cos(angle) * nextDistance;
    const nextY = cy + Math.sin(angle) * nextDistance;
    e.facingX = nextX - e.x;
    e.x = nextX;
    e.y = nextY;
    return;
  }
  let vx = ux * moveSpeed;
  let vy = uy * moveSpeed;
  if (e.zigzag) {
    const wobble = Math.sin(e.age * 8 + e.phase) * e.zigzag;
    vx -= uy * wobble;
    vy += ux * wobble;
  }
  e.facingX = vx;
  e.x += vx * dt;
  e.y += vy * dt;
}
function applyKnockback(e) {
  if (!e.knockback) return;
  const dx = e.x - cx;
  const dy = e.y - cy;
  const distance = Math.hypot(dx, dy) || 1;
  e.x += (dx / distance) * e.knockback;
  e.y += (dy / distance) * e.knockback;
}
function hitEnemy(e, bullet) {
  if (Math.hypot(e.x - bullet.x, e.y - bullet.y) >= e.r + bullet.r) return false;
  if (!isEnemyShielded(e)) e.hp -= 1;
  applyKnockback(e);
  screenShake(16, 0.08);
  createBloodSplash(e.x, e.y, 75);
  return true;
}
function destroyEnemy(index, e) {
  if (e.hp > 0) return false;
  createBloodPuddle(e.x, e.y, e.r);
  screenShake(64, 0.14);
  enemies.splice(index, 1);
  return true;
}
function enemyHitsPlayer(e) {
  return Math.hypot(e.x - cx, e.y - cy) < e.r + PLAYER_R;
}
function damagePlayer(e, index) {
  if (!enemyHitsPlayer(e)) return false;
  createBloodSplash(e.x, e.y, 75);
  createBloodPuddle(e.x, e.y, e.r);
  screenShake(96, 0.22);
  lives -= e.livesTaken || 1;
  enemies.splice(index, 1);
  if (livesEl) livesEl.textContent = String(Math.max(0, lives));
  return true;
}
function handleEnemyCollisions() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];
    let hit = false;
    for (let j = bullets.length - 1; j >= 0; j--) {
      if (!hitEnemy(enemy, bullets[j])) continue;
      bullets.splice(j, 1);
      hit = true;
      break;
    }
    if (hit && destroyEnemy(i, enemy)) continue;
    if (enemies[i] !== enemy) continue;
    if (damagePlayer(enemy, i) && lives <= 0) {
      endGame("Defeated");
      return true;
    }
  }
  return false;
}
function update(dt) {
  if (shootCooldown > 0) shootCooldown -= dt;
  if (mouseDown || auto_shoot) shoot(mouseX, mouseY);
  updateParticles(bloodSplashes, dt, 0.96);
  updateParticles(shotParticles, dt, 0.88);
  updatePuddles(dt);
  elapsed += dt;
  timeLeft = mode.duration - elapsed;
  if (timeEl) timeEl.textContent = formatTime(timeLeft);
  runSpawners(dt);
  updateBullets(dt);
  enemies.forEach(enemy => moveEnemy(enemy, dt));
  updateShake(dt);
  handleEnemyCollisions();
  if (timeLeft <= 0 && enemies.length === 0 && allSpawnersReleased()) {
    endGame("Victory");
  }
}
function drawBackground() {
  if (bgImg.complete && bgImg.naturalWidth) {
    const iw = bgImg.naturalWidth;
    const ih = bgImg.naturalHeight;
    const scale = Math.max(width / iw, height / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    if (MODE_KEY === "mode5" || MODE_KEY === "ex_mode5") {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 0.0025;
      ctx.drawImage(bgImg, (width - dw) / 2 | 0, (height - dh) / 2 | 0, dw | 0, dh | 0);
      ctx.restore();
    } else if (MODE_KEY === "mode6") {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 0.3;
      ctx.drawImage(bgImg, (width - dw) / 2 | 0, (height - dh) / 2 | 0, dw | 0, dh | 0);
      ctx.restore();
    } else {
      ctx.save();
      ctx.drawImage(bgImg, (width - dw) / 2, (height - dh) / 2, dw, dh);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = "#070b16";
    ctx.fillRect(0, 0, width, height);
  }
}
function spriteTransform(e) {
  const t = e.age;
  const transform = { scaleX: 1, scaleY: 1, angle: 0, offsetY: 0 };
  if (e.anim === "pulse") {
    transform.scaleX = 1 + Math.sin(t * 120) * 0.16;
    transform.scaleY = 1 + Math.cos(t * 120) * 0.16;
  } else if (e.anim === "spin") {
    transform.angle = t * 48;
  } else if (e.anim === "jitter") {
    transform.scaleX = 1 + Math.sin(t * 98) * 0.25;
    transform.scaleY = 1 + Math.cos(t * 153) * 0.25;
    transform.angle = Math.sin(t * 51) * 0.04;
  } else if (e.anim === "bv") {
    const a = Math.pow(Math.abs(Math.sin(t * 80)), 0.65);
    const b = 1 - a;
    transform.offsetY = -a * e.r * 1.15;
    transform.scaleY = 1 - b * 0.28 + a * 0.18;
    transform.scaleX = 1 + b * 0.22 - a * 0.12;
    transform.angle = Math.sin(t * 64) * 0.12;
  } else if (e.anim === "lg") {
    const wobble = Math.sin(t * 95 + e.r * 0.8);
    const drift = Math.cos(t * 140 + e.r * 1.2);
    transform.scaleX = 1 + wobble * 0.28;
    transform.scaleY = 1 + drift * 0.22;
    transform.angle = Math.sin(t * 68) * 0.18;
    transform.offsetY = Math.sin(t * 120) * 4;
  }
  return transform;
}
function drawEnemy(e) {
  const img = enemyImgs[e.kind];
  const size = e.r * 2;
  const tf = spriteTransform(e);
  
  ctx.save();
  ctx.translate(e.x, e.y + tf.offsetY);
  ctx.rotate(tf.angle);
  ctx.scale(tf.scaleX * (e.facingX < 0 ? -1 : 1), tf.scaleY);
  ctx.globalAlpha = isEnemyShielded(e) ? 0.5 : 1;
  if (img && img.complete && img.naturalWidth) {
    ctx.drawImage(img, -e.r, -e.r, size, size);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, e.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(e.x - e.r, e.y - e.r - 8, size, 4);
  ctx.fillStyle = e.livesTaken >= 9999 ? "#d400ff" : "#00f03c";
  ctx.fillRect(e.x - e.r, e.y - e.r - 8, size * (e.hp / e.maxHp), 4);
}
function drawGun() {
  const angle = Math.atan2(mouseY - cy, mouseX - cx);
  const gunSize = 96;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  if (gunImg.complete && gunImg.naturalWidth) {
    ctx.drawImage(gunImg, -gunSize / 2, -gunSize / 2, gunSize, gunSize);
  }
  ctx.restore();
}
function drawBloodPuddles() {
  for (let i = 0; i < bloodPuddles.length; i++) {
    const puddle = bloodPuddles[i];
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.translate(puddle.x, puddle.y);
    ctx.rotate(puddle.rotation);
    ctx.globalAlpha = puddle.alpha;
    ctx.fillStyle = "#650b16";
    ctx.beginPath();
    ctx.ellipse(0, 0, puddle.r * 1.35, puddle.r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
function drawBloodSplashes() {
  for (let i = 0; i < bloodSplashes.length; i++) {
    const splash = bloodSplashes[i];
    ctx.globalAlpha = Math.max(0, splash.life / splash.maxLife);
    ctx.fillStyle = "#b5162a";
    ctx.beginPath();
    ctx.arc(splash.x, splash.y, splash.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawBullets() {
  for (let i = 0; i < bullets.length; i++) {
    const b = bullets[i];
    if (bulletImg.complete && bulletImg.naturalWidth) {
      ctx.drawImage(bulletImg, b.x - 7, b.y - 7, 14, 14);
    } else {
      ctx.fillStyle = "#ffe066";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
function drawShotParticles() {
  for (let i = 0; i < shotParticles.length; i++) {
    const particle = shotParticles[i];
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = "#ffe066";
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawEnemies() {
  for (let i = 0; i < enemies.length; i++) {
    drawEnemy(enemies[i]);
  }
}
function drawPlayer() {
  if (playerImg.complete && playerImg.naturalWidth) {
    ctx.drawImage(playerImg, cx - 53, cy - 53, 106, 106);
  } else {
    ctx.fillStyle = "#4aa3ff";
    ctx.beginPath();
    ctx.arc(cx, cy, 36, 0, Math.PI * 2);
    ctx.fill();
  }
}
function Mode4Effect() {
  if (MODE_KEY !== "mode4" && MODE_KEY !== "ex_mode4") return;
  const intensity = Math.min(0.9, Math.max(0, elapsed / mode.duration)) + 0.1;
  if (intensity <= 0) return;

  const time = elapsed * 20;
  const edges = [
    { x: 0, y: 0, dx: 1, dy: 0, nx: 0, ny: 1, length: width },
    { x: width, y: 0, dx: 0, dy: 1, nx: -1, ny: 0, length: height },
    { x: width, y: height, dx: -1, dy: 0, nx: 0, ny: -1, length: width },
    { x: 0, y: height, dx: 0, dy: -1, nx: 1, ny: 0, length: height }
  ];
  ctx.save();
  ctx.globalAlpha = intensity;
  edges.forEach((edge, sideIndex) => {
    let count = Math.ceil(edge.length / 10);
    if (MODE_KEY === "ex_mode4") {
      count *= 2;
    }
    for (let i = 0; i < count; i++) {
      const phase = time + sideIndex * 1.7;
      const position = (i + 0.5) * edge.length / count;
      const pulse = (Math.sin(phase * 18) + 1) / 2;
      const rectWidth = 605 + pulse * 240;
      const rectHeight = 1 + (1 - pulse) * 24;
      const inset = 3 + (Math.sin(phase * 0.7) + 1) * 8;
      const x = edge.x + edge.dx * position + edge.nx * inset;
      const y = edge.y + edge.dy * position + edge.ny * inset;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.translate(x, y);
      ctx.rotate(phase * 2);
      ctx.fillStyle = `hsl(${12 + pulse * 38}, 100%, ${48 + pulse * 25}%)`;
      ctx.fillRect(-rectWidth / 2, -rectHeight / 2, rectWidth, rectHeight);
      ctx.restore();
    }
  });
  ctx.restore();
}
function darkness() {
  let radius = 300;
  let light = ctx.createRadialGradient(mouseX, mouseY, radius * 0.35, mouseX, mouseY, radius);
  light.addColorStop(0, "rgba(0, 0, 0, 0)");
  if (MODE_KEY == "ex_mode1") {
    light.addColorStop(1, "rgba(0, 0, 0, 0.65)");
  } else if (MODE_KEY == "ex_mode2") {
    light.addColorStop(1, "rgba(0, 0, 0, 0.65)");
  } else if (MODE_KEY == "ex_mode3") {
    light.addColorStop(1, "rgba(0, 0, 0, 1.0)");
  } else if (MODE_KEY == "ex_mode4") {
    light.addColorStop(1, "rgba(0, 0, 0, 0.65)");
  } else if (MODE_KEY == "ex_mode5") {
    light.addColorStop(1, "rgba(255, 255, 255, 0.025)");
  } else {
    return;
  }
  ctx.save();
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}
function applyScreenShake() {
  let shakeX = 0;
  let shakeY = 0;
  if (shakeDuration > 0) {
    shakeX = (Math.random() * 2 - 1) * shakePower;
    shakeY = (Math.random() * 2 - 1) * shakePower;
    ctx.translate(shakeX, shakeY);
  }
  if (mode6OverlayImgs.length) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / (canvas.width || 1);
    const scaleY = rect.height / (canvas.height || 1);
    mode6OverlayImgs.forEach(overlayImg => {
      overlayImg.style.translate = `${shakeX * scaleX}px ${shakeY * scaleY}px`;
    });
  }
}
function draw() {
  ctx.save();
  applyScreenShake();
  drawBackground();
  drawBloodPuddles();
  drawBloodSplashes();
  drawBullets();
  drawShotParticles();
  drawEnemies();
  drawPlayer();
  drawGun();
  Mode4Effect();
  darkness();
  ctx.restore();
}
function loop(ts) {
  if (!running) return;
  
  const dt = Math.min(0.033, (ts - lastTime) / 1000 || 0.016);
  lastTime = ts;
  
  update(dt);
  draw();
  requestAnimationFrame(loop);
}
function startGame() {
  resetGame();
  running = true;
  lastTime = performance.now();
  requestAnimationFrame(loop);
}
function endGame(reason) {
  running = false;
  mouseDown = false;
  if (reason === "Defeated") {
    window.location.href = GAME_OVER_URL + "?mode=" + encodeURIComponent(cfg.mode || "mode1");
    return;
  }
  if (reason === "Victory") {
    window.location.href = VICTORY_URL + "?mode=" + encodeURIComponent(cfg.mode || "mode1");
  }
}
function setMouseFromEvent(ev) {
  const rect = canvas.getBoundingClientRect();
  mouseX = (ev.clientX - rect.left) * width / rect.width;
  mouseY = (ev.clientY - rect.top) * height / rect.height;
}
canvas.addEventListener("mousedown", function (ev) {
  if (ev.button === 2) {
    ev.preventDefault();
    if (running) auto_shoot = !auto_shoot;
    return;
  }
  if (ev.button !== 0) return;
  if (!running) return;
  mouseDown = true;
  setMouseFromEvent(ev);
  shoot(mouseX, mouseY);
});
canvas.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
window.addEventListener("mousemove", setMouseFromEvent);
window.addEventListener("mouseup", function () { mouseDown = false; });
window.addEventListener("mouseleave", function () { mouseDown = false; });
window.addEventListener("resize", resize);
resize();
loadModeBackground();
draw();
startGame();
