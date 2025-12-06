const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// ================== TELA CHEIA ==================
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

// ================== UI FIXA ==================
const uiLevel = document.getElementById("level");
const uiXp = document.getElementById("xp");
const uiXpNeeded = document.getElementById("xpNeeded");
const uiHp = document.getElementById("hp");
const uiScore = document.getElementById("score");

// ================== ESTADO GLOBAL ==================
let isChoosingPowerUp = false;
let isSettingsOpen = false;
let isGameOver = false;
function gamePaused() {
  return isChoosingPowerUp || isSettingsOpen || isGameOver;
}

// ================== INPUT ==================
const keys = {};
function clearInput() { for (const k in keys) keys[k] = false; }
window.addEventListener("keydown", e => {
  keys[e.key] = true;
  // ESC abre/fecha config
  if (e.key === "Escape") {
    if (isSettingsOpen) {
      closeSettings();
    } else if (!isGameOver && !isChoosingPowerUp) {
      openSettings();
    }
  }
});
window.addEventListener("keyup", e => { keys[e.key] = false; });
window.addEventListener("blur", clearInput);

// ================== OVERLAY POWER UP ==================
let currentChoices = [];
const powerupOverlay = document.createElement("div");
powerupOverlay.style.position = "fixed";
powerupOverlay.style.inset = "0";
powerupOverlay.style.background = "rgba(0,0,0,0.7)";
powerupOverlay.style.display = "flex";
powerupOverlay.style.alignItems = "center";
powerupOverlay.style.justifyContent = "center";
powerupOverlay.style.gap = "20px";
powerupOverlay.style.zIndex = "999";
powerupOverlay.style.fontFamily = "sans-serif";
powerupOverlay.style.visibility = "hidden";
document.body.appendChild(powerupOverlay);

function createPowerupCard() {
  const card = document.createElement("div");
  card.style.width = "180px";
  card.style.background = "#333";
  card.style.border = "2px solid #fff";
  card.style.borderRadius = "8px";
  card.style.display = "flex";
  card.style.flexDirection = "column";
  card.style.alignItems = "center";
  card.style.cursor = "pointer";
  card.style.padding = "10px";
  card.style.gap = "6px";
  return card;
}

// ================== MENU DE CONFIG ==================
const settingsOverlay = document.createElement("div");
settingsOverlay.style.position = "fixed";
settingsOverlay.style.inset = "0";
settingsOverlay.style.background = "rgba(0,0,0,0.75)";
settingsOverlay.style.display = "flex";
settingsOverlay.style.flexDirection = "column";
settingsOverlay.style.alignItems = "center";
settingsOverlay.style.justifyContent = "center";
settingsOverlay.style.zIndex = "998";
settingsOverlay.style.fontFamily = "sans-serif";
settingsOverlay.style.visibility = "hidden";

const settingsBox = document.createElement("div");
settingsBox.style.background = "#222";
settingsBox.style.border = "2px solid #fff";
settingsBox.style.borderRadius = "10px";
settingsBox.style.padding = "16px 20px";
settingsBox.style.minWidth = "240px";
settingsBox.style.color = "#fff";

const settingsTitle = document.createElement("div");
settingsTitle.textContent = "Configurações";
settingsTitle.style.fontWeight = "bold";
settingsTitle.style.marginBottom = "10px";
settingsBox.appendChild(settingsTitle);

const musicLabel = document.createElement("label");
musicLabel.textContent = "Música:";
musicLabel.style.display = "block";
musicLabel.style.marginBottom = "4px";
settingsBox.appendChild(musicLabel);

const musicSlider = document.createElement("input");
musicSlider.type = "range";
musicSlider.min = "0";
musicSlider.max = "100";
musicSlider.value = "25";
musicSlider.style.width = "100%";
settingsBox.appendChild(musicSlider);

const sfxLabel = document.createElement("label");
sfxLabel.textContent = "Efeitos:";
sfxLabel.style.display = "block";
sfxLabel.style.marginTop = "10px";
sfxLabel.style.marginBottom = "4px";
settingsBox.appendChild(sfxLabel);

const sfxSlider = document.createElement("input");
sfxSlider.type = "range";
sfxSlider.min = "0";
sfxSlider.max = "100";
sfxSlider.value = "100";
sfxSlider.style.width = "100%";
settingsBox.appendChild(sfxSlider);

