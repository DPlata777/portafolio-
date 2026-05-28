// Hecho con IA: mini juego tipo Pac-Man programado desde cero en Canvas + JS vanilla.
// Incluye laberinto custom, IA de fantasmas, power-ups, niveles, score persistente
// y controles táctiles para móvil.

(function () {
  const COLS = 21;
  const ROWS = 23;
  const HIGH_KEY = 'arcade-high';

  // Mapa del laberinto. 1 = pared, 0 = camino con punto, 2 = power-up, 3 = vacío
  // Diseño custom inspirado en Pac-Man pero original
  const RAW_MAP = [
    '111111111111111111111',
    '120000000010000000021',
    '101110111010111011101',
    '100010000000000010001',
    '101010111111111010101',
    '100010000010000010001',
    '111110111010111011111',
    '300000001010100000003',
    '111110101010101011111',
    '300000100000001000003',
    '111110101111101011111',
    '300000100333001000003',
    '111110101111101011111',
    '300000100000001000003',
    '111110101010101011111',
    '300000001010100000003',
    '111110111010111011111',
    '100010000010000010001',
    '101010111111111010101',
    '100010000000000010001',
    '101110111010111011101',
    '120000000010000000021',
    '111111111111111111111'
  ];

  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let CELL = 24;
  let map = [];
  let totalDots = 0;
  let dotsLeft = 0;
  let score = 0;
  let lives = 3;
  let level = 1;
  let highScore = parseInt(localStorage.getItem(HIGH_KEY) || '0', 10);
  let gameRunning = false;
  let powerTime = 0;

  const DIRS = {
    up:    { x: 0,  y: -1 },
    down:  { x: 0,  y: 1 },
    left:  { x: -1, y: 0 },
    right: { x: 1,  y: 0 }
  };

  // Player (Pac-Man)
  const player = {
    x: 10, y: 17, // posición en celdas
    px: 10, py: 17, // posición pixel suavizada
    dir: 'left',
    nextDir: 'left',
    mouth: 0,
    mouthDir: 1,
    speed: 0.12
  };

  // Fantasmas: cada uno tiene un color y personalidad básica
  const ghosts = [
    { x: 10, y: 10, px: 10, py: 10, dir: 'up',    color: '#ff3333', mode: 'chase',  personality: 'chaser',   speed: 0.09 },
    { x: 10, y: 11, px: 10, py: 11, dir: 'left',  color: '#ff77dd', mode: 'chase',  personality: 'ambusher', speed: 0.09 },
    { x: 9,  y: 11, px: 9,  py: 11, dir: 'right', color: '#33ddff', mode: 'chase',  personality: 'random',   speed: 0.09 },
    { x: 11, y: 11, px: 11, py: 11, dir: 'down',  color: '#ffaa33', mode: 'chase',  personality: 'patrol',   speed: 0.09 }
  ];

  function loadMap() {
    map = RAW_MAP.map(row => row.split('').map(Number));
    totalDots = 0;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (map[y][x] === 0 || map[y][x] === 2) totalDots++;
      }
    }
    dotsLeft = totalDots;
  }

  function resetPositions() {
    player.x = 10; player.y = 17; player.px = 10; player.py = 17;
    player.dir = 'left'; player.nextDir = 'left';

    const spawns = [[10,10],[10,11],[9,11],[11,11]];
    ghosts.forEach((g, i) => {
      g.x = spawns[i][0]; g.y = spawns[i][1];
      g.px = g.x; g.py = g.y;
      g.mode = 'chase';
    });
  }

  function resizeCanvas() {
    const wrap = canvas.parentElement;
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    const cellW = w / COLS;
    const cellH = h / ROWS;
    CELL = Math.floor(Math.min(cellW, cellH));
    canvas.width = CELL * COLS;
    canvas.height = CELL * ROWS;
    canvas.style.width = (CELL * COLS) + 'px';
    canvas.style.height = (CELL * ROWS) + 'px';
  }

  function isWall(x, y) {
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return true;
    return map[y][x] === 1;
  }

  function canMove(entity, dir) {
    const d = DIRS[dir];
    return !isWall(entity.x + d.x, entity.y + d.y);
  }

  // Hecho con IA: el movimiento del player encola la siguiente dirección
  // y la aplica en cuanto está alineado a una celda (mejor sensación de control)
  function updatePlayer() {
    const dx = player.x - player.px;
    const dy = player.y - player.py;
    const aligned = Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05;

    if (aligned) {
      player.px = player.x;
      player.py = player.y;

      // Intenta cambiar dirección si está alineado
      if (player.nextDir !== player.dir && canMove(player, player.nextDir)) {
        player.dir = player.nextDir;
      }

      if (canMove(player, player.dir)) {
        const d = DIRS[player.dir];
        player.x += d.x;
        player.y += d.y;
      }
    } else {
      // Interpolación entre celdas
      player.px += (player.x - player.px) * player.speed * 5;
      player.py += (player.y - player.py) * player.speed * 5;
    }

    // Animación de la boca
    player.mouth += 0.15 * player.mouthDir;
    if (player.mouth > 1 || player.mouth < 0) player.mouthDir *= -1;

    // Come puntos
    const cell = map[player.y]?.[player.x];
    if (cell === 0) {
      map[player.y][player.x] = 3;
      score += 10;
      dotsLeft--;
    } else if (cell === 2) {
      map[player.y][player.x] = 3;
      score += 50;
      dotsLeft--;
      powerTime = 360; // ~6 segundos de poder a 60fps
      ghosts.forEach(g => g.mode = 'fright');
    }

    if (dotsLeft === 0) winLevel();
  }

  // Hecho con IA: cada fantasma elige movimiento según su personalidad
  // (chaser sigue al player, ambusher predice 2 celdas adelante,
  //  random gira aleatorio, patrol mantiene su dirección preferida)
  function updateGhost(g) {
    const dx = g.x - g.px;
    const dy = g.y - g.py;
    const aligned = Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05;

    if (aligned) {
      g.px = g.x;
      g.py = g.y;

      const possible = Object.keys(DIRS).filter(d => {
        if (!canMove(g, d)) return false;
        // No reversar dirección a menos que sea callejón sin salida
        const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' };
        return d !== opposite[g.dir];
      });

      const validDirs = possible.length > 0 ? possible : [g.dir];

      let chosen;
      if (g.mode === 'fright') {
        chosen = validDirs[Math.floor(Math.random() * validDirs.length)];
      } else {
        let target;
        if (g.personality === 'chaser') {
          target = { x: player.x, y: player.y };
        } else if (g.personality === 'ambusher') {
          const pd = DIRS[player.dir];
          target = { x: player.x + pd.x * 2, y: player.y + pd.y * 2 };
        } else if (g.personality === 'patrol') {
          // Patrulla las esquinas
          target = level % 2 === 0 ? { x: 0, y: 0 } : { x: COLS - 1, y: ROWS - 1 };
        } else {
          // random
          chosen = validDirs[Math.floor(Math.random() * validDirs.length)];
        }

        if (target) {
          chosen = validDirs.reduce((best, d) => {
            const dd = DIRS[d];
            const nx = g.x + dd.x;
            const ny = g.y + dd.y;
            const dist = Math.hypot(nx - target.x, ny - target.y);
            return (best === null || dist < best.dist) ? { dir: d, dist } : best;
          }, null)?.dir || validDirs[0];
        }
      }

      g.dir = chosen;
      if (canMove(g, g.dir)) {
        const d = DIRS[g.dir];
        g.x += d.x;
        g.y += d.y;
      }
    } else {
      const sp = g.mode === 'fright' ? g.speed * 0.6 : g.speed;
      g.px += (g.x - g.px) * sp * 5;
      g.py += (g.y - g.py) * sp * 5;
    }

    // Colisión con el player
    const distToPlayer = Math.hypot(g.px - player.px, g.py - player.py);
    if (distToPlayer < 0.7) {
      if (g.mode === 'fright') {
        score += 200;
        g.x = 10; g.y = 11; g.px = 10; g.py = 11;
        g.mode = 'chase';
      } else {
        loseLife();
      }
    }
  }

  function loseLife() {
    lives--;
    if (lives <= 0) {
      gameOver();
    } else {
      resetPositions();
      powerTime = 0;
    }
  }

  function gameOver() {
    gameRunning = false;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem(HIGH_KEY, highScore);
    }
    showOverlay(t('arcade.overlay.gameover'), t('arcade.overlay.gameover.text').replace('{score}', score), t('arcade.overlay.restart'));
  }

  function winLevel() {
    gameRunning = false;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem(HIGH_KEY, highScore);
    }
    level++;
    showOverlay(t('arcade.overlay.win'), t('arcade.overlay.win.text').replace('{level}', level), t('arcade.overlay.next'));
  }

  function startGame() {
    if (score > highScore) highScore = score;
    score = 0;
    lives = 3;
    level = 1;
    loadMap();
    resetPositions();
    hideOverlay();
    gameRunning = true;
    powerTime = 0;
  }

  function nextLevel() {
    loadMap();
    resetPositions();
    ghosts.forEach(g => g.speed += 0.01);
    hideOverlay();
    gameRunning = true;
    powerTime = 0;
  }

  // === RENDERIZADO ===
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Paredes
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (map[y][x] === 1) {
          drawWall(x, y);
        } else if (map[y][x] === 0) {
          drawDot(x, y);
        } else if (map[y][x] === 2) {
          drawPowerDot(x, y);
        }
      }
    }

    // Fantasmas
    ghosts.forEach(g => drawGhost(g));

    // Player
    drawPlayer();

    updateHUD();
  }

  function drawWall(x, y) {
    const gradient = ctx.createLinearGradient(x * CELL, y * CELL, (x + 1) * CELL, (y + 1) * CELL);
    gradient.addColorStop(0, '#0a4cdd');
    gradient.addColorStop(1, '#0066ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);

    // Borde interior brillante
    ctx.strokeStyle = '#3385ff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
  }

  function drawDot(x, y) {
    ctx.fillStyle = '#ffffaa';
    ctx.beginPath();
    ctx.arc(x * CELL + CELL / 2, y * CELL + CELL / 2, CELL * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPowerDot(x, y) {
    const pulse = Math.sin(Date.now() / 200) * 0.2 + 0.8;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 12 * pulse;
    ctx.beginPath();
    ctx.arc(x * CELL + CELL / 2, y * CELL + CELL / 2, CELL * 0.3 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Hecho con IA: dibuja Pac-Man con boca animada según dirección actual
  function drawPlayer() {
    const cx = player.px * CELL + CELL / 2;
    const cy = player.py * CELL + CELL / 2;
    const r = CELL * 0.42;

    const dirAngles = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
    const baseAngle = dirAngles[player.dir];
    const mouthOpen = player.mouth * 0.6;

    ctx.fillStyle = '#ffdd00';
    ctx.shadowColor = '#ffdd00';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, baseAngle + mouthOpen, baseAngle - mouthOpen + Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Hecho con IA: dibuja el fantasma con cuerpo, ondas inferiores y ojos
  // que miran en la dirección de movimiento. Cuando está asustado cambia color.
  function drawGhost(g) {
    const cx = g.px * CELL + CELL / 2;
    const cy = g.py * CELL + CELL / 2;
    const r = CELL * 0.42;
    const frightened = g.mode === 'fright';
    const fading = frightened && powerTime < 60 && powerTime % 20 < 10;

    ctx.fillStyle = fading ? '#ffffff' : (frightened ? '#3355ff' : g.color);

    // Cuerpo (cabeza redonda + cuerpo cuadrado con ondas inferiores)
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.2, r, Math.PI, 0);
    ctx.lineTo(cx + r, cy + r * 0.7);
    // Ondas en la base
    const waves = 4;
    for (let i = 0; i < waves; i++) {
      const x1 = cx + r - (i * 2 + 1) * (r / waves);
      const x2 = cx + r - (i * 2 + 2) * (r / waves);
      ctx.lineTo(x1, cy + r * 0.5);
      ctx.lineTo(x2, cy + r * 0.7);
    }
    ctx.closePath();
    ctx.fill();

    // Ojos
    const eyeOffset = DIRS[g.dir];
    const eyeR = r * 0.22;
    const pupilOffsetX = eyeOffset.x * eyeR * 0.5;
    const pupilOffsetY = eyeOffset.y * eyeR * 0.5;

    [-1, 1].forEach(side => {
      const ex = cx + side * r * 0.35;
      const ey = cy - r * 0.25;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = frightened ? '#ff3355' : '#0a0a3a';
      ctx.beginPath();
      ctx.arc(ex + pupilOffsetX, ey + pupilOffsetY, eyeR * 0.55, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // === GAME LOOP ===
  function loop() {
    if (gameRunning) {
      updatePlayer();
      ghosts.forEach(updateGhost);

      if (powerTime > 0) {
        powerTime--;
        if (powerTime === 0) ghosts.forEach(g => { if (g.mode === 'fright') g.mode = 'chase'; });
      }
    }
    draw();
    requestAnimationFrame(loop);
  }

  // === HUD / OVERLAY ===
  function updateHUD() {
    document.getElementById('hud-score').textContent = score;
    document.getElementById('hud-lives').textContent = '★ '.repeat(Math.max(0, lives)).trim() || '—';
    document.getElementById('hud-level').textContent = level;
    document.getElementById('hud-high').textContent = highScore;
  }

  function showOverlay(title, text, btn) {
    document.getElementById('overlay-title').textContent = title;
    document.getElementById('overlay-text').innerHTML = text;
    document.getElementById('overlay-btn').textContent = btn;
    document.getElementById('overlay').classList.remove('hidden');
  }

  function hideOverlay() {
    document.getElementById('overlay').classList.add('hidden');
  }

  // === INPUT ===
  document.addEventListener('keydown', (e) => {
    const map = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
      w: 'up', s: 'down', a: 'left', d: 'right',
      W: 'up', S: 'down', A: 'left', D: 'right'
    };
    if (map[e.key]) {
      e.preventDefault();
      player.nextDir = map[e.key];
    }
  });

  document.querySelectorAll('.arcade-touch button').forEach(btn => {
    const setDir = () => { player.nextDir = btn.getAttribute('data-dir'); };
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); setDir(); });
    btn.addEventListener('click', setDir);
  });

  document.getElementById('overlay-btn').addEventListener('click', () => {
    if (lives <= 0 || score === 0 && level === 1) {
      startGame();
    } else if (dotsLeft === 0) {
      nextLevel();
    } else {
      startGame();
    }
  });

  // === INIT ===
  window.addEventListener('resize', resizeCanvas);
  loadMap();
  resizeCanvas();
  updateHUD();
  loop();
})();
