/**
 * Pure Canvas Fireworks, Confetti & Floating SVG Balloons Engine
 */
(function () {
  var canvas = null;
  var ctx = null;
  var particles = [];
  var rockets = [];
  var rafId = null;
  var fireworkInterval = null;
  var confettiInterval = null;
  var celebrationRunning = false;

  var COLORS = [
    '#fbbf24', // gold
    '#f43f5e', // rose
    '#38bdf8', // sky
    '#a855f7', // violet
    '#34d399', // emerald
    '#fb7185', // pink
    '#fde047', // yellow
  ];

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('party-canvas');
      if (canvas) {
        ctx = canvas.getContext('2d');
        resize();
        window.addEventListener('resize', resize);
      }
    }
    return canvas && ctx;
  }

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function randomColor() {
    return COLORS[Math.floor(Math.random() * COLORS.length)];
  }

  function spawnConfetti(xRatio, yRatio, count) {
    if (!ensureCanvas()) return;
    var originX = (typeof xRatio === 'number' ? xRatio : 0.5) * canvas.width;
    var originY = (typeof yRatio === 'number' ? yRatio : 0.35) * canvas.height;
    var total = count || 70;

    for (var i = 0; i < total; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 3 + Math.random() * 9;
      particles.push({
        kind: 'confetti',
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        gravity: 0.18,
        drag: 0.985,
        size: 6 + Math.random() * 6,
        color: randomColor(),
        alpha: 1,
        decay: 0.008 + Math.random() * 0.008,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
      });
    }
    startLoop();
  }

  function launchRocket() {
    if (!ensureCanvas()) return;
    rockets.push({
      x: canvas.width * (0.15 + Math.random() * 0.7),
      y: canvas.height + 10,
      vx: (Math.random() - 0.5) * 2.2,
      vy: -(9 + Math.random() * 4.5),
      targetY: canvas.height * (0.14 + Math.random() * 0.32),
      color: randomColor(),
    });
    startLoop();
  }

  function explodeRocket(r) {
    var count = 58;
    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      var speed = 2 + Math.random() * 5.5;
      particles.push({
        kind: 'spark',
        x: r.x,
        y: r.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.075,
        drag: 0.96,
        size: 2.2 + Math.random() * 2.3,
        color: Math.random() < 0.75 ? r.color : '#ffffff',
        alpha: 1,
        decay: 0.013 + Math.random() * 0.012,
      });
    }
  }

  function tick() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update rockets
    for (var i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i];
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.12;

      ctx.save();
      ctx.beginPath();
      ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = r.color;
      ctx.shadowBlur = 12;
      ctx.shadowColor = r.color;
      ctx.fill();
      ctx.restore();

      if (r.y <= r.targetY || r.vy >= -1) {
        explodeRocket(r);
        rockets.splice(i, 1);
      }
    }

    // Update sparks & confetti
    for (var j = particles.length - 1; j >= 0; j--) {
      var p = particles[j];
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > canvas.height + 40) {
        particles.splice(j, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      if (p.kind === 'confetti') {
        p.rotation += p.rotSpeed;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();
      }
      ctx.restore();
    }

    if (particles.length > 0 || rockets.length > 0 || celebrationRunning) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function spawnBalloons() {
    var layer = document.getElementById('balloons-layer');
    if (!layer) return;
    layer.innerHTML = '';

    var balloonColors = ['#fbbf24', '#f43f5e', '#38bdf8', '#a855f7', '#34d399', '#fb7185'];
    for (var i = 0; i < 14; i++) {
      var color = balloonColors[i % balloonColors.length];
      var div = document.createElement('div');
      div.className = 'balloon';
      div.style.left = (4 + Math.random() * 90).toFixed(1) + '%';
      div.style.animationDuration = (9 + Math.random() * 8).toFixed(2) + 's';
      div.style.animationDelay = (-Math.random() * 9).toFixed(2) + 's';
      div.innerHTML =
        '<svg viewBox="0 0 60 88" width="48" height="70" fill="none">' +
        '  <ellipse cx="30" cy="28" rx="22" ry="26" fill="' + color + '" />' +
        '  <ellipse cx="22" cy="20" rx="6" ry="10" fill="rgba(255,255,255,0.3)" transform="rotate(-15 22 20)" />' +
        '  <polygon points="30,54 25,60 35,60" fill="' + color + '" />' +
        '  <path d="M30 60 Q26 72 32 86" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" />' +
        '</svg>';
      layer.appendChild(div);
    }
  }

  function burstCrackersAt(clientX, clientY, intense) {
    if (!ensureCanvas()) return;
    var sparkCount = intense ? 34 : 14;
    var baseColor = randomColor();

    for (var i = 0; i < sparkCount; i++) {
      var angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
      var speed = intense ? (2.5 + Math.random() * 6.5) : (1.2 + Math.random() * 3.8);
      particles.push({
        kind: 'spark',
        x: clientX,
        y: clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.085,
        drag: 0.95,
        size: intense ? (2.2 + Math.random() * 2.4) : (1.6 + Math.random() * 1.8),
        color: Math.random() < 0.72 ? (intense ? randomColor() : baseColor) : '#ffffff',
        alpha: 1,
        decay: intense ? (0.016 + Math.random() * 0.012) : (0.028 + Math.random() * 0.016),
      });
    }

    if (intense) {
      for (var j = 0; j < 12; j++) {
        var cAngle = Math.random() * Math.PI * 2;
        var cSpeed = 2 + Math.random() * 5.5;
        particles.push({
          kind: 'confetti',
          x: clientX,
          y: clientY,
          vx: Math.cos(cAngle) * cSpeed,
          vy: Math.sin(cAngle) * cSpeed - 2,
          gravity: 0.16,
          drag: 0.98,
          size: 5 + Math.random() * 4,
          color: randomColor(),
          alpha: 1,
          decay: 0.014 + Math.random() * 0.01,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.25,
        });
      }
    }

    startLoop();
  }

  window.PartyEffects = {
    burstConfetti: function (xRatio, yRatio, count) {
      spawnConfetti(xRatio, yRatio, count);
    },
    burstCrackersAt: function (clientX, clientY, intense) {
      burstCrackersAt(clientX, clientY, Boolean(intense));
    },
    startCelebration: function () {
      if (celebrationRunning) return;
      celebrationRunning = true;
      ensureCanvas();
      spawnBalloons();

      // Opening barrage
      spawnConfetti(0.25, 0.45, 70);
      spawnConfetti(0.75, 0.45, 70);
      launchRocket();
      window.setTimeout(launchRocket, 350);
      window.setTimeout(launchRocket, 700);

      fireworkInterval = window.setInterval(function () {
        if (!celebrationRunning) return;
        launchRocket();
        if (Math.random() > 0.45) {
          window.setTimeout(launchRocket, 240);
        }
      }, 1500);

      confettiInterval = window.setInterval(function () {
        if (!celebrationRunning) return;
        spawnConfetti(0.15 + Math.random() * 0.7, 0.15 + Math.random() * 0.25, 32);
      }, 2600);

      startLoop();
    },
    stopCelebration: function () {
      celebrationRunning = false;
      if (fireworkInterval !== null) {
        window.clearInterval(fireworkInterval);
        fireworkInterval = null;
      }
      if (confettiInterval !== null) {
        window.clearInterval(confettiInterval);
        confettiInterval = null;
      }
      var layer = document.getElementById('balloons-layer');
      if (layer) layer.innerHTML = '';
    },
  };
})();