const closeSettingsBtn = document.createElement("button");
closeSettingsBtn.textContent = "Voltar";
closeSettingsBtn.style.marginTop = "14px";
closeSettingsBtn.style.background = "#444";
closeSettingsBtn.style.color = "#fff";
closeSettingsBtn.style.border = "1px solid #fff";
closeSettingsBtn.style.borderRadius = "6px";
closeSettingsBtn.style.padding = "6px 10px";
settingsBox.appendChild(closeSettingsBtn);

settingsOverlay.appendChild(settingsBox);
document.body.appendChild(settingsOverlay);

// ================== OVERLAY GAME OVER ==================
const gameOverOverlay = document.createElement("div");
gameOverOverlay.style.position = "fixed";
gameOverOverlay.style.inset = "0";
gameOverOverlay.style.background = "rgba(0,0,0,0.8)";
gameOverOverlay.style.display = "flex";
gameOverOverlay.style.flexDirection = "column";
gameOverOverlay.style.alignItems = "center";
gameOverOverlay.style.justifyContent = "center";
gameOverOverlay.style.gap = "12px";
gameOverOverlay.style.fontFamily = "sans-serif";
gameOverOverlay.style.zIndex = "1000";
gameOverOverlay.style.visibility = "hidden";

const gameOverText = document.createElement("div");
gameOverText.textContent = "Você morreu";
gameOverText.style.color = "#fff";
gameOverText.style.fontSize = "28px";
gameOverText.style.fontWeight = "bold";
gameOverOverlay.appendChild(gameOverText);

const gameOverScore = document.createElement("div");
gameOverScore.style.color = "#ddd";
gameOverOverlay.appendChild(gameOverScore);

const restartBtn = document.createElement("button");
restartBtn.textContent = "Reiniciar";
restartBtn.style.background = "#444";
restartBtn.style.color = "#fff";
restartBtn.style.border = "1px solid #fff";
restartBtn.style.borderRadius = "6px";
restartBtn.style.padding = "6px 14px";
restartBtn.addEventListener("click", () => { window.location.reload(); });
gameOverOverlay.appendChild(restartBtn);
document.body.appendChild(gameOverOverlay);

// ================== BOTÃO ENGRENAGEM ==================
const settingsBtn = document.createElement("div");
settingsBtn.textContent = "⚙";
settingsBtn.style.position = "fixed";
settingsBtn.style.bottom = "10px";
settingsBtn.style.right = "10px";
settingsBtn.style.width = "40px";
settingsBtn.style.height = "40px";
settingsBtn.style.borderRadius = "50%";
settingsBtn.style.background = "rgba(0,0,0,0.4)";
settingsBtn.style.border = "1px solid #fff";
settingsBtn.style.display = "flex";
settingsBtn.style.alignItems = "center";
settingsBtn.style.justifyContent = "center";
settingsBtn.style.color = "#fff";
settingsBtn.style.fontSize = "20px";
settingsBtn.style.cursor = "pointer";
settingsBtn.style.zIndex = "500";
document.body.appendChild(settingsBtn);

// ================== ÁUDIO ==================
const bgMusic = new Audio("assets/vinas_mix.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.25;

const damageAudio = new Audio("assets/vinas_damaged.mp3");
damageAudio.volume = 1.0;

let musicStarted = false;
function tryStartMusic() {
  if (musicStarted) return;
  musicStarted = true;
  bgMusic.play().catch(() => {});
}
window.addEventListener("click", tryStartMusic);
window.addEventListener("keydown", tryStartMusic);

function openSettings() { isSettingsOpen = true; clearInput(); settingsOverlay.style.visibility = "visible"; }
function closeSettings() { isSettingsOpen = false; clearInput(); settingsOverlay.style.visibility = "hidden"; }
settingsBtn.addEventListener("click", openSettings);
closeSettingsBtn.addEventListener("click", closeSettings);
musicSlider.addEventListener("input", () => { bgMusic.volume = Number(musicSlider.value) / 100; });
sfxSlider.addEventListener("input", () => { damageAudio.volume = Number(sfxSlider.value) / 100; });

// ================== SPRITES DO PLAYER ==================
const spriteIdle = new Image(); spriteIdle.src = "assets/vinas_idle.png";
const spriteLeft = new Image(); spriteLeft.src = "assets/vinas_left.png";
const spriteRight = new Image(); spriteRight.src = "assets/vinas_right.png";
const spriteDamaged = new Image(); spriteDamaged.src = "assets/vinas_damaged.png";

// ================== SPRITES DOS INIMIGOS ==================
const enemyImgVineba = new Image(); enemyImgVineba.src = "assets/vineba.png";
const enemyImgFlame  = new Image(); enemyImgFlame.src  = "assets/vineba_flamejante.png";
const enemyImgIce    = new Image(); enemyImgIce.src    = "assets/vineba_geladinha.png";

// ================== SPRITES DAS CAIXAS ==================
const chestBlessImg = new Image(); chestBlessImg.src = "assets/caixa_bençao.png";
const chestWeaponImg = new Image(); chestWeaponImg.src = "assets/caixa_armamento.png";

// ================== PLAYER ==================
const player = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  r: 40,

  moveSpeed: 2.8,
  hp: 100,
  maxHp: 100,

  fireRate: 0.6,
  lastShot: 0,
  bulletSpeed: 5,
  dmg: 10,
  bulletCount: 1,
  sprite: spriteIdle,

  damagedUntil: 0,
  lastDamageTime: -999,
  damageCooldown: 0.4,

  slowUntil: 0,
  slowFactor: 0.4,

  // coleta por gravidade
  xpGravityRadius: 0,      // distância onde o XP começa a ser puxado
  xpGravityStrength: 220,  // velocidade com que o XP vem (px/s)
};
function setPlayerSize(newR) {
  player.r = Math.max(20, Math.min(newR, 80));
}

// ================== ENTIDADES ==================
const enemies = [];
const bullets = [];
const xpGems = [];
const explosions = []; // {x,y,start,duration,r,color,type,...}
const chests = [];     // {x,y,r,type,img}

// ================== TEMPO / SPAWN / SCORE ==================
let lastTime = 0;
let spawnTimer = 0;
let spawnInterval = 1.2;
let level = 1;
let xp = 0;
let xpNeeded = 10;
let gameTime = 0;

// spawn de caixa
let nextChestTime = 90; // 1.5 min

// ================== ENEMY TEMPLATES ==================
const ENEMY_TYPES = [
  {
    id: "vineba",
    minLevel: 1,
    name: "Vineba",
    hp: 35,
    speed: 1.4,
    radius: 22,
    damage: 10,
    img: enemyImgVineba,
    onDeath: null,
  },
  {
    id: "vineba_flamejante",
    minLevel: 2,
    name: "Vineba Flamejante",
    hp: 28,
    speed: 1.9,
    radius: 22,
    damage: 10,
    img: enemyImgFlame,
    onDeath: (deadEnemy) => {
      const now = performance.now() / 1000;
      explosions.push({
        x: deadEnemy.x,
        y: deadEnemy.y,
        start: now,
        duration: 0.25,
        r: 27,
        color: "#ffb347",
        type: "fire",
        damage: 20
      });
    },
  },
  {
    id: "vineba_geladinha",
    minLevel: 2,
    name: "Vineba Geladinha",
    hp: 55,
    speed: 0.8,
    radius: 22,
    damage: 10,
    img: enemyImgIce,
    onDeath: (deadEnemy) => {
      const now = performance.now() / 1000;
      explosions.push({
        x: deadEnemy.x,
        y: deadEnemy.y,
        start: now,
        duration: 0.25,
        r: 27,
        color: "#7ed6ff",
        type: "ice",
        slowDuration: 1.0
      });
    },
  },
];

// ================== POWER UPS ==================
// Bençãos = coisas do personagem
const BLESSING_UPS = [
  {
    id: "max_hp_up",
    name: "Vida Máx. +20",
    desc: "Aumenta a vida máxima em 20 e cura 20.",
    img: "assets/pw_maxhp.png",
    apply: () => {
      player.maxHp += 20;
      player.hp = Math.min(player.hp + 20, player.maxHp);
    }
  },
  {
    id: "heal_now",
    name: "Cura 30",
    desc: "Recupera 30 de vida.",
    img: "assets/pw_heal.png",
    apply: () => {
      player.hp = Math.min(player.hp + 30, player.maxHp);
    }
  },
  {
    id: "move_speed_up",
    name: "Movimento +0.4",
    desc: "Anda mais rápido.",
    img: "assets/pw_speed.png",
    apply: () => {
      player.moveSpeed += 0.4;
    }
  },
  {
    id: "shrink",
    name: "Ficar menor",
    desc: "Diminui o tamanho do personagem.",
    img: "assets/pw_shrink.png",
    apply: () => {
      setPlayerSize(player.r - 6);
    }
  },
  {
    id: "blessing_4lan",
    name: "Benção do 4lan",
    desc: "Puxa gemas de XP que estiverem por perto.",
    img: "assets/pw_4lan.png",
    apply: () => {
      // cada vez que pega, aumenta o raio de puxar
      player.xpGravityRadius += 80; // ajusta o valor que você quiser
    }
  },
];


// Armamento = coisa da arma
const WEAPON_UPS = [
  {
    id: "bullet_speed_up",
    name: "Projétil +1",
    desc: "Seus tiros viajam mais rápido.",
    img: "assets/pw_bulletspeed.png",
    apply: () => {
      player.bulletSpeed += 1;
    }
  },
  {
    id: "fire_rate_up",
    name: "Ataque +0.25",
    desc: "Atira com mais frequência.",
    img: "assets/pw_firerate.png",
    apply: () => {
      player.fireRate += 0.25;
    }
  },
  {
    id: "bullet_dmg_up",
    name: "Dano +5",
    desc: "Aumenta o dano de cada tiro.",
    img: "assets/pw_dmg.png",
    apply: () => {
      player.dmg += 5;
    }
  },
  {
    id: "extra_projectile",
    name: "+1 Disparo",
    desc: "Atira em mais um inimigo ao mesmo tempo.",
    img: "assets/pw_proj.png",
    apply: () => {
      player.bulletCount = Math.min(player.bulletCount + 1, 6);
    }
  },
];

// pool geral para level-up
const POWER_UPS_ALL = [...BLESSING_UPS, ...WEAPON_UPS];

// ================== POWERUP FUNÇÕES ==================
function pickFromPool(pool, count = 3) {
  const temp = [...pool];
  const out = [];
  for (let i = 0; i < count && temp.length > 0; i++) {
    const idx = Math.floor(Math.random() * temp.length);
    out.push(temp[idx]);
    temp.splice(idx, 1);
  }
  return out;
}

function showPowerUpChoice(pool = null) {
  isChoosingPowerUp = true;
  clearInput();
  const src = pool ? pool : POWER_UPS_ALL;
  currentChoices = pickFromPool(src, 3);
  powerupOverlay.innerHTML = "";

  currentChoices.forEach((pu) => {
    const card = createPowerupCard();

    if (pu.img) {
      const img = document.createElement("img");
      img.src = pu.img;
      img.style.width = "100%";
      img.style.aspectRatio = "1/1";
      img.style.objectFit = "contain";
      card.appendChild(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.textContent = "Sem imagem";
      placeholder.style.color = "#fff";
      placeholder.style.height = "120px";
      placeholder.style.display = "flex";
      placeholder.style.alignItems = "center";
      placeholder.style.justifyContent = "center";
      placeholder.style.width = "100%";
      card.appendChild(placeholder);
    }

    const title = document.createElement("div");
    title.textContent = pu.name;
    title.style.color = "#fff";
    title.style.fontWeight = "bold";
    card.appendChild(title);

    const desc = document.createElement("div");
    desc.textContent = pu.desc;
    desc.style.color = "#ccc";
    desc.style.fontSize = "12px";
    desc.style.textAlign = "center";
    card.appendChild(desc);

    card.addEventListener("click", () => {
      pu.apply();
      hidePowerUpChoice();
    });

    powerupOverlay.appendChild(card);
  });

  powerupOverlay.style.visibility = "visible";
}

function hidePowerUpChoice() {
  isChoosingPowerUp = false;
  clearInput();
  powerupOverlay.style.visibility = "hidden";
}

// ================== UTIL ==================
function dist(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx*dx + dy*dy);
}
function formatTime(seconds) {
  const s = Math.floor(seconds);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m + ":" + (sec < 10 ? "0" + sec : sec);
}

// ================== NÍVEL MÁX DE INIMIGO POR TEMPO ==================
function currentAllowedEnemyLevel() {
  if (gameTime < 60) return 1;
  if (gameTime < 300) return 2;
  if (gameTime < 600) return 3;
  if (gameTime < 900) return 4;
  return 5;
}

// ================== SPAWN ENEMY ==================
function spawnEnemy() {
  const W = canvas.width;
  const H = canvas.height;

  const side = Math.floor(Math.random() * 4);
  let x, y;
  if (side === 0) { x = 0; y = Math.random() * H; }
  else if (side === 1) { x = W; y = Math.random() * H; }
  else if (side === 2) { x = Math.random() * W; y = 0; }
  else { x = Math.random() * W; y = H; }

  const maxAllowed = currentAllowedEnemyLevel();
  const available = ENEMY_TYPES.filter(t => t.minLevel <= maxAllowed);
  if (available.length === 0) return;

  const tpl = available[Math.floor(Math.random() * available.length)];

  const enemy = {
    type: tpl.id,
    id: tpl.id,
    name: tpl.name,
    x, y,
    r: tpl.radius,
    speed: tpl.speed,
    hp: tpl.hp,
    maxHp: tpl.hp,
    dmg: tpl.damage,
    img: tpl.img,
    onDeath: tpl.onDeath,
  };

  enemies.push(enemy);
}

// ================== SPAWN CHEST ==================
function scheduleNextChest(fromTime) {
  // 1.5 a 2.5 minutos depois
  const extra = 90 + Math.random() * 60;
  nextChestTime = fromTime + extra;
}
function spawnChest() {
  const W = canvas.width;
  const H = canvas.height;
  const x = 50 + Math.random() * (W - 100);
  const y = 50 + Math.random() * (H - 100);
  const isBless = Math.random() < 0.5;
  const chest = {
    x,
    y,
    r: 24,
    type: isBless ? "blessing" : "weapon",
    img: isBless ? chestBlessImg : chestWeaponImg,
    spawnTime: gameTime, // nasceu agora
    ttl: 8,              // vive 8 segundos
  };
  chests.push(chest);
}

// ================== SHOOT ==================
function shoot(now) {
  if (now - player.lastShot < 1 / player.fireRate) return;
  if (enemies.length === 0) return;

  const sorted = enemies
    .map(e => ({ e, d: dist(player.x, player.y, e.x, e.y) }))
    .sort((a, b) => a.d - b.d)
    .map(o => o.e);

  const shots = Math.min(player.bulletCount, sorted.length);

  for (let i = 0; i < shots; i++) {
    const target = sorted[i];
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const len = Math.hypot(dx, dy);
    bullets.push({
      x: player.x,
      y: player.y,
      vx: (dx / len) * player.bulletSpeed,
      vy: (dy / len) * player.bulletSpeed,
      dmg: player.dmg
    });
  }

  player.lastShot = now;
}

// ================== XP ==================
function gainXp(amount) {
  xp += amount;
  if (xp >= xpNeeded) {
    level++;
    xp -= xpNeeded;
    xpNeeded = Math.floor(xpNeeded * 1.1);
    // level-up = todas as categorias
    showPowerUpChoice(null);
  }
  uiLevel.textContent = level;
  uiXp.textContent = xp;
  uiXpNeeded.textContent = xpNeeded;
}

// ================== GAME OVER ==================
function showGameOver() {
  isGameOver = true;
  clearInput();
  gameOverOverlay.style.visibility = "visible";
  gameOverScore.textContent = "Tempo vivo: " + formatTime(gameTime);
}

// ================== DANO ==================
function applyDamage(amount, now) {
  if (now - player.lastDamageTime < player.damageCooldown) return;
  player.hp -= amount;
  player.lastDamageTime = now;
  player.damagedUntil = now + 0.15;
  player.sprite = spriteDamaged;

  try {
    damageAudio.currentTime = 0;
    damageAudio.play();
  } catch (e) {}

  if (player.hp <= 0 && !isGameOver) {
    showGameOver();
  }
}

// ================== HANDLE ENEMY DEATH (NORMAL) ==================
function handleEnemyDeath(enemy, enemyIndex) {
  if (typeof enemy.onDeath === "function") {
    enemy.onDeath(enemy);
  }
  xpGems.push({ x: enemy.x, y: enemy.y, r: 6, value: 3 });
  enemies.splice(enemyIndex, 1);
}

// ================== REMOVER INIMIGO MORTO POR EXPLOSÃO ==================
function removeEnemyFromExplosion(index) {
  const e = enemies[index];
  if (!e) return;
  xpGems.push({ x: e.x, y: e.y, r: 6, value: 3 });
  enemies.splice(index, 1);
}

// ================== PROCESSAR EFEITOS DE EXPLOSÃO ==================
function processExplosionEffects(now) {
  const toKill = [];
  for (const ex of explosions) {
    if (ex.applied) continue;

    const dPlayer = dist(ex.x, ex.y, player.x, player.y);
    if (ex.type === "fire") {
      if (dPlayer < ex.r) {
        applyDamage(ex.damage || 0, now);
      }
      // dano em inimigos
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        const d = dist(ex.x, ex.y, e.x, e.y);
        if (d < ex.r) {
          e.hp -= ex.damage || 0;
          if (e.hp <= 0) {
            toKill.push(i);
          }
        }
      }
    } else if (ex.type === "ice") {
      if (dPlayer < ex.r) {
        player.slowUntil = Math.max(player.slowUntil, now + (ex.slowDuration || 1));
      }
      // não afeta inimigos
    }

    ex.applied = true;
  }

  if (toKill.length > 0) {
    toKill.sort((a, b) => b - a);
    for (const idx of toKill) removeEnemyFromExplosion(idx);
  }
}

// ================== UPDATE ==================
function update(dt, now) {
  if (gamePaused()) return;

  const W = canvas.width;
  const H = canvas.height;

  // score
  gameTime += dt;
  if (uiScore) uiScore.textContent = formatTime(gameTime);

  // spawn de caixa
  if (gameTime >= nextChestTime) {
    spawnChest();
    scheduleNextChest(gameTime);
  }

  // input
  let mx = 0, my = 0;
  if (keys["w"] || keys["ArrowUp"]) my -= 1;
  if (keys["s"] || keys["ArrowDown"]) my += 1;
  if (keys["a"] || keys["ArrowLeft"]) mx -= 1;
  if (keys["d"] || keys["ArrowRight"]) mx += 1;

  if (now >= player.damagedUntil) {
    if (mx < 0) player.sprite = spriteLeft;
    else if (mx > 0) player.sprite = spriteRight;
    else player.sprite = spriteIdle;
  }

  const len = Math.hypot(mx, my);
  if (len > 0) { mx /= len; my /= len; }

  const isSlowed = now < player.slowUntil;
  const moveSpeedNow = isSlowed ? player.moveSpeed * player.slowFactor : player.moveSpeed;

  player.x += mx * moveSpeedNow * 60 * dt;
  player.y += my * moveSpeedNow * 60 * dt;
  player.x = Math.max(player.r, Math.min(W - player.r, player.x));
  player.y = Math.max(player.r, Math.min(H - player.r, player.y));

  // pegar caixa
  for (let i = chests.length - 1; i >= 0; i--) {
    const c = chests[i];
    const d = dist(player.x, player.y, c.x, c.y);
    if (d < player.r + c.r) {
      // abre overlay só com o tipo da caixa
      if (c.type === "blessing") {
        showPowerUpChoice(BLESSING_UPS);
      } else {
        showPowerUpChoice(WEAPON_UPS);
      }
      chests.splice(i, 1);
      break;
    }
  }

  // remover caixas vencidas
  for (let i = chests.length - 1; i >= 0; i--) {
    const c = chests[i];
    if (gameTime - c.spawnTime > c.ttl) {
      chests.splice(i, 1);
    }
  }

  // spawn de inimigos
  spawnTimer += dt;
  const maxEnemiesByTime = 4 + Math.floor(gameTime / 10);
  if (enemies.length < maxEnemiesByTime && spawnTimer >= spawnInterval) {
    spawnEnemy();
    spawnTimer = 0;
    spawnInterval = Math.max(0.4, spawnInterval - 0.03);
  }

  // mover inimigos
  for (const e of enemies) {
    const d = dist(e.x, e.y, player.x, player.y);
    const dx = (player.x - e.x) / d;
    const dy = (player.y - e.y) / d;
    e.x += dx * e.speed * 60 * dt;
    e.y += dy * e.speed * 60 * dt;

    if (d < e.r + player.r) {
      applyDamage(e.dmg, now);
    }
  }

  // tiros
  shoot(now);

  // balas
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.vx * 60 * dt;
    b.y += b.vy * 60 * dt;
    if (b.x < -50 || b.x > W + 50 || b.y < -50 || b.y > H + 50) {
      bullets.splice(i, 1);
    }
  }

  // colisão bala x inimigo
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    for (let j = bullets.length - 1; j >= 0; j--) {
      const b = bullets[j];
      const d = dist(e.x, e.y, b.x, b.y);
      if (d < e.r) {
        e.hp -= b.dmg;
        bullets.splice(j, 1);
        if (e.hp <= 0) {
          handleEnemyDeath(e, i);
        }
        break;
      }
    }
  }

  // pegar / puxar XP
for (let i = xpGems.length - 1; i >= 0; i--) {
  const g = xpGems[i];
  const d = dist(g.x, g.y, player.x, player.y);

  // 3.1 puxar se estiver no raio de gravidade
  if (player.xpGravityRadius > 0 && d < player.xpGravityRadius && d > 2) {
    // move o XP em direção ao player
    const dx = player.x - g.x;
    const dy = player.y - g.y;
    const len = Math.hypot(dx, dy) || 1;
    const vx = (dx / len) * player.xpGravityStrength * dt;
    const vy = (dy / len) * player.xpGravityStrength * dt;
    g.x += vx;
    g.y += vy;
  }

  // 3.2 coleta normal (raio padrão)
  const pickupRadius = player.r + g.r;
  if (d < pickupRadius) {
    gainXp(g.value);
    xpGems.splice(i, 1);
  }
}

  // efeitos das explosões
  processExplosionEffects(now);

  // atualizar animações de explosão
  for (let i = explosions.length - 1; i >= 0; i--) {
    const ex = explosions[i];
    if (now - ex.start > ex.duration) {
      explosions.splice(i, 1);
    }
  }

  uiHp.textContent = Math.floor(player.hp);
}

// ================== DRAW ==================
function draw() {
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // XP
  ctx.fillStyle = "cyan";
  for (const g of xpGems) {
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // CAIXAS
  for (const c of chests) {
    const size = c.r * 2;
    if (c.img && c.img.complete && c.img.width > 0) {
      ctx.drawImage(c.img, c.x - size/2, c.y - size/2, size, size);
    } else {
      ctx.fillStyle = c.type === "blessing" ? "#6cf" : "#fc6";
      ctx.beginPath();
      ctx.rect(c.x - size/2, c.y - size/2, size, size);
      ctx.fill();
    }

    // barrinha de tempo
    const elapsed = gameTime - c.spawnTime;
    const rem = Math.max(0, c.ttl - elapsed);
    const pct = rem / c.ttl; // 1 → 0
    const barW = size;
    const barH = 4;
    const barX = c.x - barW / 2;
    const barY = c.y + size / 2 + 4; // logo abaixo da caixa

    // fundo
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(barX, barY, barW, barH);

    // preenchimento
    ctx.fillStyle = "yellow";
    ctx.fillRect(barX, barY, barW * pct, barH);
  }

  // player
  const img = player.sprite || spriteIdle;
  if (img.complete && img.width > 0) {
    const size = player.r * 2;
    ctx.drawImage(img, player.x - size/2, player.y - size/2, size, size);
  } else {
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // inimigos
  for (const e of enemies) {
    const enemyImg = e.img;
    if (enemyImg && enemyImg.complete && enemyImg.width > 0) {
      const size = e.r * 2;
      ctx.drawImage(enemyImg, e.x - size/2, e.y - size/2, size, size);
    } else {
      ctx.fillStyle = "red";
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // explosões
  for (const ex of explosions) {
    const now = performance.now() / 1000;
    const t = (now - ex.start) / ex.duration;
    const clamped = Math.min(Math.max(t, 0), 1);
    const alpha = 1 - clamped;
    const r = ex.r * (1 + clamped * 1.1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = ex.color || "#ffb347";
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // balas
  ctx.fillStyle = "yellow";
  for (const b of bullets) {
    ctx.beginPath();
    ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ================== GAME LOOP ==================
function loop(timestamp) {
  const now = timestamp / 1000;
  const dt = now - lastTime;
  lastTime = now;
  update(dt, now);
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);