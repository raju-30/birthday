/**
 * The Ultimate Birthday Test — Main Interactive State Machine
 */
(function () {
  var cfg = window.BIRTHDAY_CONFIG;
  var sound = window.SoundEngine;
  var fx = window.PartyEffects;
  var pdfReport = window.PdfReport;

  var currentStage = 1;
  var stage1LoopDone = false;
  var stageCleanups = [];

  var testStats = {
    startedAtMs: Date.now(),
    completedAtMs: null,
    completedAt: null,
    totalButtonClicks: 0,
    verificationAnswers: [],
    reflexAttempts: 0,
    holdAttempts: 0,
    sliderAttempts: 0,
    confirmPopupsCompleted: 7,
    enduranceTotalClicks: 54,
    botVerification: {
      intelligentSelections: [],
      achievements: [],
      brainCells: '',
    },
    assignedTitle: '',
  };

  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('button')) {
      testStats.totalButtonClicks++;
    }
  });

  // Inline SVG icons for Next, Continue, Storage, and Download buttons
  var ARROW_RIGHT_ICON =
    '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">' +
    '  <path d="M4 10h12m0 0-4.5-4.5M16 10l-4.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  var DOWNLOAD_ICON =
    '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">' +
    '  <path d="M10 3v9.5m0 0-3.8-3.8M10 12.5l3.8-3.8M4 15.5h12" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  var ICONS = {
    bolt: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/></svg>',
    clipboard: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>',
    target: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    gift: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>',
    giftLarge: '<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    scale: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    maximize: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',
    flame: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    music: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    volumeOn: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volumeOff: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>',
    check: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3.5 8.5 6.5 11.5 12.5 4.5"/></svg>',
  };

  // DOM references
  var stageRoot = document.getElementById('stage-root');
  var topBar = document.getElementById('top-bar');
  var brandTitle = document.getElementById('brand-title');
  var brandSubtitle = document.getElementById('brand-subtitle');
  var brandIcon = document.getElementById('brand-icon');
  var progressPanel = document.getElementById('progress-panel');
  var progressSublabel = document.getElementById('progress-sublabel');
  var progressPercent = document.getElementById('progress-percent');
  var progressFill = document.getElementById('progress-fill');
  var muteBtn = document.getElementById('mute-btn');
  var muteIcon = document.getElementById('mute-icon');
  var muteLabel = document.getElementById('mute-label');
  var musicBtn = document.getElementById('music-toggle-btn');
  var musicIcon = document.getElementById('music-icon');
  var musicLabel = document.getElementById('music-label');
  var blackoutOverlay = document.getElementById('blackout-overlay');
  var blackoutContent = document.getElementById('blackout-content');
  var errorCrashOverlay = document.getElementById('error-crash-overlay');
  var errorCrashLogs = document.getElementById('error-crash-logs');
  var lightboxModal = document.getElementById('lightbox-modal');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxCloseBtn = document.getElementById('lightbox-close-btn');

  var MISLEADING_PROGRESS = {
    1: { stageText: 'Stage 1 of 5', percent: 8, label: '8%', sublabel: 'Initializing unnecessary friction...' },
    's1-loader': { stageText: 'Stage 1 of 5', percent: 15, label: '15%', sublabel: 'Loading...' },
    2: { stageText: 'Stage 2 of 6', percent: 42, label: '42%', sublabel: 'Evaluating emotional readiness...' },
    'sys-update': { stageText: 'Stage 3 of 8', percent: 51, label: '51%', sublabel: 'Installing mandatory update...' },
    3: { stageText: 'Stage 4 of 9', percent: 69, label: '69%', sublabel: 'Almost there. (Source: trust me)' },
    'btn-multiply': { stageText: 'Stage 5 of 10', percent: 64, label: '64%', sublabel: 'Multiplying buttons...' },
    4: { stageText: 'Stage 6 of 12', percent: 14, label: '14%', sublabel: 'Dropped 50% due to questionable answers.' },
    'hold-btn': { stageText: 'Stage 7 of 10', percent: 72, label: '72%', sublabel: 'Testing finger stamina...' },
    5: { stageText: 'Stage 7 of 12', percent: 87, label: '87%', sublabel: 'Definitely not stalling right now.' },
    'endless-scroll': { stageText: 'Stage 8 of 15', percent: 81, label: '81%', sublabel: 'Extending page length...' },
    6: { stageText: 'Stage 8 of 15', percent: 29, label: '29%', sublabel: 'Legal team requested another detour.' },
    'confirm-popups': { stageText: 'Stage 9 of 18', percent: 88, label: '88%', sublabel: 'Confirming your confirmation...' },
    7: { stageText: 'Stage 9 of 20', percent: 94, label: '94%', sublabel: 'Opening mystery crates...' },
    'stubborn-slider': { stageText: 'Stage 9 of 22', percent: 96, label: '96%', sublabel: 'Calibrating slider friction...' },
    8: { stageText: 'Stage 10 of 25', percent: 99, label: '99%', sublabel: 'Just one tiny formality left.' },
    9: { stageText: 'Stage 10 of 27', percent: 99.4, label: '99.4%', sublabel: 'Calibrating surprise...' },
    spin: { stageText: 'Stage 11 of 27', percent: 99.8, label: '99.8%', sublabel: 'Finalizing profile...' },
    'server-queue': { stageText: 'Stage 11 of 27', percent: 99.82, label: '99.82%', sublabel: 'Waiting in server queue...' },
    'fake-premium': { stageText: 'Stage 11 of 27', percent: 99.84, label: '99.84%', sublabel: 'Checking subscription...' },
    'dog-captcha': { stageText: 'Stage 11 of 27', percent: 99.85, label: '99.85%', sublabel: 'Verifying dog...' },
    'control-panel': { stageText: 'Stage 12 of 27', percent: 99.88, label: '99.88%', sublabel: 'Calibrating control switches...' },
    'fake-404': { stageText: 'Stage 12 of 27', percent: 99.9, label: '99.9%', sublabel: 'Searching for surprise...' },
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function addTimeout(fn, ms) {
    var id = window.setTimeout(fn, ms);
    stageCleanups.push(function () {
      window.clearTimeout(id);
    });
    return id;
  }

  function addInterval(fn, ms) {
    var id = window.setInterval(fn, ms);
    stageCleanups.push(function () {
      window.clearInterval(id);
    });
    return id;
  }

  function addDocListener(eventName, handler, options) {
    document.addEventListener(eventName, handler, options);
    stageCleanups.push(function () {
      document.removeEventListener(eventName, handler, options);
    });
  }

  function clearStageTimers() {
    while (stageCleanups.length > 0) {
      var cleanup = stageCleanups.pop();
      try {
        cleanup();
      } catch (_) { }
    }
  }

  // Preload all photographs silently into browser cache without exposing in DOM
  function preloadAllPhotographs() {
    var urls = [];
    if (cfg.dogProofPhoto && cfg.dogProofPhoto.url) {
      urls.push(cfg.dogProofPhoto.url);
    }
    if (Array.isArray(cfg.lootBoxes)) {
      cfg.lootBoxes.forEach(function (box) {
        if (box.url) urls.push(box.url);
      });
    }
    if (Array.isArray(cfg.photos)) {
      cfg.photos.forEach(function (p) {
        if (p.imageUrl) urls.push(p.imageUrl);
      });
    }
    if (cfg.dogCaptcha && cfg.dogCaptcha.targetUrl) {
      urls.push(cfg.dogCaptcha.targetUrl);
      if (Array.isArray(cfg.dogCaptcha.decoyUrls)) {
        cfg.dogCaptcha.decoyUrls.forEach(function (u) { urls.push(u); });
      }
    }
    urls.forEach(function (url) {
      var img = new Image();
      img.src = url;
    });
  }

  // Lightbox helper for enlarged / fullscreen photo viewing
  function openLightbox(src, alt, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    if (caption) {
      lightboxCaption.textContent = caption;
      lightboxCaption.classList.remove('hidden');
    } else {
      lightboxCaption.textContent = '';
      lightboxCaption.classList.add('hidden');
    }
    lightboxModal.classList.remove('hidden');
  }

  function closeLightbox() {
    lightboxModal.classList.add('hidden');
    lightboxImg.src = '';
  }

  lightboxCloseBtn.addEventListener('click', closeLightbox);
  lightboxModal.addEventListener('click', function (e) {
    if (e.target === lightboxModal) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !lightboxModal.classList.contains('hidden')) {
      closeLightbox();
    }
  });

  function setProgress(percent, label, sublabel) {
    progressPercent.textContent = label;
    progressSublabel.textContent = sublabel;
    progressFill.style.width = Math.max(3, Math.min(100, percent)) + '%';
  }

  function updateChrome(stage) {
    if (stage === 10) {
      brandTitle.textContent = 'Surprise Unlocked';
      brandSubtitle.textContent = 'Verification Complete';
      brandIcon.innerHTML = ICONS.sparkles;
      progressPanel.classList.add('hidden');
      musicBtn.classList.remove('hidden');
      document.body.classList.add('finale-mode');
    } else {
      brandTitle.textContent = cfg.siteTitle || 'The Ultimate Birthday Test';
      var info = MISLEADING_PROGRESS[stage];
      brandSubtitle.textContent = (info && info.stageText) ? info.stageText : 'Stage ' + stage + ' of 27';
      brandIcon.innerHTML = ICONS.bolt;
      progressPanel.classList.remove('hidden');
      musicBtn.classList.add('hidden');
      document.body.classList.remove('finale-mode');
      if (info) {
        setProgress(info.percent, info.label, info.sublabel);
      }
    }
  }

  function goToStage(nextStage) {
    clearStageTimers();
    if (errorCrashOverlay) errorCrashOverlay.classList.add('hidden');

    function mountStage() {
      stageRoot.classList.remove('page-exit');
      currentStage = nextStage;
      updateChrome(nextStage);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      switch (nextStage) {
        case 1: renderStage1(); break;
        case 's1-loader': renderStage1ShimmerLoader(); break;
        case 2: renderStage2(); break;
        case 'sys-update': renderSystemUpdateStage(); break;
        case 3: renderStage3(); break;
        case 'btn-multiply': renderButtonMultiplicationStage(); break;
        case 4: renderStage4(); break;
        case 'hold-btn': renderHoldToContinueStage(); break;
        case 5: renderStage5(); break;
        case 'endless-scroll': renderEndlessScrollStage(); break;
        case 6: renderStage6(); break;
        case 'confirm-popups': renderConfirmationPopupsStage(); break;
        case 7: renderStage7(); break;
        case 'stubborn-slider': renderStubbornSliderStage(); break;
        case 8: renderStage8(); break;
        case 9: renderStage9(); break;
        case 'spin': renderPreFinaleLoader(); break;
        case 'server-queue': renderServerQueueStage(); break;
        case 'fake-premium': renderFakePremiumStage(); break;
        case 'dog-captcha': renderDogCaptchaStage(); break;
        case 'control-panel': renderControlPanelStage(); break;
        case 'fake-404': renderFake404Stage(); break;
        case 10: renderStage10(); break;
      }
    }

    if (stageRoot.innerHTML.trim() !== '') {
      stageRoot.classList.add('page-exit');
      addTimeout(mountStage, 180);
    } else {
      mountStage();
    }
  }

  // Move button inside a local arena (used in Stage 6 Reject button)
  function moveButtonInsideArena(btn, arena) {
    var arenaRect = arena.getBoundingClientRect();
    var btnRect = btn.getBoundingClientRect();
    var pad = 12;
    var maxX = Math.max(pad, arenaRect.width - btnRect.width - pad);
    var maxY = Math.max(pad, arenaRect.height - btnRect.height - pad);

    var nextLeft = pad + Math.random() * (maxX - pad);
    var nextTop = pad + Math.random() * (maxY - pad);

    btn.style.transform = 'none';
    btn.style.left = Math.round(nextLeft) + 'px';
    btn.style.top = Math.round(nextTop) + 'px';
  }

  /* ========================================================================
     STAGE 1: Suspicious Welcome
     ======================================================================== */
  function renderStage1() {
    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <h1 class="stage-title">UCSR has prepared a very special surprise for you.</h1>' +
      '  <p class="stage-desc">Please remain calm, keep your expectations wildly under control, and press the button below when ready.</p>' +
      '  <div id="s1-actions">' +
      '    <button type="button" id="s1-reveal-btn" class="btn btn-primary btn-full">Reveal My Surprise.</button>' +
      '  </div>' +
      '</section>';

    var revealBtn = document.getElementById('s1-reveal-btn');
    var actions = document.getElementById('s1-actions');

    revealBtn.addEventListener('click', function () {
      sound.playClick();
      setProgress(17, '17%', 'Preparing next step...');
      actions.innerHTML =
        '<button type="button" id="s1-continue-btn" class="btn btn-primary btn-full">' +
        '  <span>Continue</span>' +
        ARROW_RIGHT_ICON +
        '</button>';
      document.getElementById('s1-continue-btn').addEventListener('click', function () {
        sound.playClick();
        if (!stage1LoopDone) {
          stage1LoopDone = true;
          goToStage('s1-loader');
        } else {
          goToStage(2);
        }
      });
    });
  }

  function createTextShimmerWaveHtml(text, durationSec, spread) {
    var dur = durationSec || 1;
    var spr = spread || 1;
    var chars = String(text).split('');
    var repeatDelaySec = (chars.length * 0.05) / spr;
    var totalCycleSec = dur + repeatDelaySec;

    var spans = chars
      .map(function (ch, i) {
        var delaySec = (i * dur * (1 / spr)) / chars.length;
        return (
          '<span class="shimmer-wave-char" style="animation-duration:' +
          totalCycleSec.toFixed(3) +
          's;animation-delay:' +
          delaySec.toFixed(3) +
          's;">' +
          escapeHtml(ch) +
          '</span>'
        );
      })
      .join('');

    return '<p class="text-shimmer-wave">' + spans + '</p>';
  }

  function renderStage1ShimmerLoader() {
    var titles = [
      'paniki malina vaalu',
      'Ms.Reddy',
      'bewarse',
      'MasterMentalPiece',
    ];

    stageRoot.innerHTML = '';
    var overlay = document.createElement('div');
    overlay.className = 'fullpage-shimmer-overlay';
    overlay.innerHTML = createTextShimmerWaveHtml(titles[0], 1, 1);
    document.body.appendChild(overlay);
    stageCleanups.push(function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    });

    var stepMs = 1550;
    titles.forEach(function (label, idx) {
      if (idx === 0) return;
      addTimeout(function () {
        sound.playClick();
        overlay.innerHTML = createTextShimmerWaveHtml(label, 1, 1);
      }, idx * stepMs);
    });

    addTimeout(function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      goToStage(1);
    }, titles.length * stepMs);
  }

  /* ========================================================================
     STAGE 2: Mandatory Verification Questions (Multi-Select Enabled)
     ======================================================================== */
  function renderStage2() {
    var questions = [
      {
        q: 'Are you sure today is your birthday?',
        options: [
          { label: 'Yes, obviously', reply: 'Abboh!! Telusey....' },
          { label: 'I think so?', reply: 'Nee Birthday neekey teliyaka potey ela bewarse!!' },
        ],
      },
      {
        q: 'Are you emotionally prepared to become older?',
        options: [
          { label: 'Yes', reply: 'Nuv musalidanivey!!' },
          { label: 'No', reply: 'Nuv no pettina...nuv musalidanivi avutav....' },
        ],
      },
      {
        q: 'What is the colour of your brain?',
        options: [
          { label: 'Asla nak untey ney ga...color teliyadaniki...', reply: 'Good selection' },
          { label: 'Choosta undu....', reply: 'Lenidi emi choostav ley' },
        ],
      },
      {
        q: 'Would you like to answer a few more questions?',
        options: [
          { label: 'Yes', reply: 'Parla baney opika undi...choostav ga ee uma Chandra aadichey aata...' },
          { label: 'No', reply: 'Nuv nijam ga musal danivey' },
        ],
      },
    ];

    var qIndex = 0;

    function renderQuestion() {
      var item = questions[qIndex];
      var selectedIdx = null;

      var optionsHtml = item.options
        .map(function (opt, idx) {
          return (
            '<button type="button" class="btn option-btn" data-opt="' +
            idx +
            '">' +
            escapeHtml(opt.label) +
            '</button>'
          );
        })
        .join('');

      stageRoot.innerHTML =
        '<section class="stage-card glass">' +
        '  <div class="stage-badge">' + ICONS.clipboard + ' Mandatory Verification • ' +
        (qIndex + 1) +
        ' / ' +
        questions.length +
        '</div>' +
        '  <h2 class="stage-title">' +
        escapeHtml(item.q) +
        '</h2>' +
        '  <div class="options-stack" id="s2-options">' +
        optionsHtml +
        '</div>' +
        '  <div id="s2-reply"></div>' +
        '  <div id="s2-next-wrap" style="margin-top:16px;"></div>' +
        '</section>';

      var optionBtns = stageRoot.querySelectorAll('.option-btn');
      var replyBox = document.getElementById('s2-reply');
      var nextWrap = document.getElementById('s2-next-wrap');
      var isLast = qIndex === questions.length - 1;
      var btnLabel = isLast ? 'Continue' : 'Next';

      optionBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = btn.getAttribute('data-opt');
          selectedIdx = idx;
          optionBtns.forEach(function (b) { b.classList.remove('selected'); });
          btn.classList.add('selected');
          sound.playWrong();

          if (qIndex === 2) {
            setProgress(23, '23%', 'Wait... progress went backwards. Oops.');
          }

          var chosen = item.options[Number(idx)];
          replyBox.innerHTML = chosen && chosen.reply
            ? '<div class="callout" style="margin:10px 0 0;">' + escapeHtml(chosen.reply) + '</div>'
            : '';

          if (!document.getElementById('s2-next-btn')) {
            nextWrap.innerHTML =
              '<button type="button" id="s2-next-btn" class="btn btn-primary btn-full">' +
              '  <span>' + btnLabel + '</span>' +
              ARROW_RIGHT_ICON +
              '</button>';

            document.getElementById('s2-next-btn').addEventListener('click', function () {
              sound.playClick();
              var finalOpt = item.options[Number(selectedIdx)];
              testStats.verificationAnswers.push({
                question: item.q,
                answer: finalOpt ? finalOpt.label : '',
                response: finalOpt ? finalOpt.reply : '',
              });
              if (isLast) {
                goToStage('sys-update');
              } else {
                qIndex++;
                renderQuestion();
              }
            });
          }
        });
      });
    }

    renderQuestion();
  }

  /* ========================================================================
     STAGE 3: Reflex & Humiliation Check (27 Attempts, 15th Fake Surrender)
     ======================================================================== */
  function renderStage3() {
    var fakeSurrenderAt = 15; // Shows "Fine here is surprise" at 15th attempt
    var finalSurrenderAt = 27; // Actual clickable unlock at 27th attempt
    var attempts = 0;
    var fakeSurrenderActive = false;
    var prankPopupOpen = false;
    var surrendered = false;
    var lastDodgeTime = 0;
    var lastZone = -1;

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.target + ' Reflex &amp; Humiliation Check</div>' +
      '  <h2 class="stage-title">Click the button below to receive your birthday gift.</h2>' +
      '  <p class="stage-desc">Go ahead. Catch it if you can.</p>' +
      '  <div class="attempt-pill" id="s3-attempts">Attempts: 0</div>' +
      '  <div class="arena" id="s3-arena">' +
      '    <button type="button" id="s3-btn" class="btn btn-primary escaping-btn" style="max-width:calc(100% - 24px);">' + ICONS.gift + '<span>Receive Birthday Gift</span></button>' +
      '  </div>' +
      '</section>';

    var arena = document.getElementById('s3-arena');
    var btn = document.getElementById('s3-btn');
    var attemptsEl = document.getElementById('s3-attempts');

    function showPrankPopup(message) {
      prankPopupOpen = true;
      var overlay = document.createElement('div');
      overlay.className = 'prank-popup-backdrop';
      overlay.innerHTML =
        '<div class="prank-popup-card">' +
        '  <p class="prank-popup-text">' + escapeHtml(message) + '</p>' +
        '  <button type="button" class="btn btn-primary btn-full" id="s3-prank-ok">Continue</button>' +
        '</div>';
      document.body.appendChild(overlay);
      stageCleanups.push(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      });

      function closePopup() {
        if (!prankPopupOpen) return;
        prankPopupOpen = false;
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        lastDodgeTime = Date.now();
        moveButtonAllOverBox();
      }

      document.getElementById('s3-prank-ok').addEventListener('click', function () {
        sound.playClick();
        closePopup();
      });
    }

    // Place button clearly inside the arena box right away (pixel coords)
    function centerButtonInBox() {
      var pad = 12;
      var arenaW = arena.clientWidth;
      var arenaH = arena.clientHeight;
      var btnW = btn.offsetWidth || 210;
      var btnH = btn.offsetHeight || 48;
      var x = Math.max(pad, Math.round((arenaW - btnW) / 2));
      var y = Math.max(pad, Math.round((arenaH - btnH) / 2));
      btn.style.transform = 'none';
      btn.style.left = x + 'px';
      btn.style.top = y + 'px';
    }
    window.requestAnimationFrame(centerButtonInBox);

    function moveButtonAllOverBox() {
      var pad = 12;
      var arenaW = arena.clientWidth;
      var arenaH = arena.clientHeight;
      var btnW = btn.offsetWidth || 210;
      var btnH = btn.offsetHeight || 48;

      var minX = pad;
      var maxX = Math.max(minX, arenaW - btnW - pad);
      var minY = pad;
      var maxY = Math.max(minY, arenaH - btnH - pad);

      // 6 zones covering the entire box: top-left, top-right, mid-left, mid-right, bottom-left, bottom-right
      var zones = [
        [0.05, 0.05],
        [0.95, 0.05],
        [0.08, 0.50],
        [0.92, 0.50],
        [0.05, 0.95],
        [0.95, 0.95],
      ];

      var zoneIdx = Math.floor(Math.random() * zones.length);
      if (zoneIdx === lastZone) {
        zoneIdx = (zoneIdx + 1 + Math.floor(Math.random() * (zones.length - 1))) % zones.length;
      }
      lastZone = zoneIdx;

      var zx = zones[zoneIdx][0];
      var zy = zones[zoneIdx][1];
      var jitterX = (Math.random() - 0.5) * 0.25;
      var jitterY = (Math.random() - 0.5) * 0.22;

      var rx = Math.min(1, Math.max(0, zx + jitterX));
      var ry = Math.min(1, Math.max(0, zy + jitterY));

      var nextX = Math.round(minX + rx * (maxX - minX));
      var nextY = Math.round(minY + ry * (maxY - minY));

      // Strict clamp inside the box range
      nextX = Math.min(maxX, Math.max(minX, nextX));
      nextY = Math.min(maxY, Math.max(minY, nextY));

      btn.style.transform = 'none';
      btn.style.left = nextX + 'px';
      btn.style.top = nextY + 'px';
    }

    function dodge(e) {
      if (surrendered || fakeSurrenderActive || prankPopupOpen) return;
      var now = Date.now();
      if (now - lastDodgeTime < 150) return;
      lastDodgeTime = now;

      if (e && e.cancelable) e.preventDefault();

      attempts++;
      attemptsEl.textContent = 'Attempts: ' + attempts;
      sound.playBoing();

      if (attempts === fakeSurrenderAt) {
        fakeSurrenderActive = true;
        btn.classList.add('surrendered');
        btn.innerHTML = ICONS.gift + '<span>Fine here is surprise</span>';
        btn.style.left = '';
        btn.style.top = '';
        btn.style.transform = '';
        return;
      }

      if (attempts >= finalSurrenderAt) {
        surrendered = true;
        btn.classList.add('surrendered');
        btn.innerHTML = ICONS.gift + '<span>Receive Birthday Gift</span>';
        btn.style.left = '';
        btn.style.top = '';
        btn.style.transform = '';
        return;
      }

      moveButtonAllOverBox();
    }

    // Desktop proximity inside the arena box: occasionally let user get very close before moving
    arena.addEventListener('mousemove', function (e) {
      if (surrendered || fakeSurrenderActive || prankPopupOpen) return;
      var rect = btn.getBoundingClientRect();
      var dx = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right);
      var dy = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom);
      var edgeDist = Math.hypot(dx, dy);

      var closeTeaseMode = attempts % 4 === 2;
      var triggerRadius = closeTeaseMode ? 2 : 24;
      if (edgeDist <= triggerRadius) {
        dodge(e);
      }
    });

    btn.addEventListener('pointerenter', function (e) {
      if (!surrendered && !fakeSurrenderActive && !prankPopupOpen && e.pointerType === 'mouse') {
        dodge(e);
      }
    });
    btn.addEventListener('touchstart', function (e) {
      if (!surrendered && !fakeSurrenderActive && !prankPopupOpen) {
        dodge(e);
      }
    }, { passive: false });
    btn.addEventListener('pointerdown', function (e) {
      if (!surrendered && !fakeSurrenderActive && !prankPopupOpen) {
        dodge(e);
      }
    });

    btn.addEventListener('click', function (e) {
      if (fakeSurrenderActive) {
        fakeSurrenderActive = false;
        attempts++;
        attemptsEl.textContent = 'Attempts: ' + attempts;
        sound.playWrong();
        btn.classList.remove('surrendered');
        btn.innerHTML = ICONS.gift + '<span>Receive Birthday Gift</span>';
        showPrankPopup('abba enti appudey...nokku nokku....');
        return;
      }

      if (!surrendered) {
        dodge(e);
        return;
      }
      testStats.reflexAttempts = attempts;
      sound.playSuccess();
      goToStage('btn-multiply');
    });
  }

  /* ========================================================================
     STAGE 4: Security Verification (Names Only for Q1, Multi-Select All)
     ======================================================================== */
  function renderStage4() {
    var suspectNames = [
      { id: 'paniki', label: 'Paniki Malina Vaalu' },
      { id: 'bewarse', label: 'Bewarse' },
      { id: 'msreddy', label: 'Ms.Reddy' },
      { id: 'master', label: 'Master mental piece...' },
    ];

    var achievementOptions = [
      'Getting up early',
      'Irritating ur close peoples',
      'Nothing',
    ];

    var brainCellOptions = [
      'Nak asla brain ledu',
      'Unna nen musaldanini...count cheesy opika ledu...',
    ];

    var selectedTiles = {};
    var selectedAchievements = {};
    var selectedBrain = '';
    var dogProofRevealed = false;

    // Only the names — zero icons, stamps, or labels
    var tilesHtml = suspectNames
      .map(function (f) {
        return (
          '<button type="button" class="classified-card' +
          (f.spanFull ? ' span-full' : '') +
          '" data-file-id="' +
          f.id +
          '" data-file-label="' +
          escapeHtml(f.label) +
          '">' +
          '  <span class="classified-label">' + escapeHtml(f.label) + '</span>' +
          '</button>'
        );
      })
      .join('');

    var achHtml = achievementOptions
      .map(function (opt, idx) {
        return (
          '<button type="button" class="btn option-btn multi-option-btn s4-ach-btn" data-ach="' +
          escapeHtml(opt) +
          '" id="s4-ach-' + idx + '">' +
          '  <span class="multi-box">' + ICONS.check + '</span>' +
          '  <span>' + escapeHtml(opt) + '</span>' +
          '</button>'
        );
      })
      .join('');

    var brainHtml = brainCellOptions
      .map(function (opt, idx) {
        return (
          '<button type="button" class="btn option-btn s4-brain-btn" data-brain="' +
          escapeHtml(opt) +
          '" id="s4-brain-' + idx + '">' +
          escapeHtml(opt) +
          '</button>'
        );
      })
      .join('');

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">Definitely Not A Bot Check</div>' +
      '  <h2 class="stage-title">Security Verification</h2>' +
      '  <p class="stage-desc" style="margin-bottom:12px;"><strong>1.</strong> select all...</p>' +
      '  <div class="classified-grid" id="s4-grid">' +
      tilesHtml +
      '  </div>' +
      '  <div style="margin-bottom:20px;">' +
      '    <p class="stage-desc" style="margin-bottom:10px;"><strong>2.</strong> Prove that you are a dog.</p>' +
      '    <button type="button" id="s4-dog-btn" class="btn btn-secondary btn-full">I bite others</button>' +
      '    <div id="s4-dog-reveal"></div>' +
      '  </div>' +
      '  <div style="margin-bottom:20px;">' +
      '    <p class="stage-desc" style="margin-bottom:10px;"><strong>3.</strong> What is your greatest achievement this year?</p>' +
      '    <div class="options-stack">' +
      achHtml +
      '    </div>' +
      '  </div>' +
      '  <div style="margin-bottom:20px;">' +
      '    <p class="stage-desc" style="margin-bottom:10px;"><strong>4.</strong> How many brain cells do you currently have?</p>' +
      '    <div class="options-stack">' +
      brainHtml +
      '    </div>' +
      '  </div>' +
      '  <div id="s4-feedback"></div>' +
      '  <div id="s4-actions">' +
      '    <button type="button" id="s4-submit-btn" class="btn btn-primary btn-full">Submit Verification</button>' +
      '  </div>' +
      '</section>';

    var submitBtn = document.getElementById('s4-submit-btn');
    var feedback = document.getElementById('s4-feedback');
    var actions = document.getElementById('s4-actions');

    // Q1 Name Cards (multi-select)
    stageRoot.querySelectorAll('.classified-card').forEach(function (card) {
      card.addEventListener('click', function () {
        sound.playClick();
        feedback.innerHTML = '';
        var id = card.getAttribute('data-file-id');
        var label = card.getAttribute('data-file-label');
        if (selectedTiles[id]) {
          delete selectedTiles[id];
          card.classList.remove('selected');
        } else {
          selectedTiles[id] = label;
          card.classList.add('selected');
        }
      });
    });

    // Q2 Dog Proof Photo Reveal
    var dogBtn = document.getElementById('s4-dog-btn');
    var dogReveal = document.getElementById('s4-dog-reveal');
    dogBtn.addEventListener('click', function () {
      feedback.innerHTML = '';
      if (dogProofRevealed) return;
      dogProofRevealed = true;
      sound.playGiftOpen();
      dogBtn.className = 'btn option-btn selected';
      var dogPhoto = cfg.dogProofPhoto;
      dogReveal.innerHTML =
        '<div class="dog-reveal-box">' +
        '  <div class="dog-photo-frame" id="s4-dog-frame" style="aspect-ratio:' +
        dogPhoto.width +
        ' / ' +
        dogPhoto.height +
        ';" title="Click to enlarge">' +
        '    <img src="' +
        escapeHtml(dogPhoto.url) +
        '" alt="' +
        escapeHtml(dogPhoto.alt) +
        '" />' +
        '  </div>' +
        '  <p style="margin:8px 0 0;font-size:12px;color:#fde68a;">Tap photo to enlarge</p>' +
        '</div>';
      document.getElementById('s4-dog-frame').addEventListener('click', function () {
        openLightbox(dogPhoto.url, dogPhoto.alt, 'I bite others');
      });
    });

    // Q3 Multi-select achievements
    stageRoot.querySelectorAll('.s4-ach-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sound.playClick();
        feedback.innerHTML = '';
        var val = btn.getAttribute('data-ach');
        if (selectedAchievements[val]) {
          delete selectedAchievements[val];
          btn.classList.remove('selected');
        } else {
          selectedAchievements[val] = true;
          btn.classList.add('selected');
        }
      });
    });

    // Q4 Single-select brain cells (can switch selection multiple times)
    var brainBtns = stageRoot.querySelectorAll('.s4-brain-btn');
    brainBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        sound.playClick();
        feedback.innerHTML = '';
        brainBtns.forEach(function (b) { b.classList.remove('selected'); });
        btn.classList.add('selected');
        selectedBrain = btn.getAttribute('data-brain');
      });
    });

    submitBtn.addEventListener('click', function () {
      var tileLabels = Object.keys(selectedTiles).map(function (k) { return selectedTiles[k]; });
      var achList = Object.keys(selectedAchievements);

      if (tileLabels.length === 0 || !dogProofRevealed || achList.length === 0 || !selectedBrain) {
        sound.playWrong();
        var card = stageRoot.querySelector('.stage-card');
        card.classList.remove('shake');
        void card.offsetWidth;
        card.classList.add('shake');
        feedback.innerHTML =
          '<div class="callout callout-rose">Complete all 4 verification items first (select at least one name, click &ldquo;I bite others&rdquo;, pick achievement(s), and choose a brain cell option).</div>';
        return;
      }

      testStats.botVerification = {
        intelligentSelections: tileLabels,
        achievements: achList,
        brainCells: selectedBrain,
      };
      sound.playSuccess();
      feedback.innerHTML =
        '<div class="callout callout-emerald">' +
        '  <strong>&ldquo;Verification successful. Intelligence verification pending.&rdquo;</strong>' +
        '</div>';

      actions.innerHTML =
        '<button type="button" id="s4-next-btn" class="btn btn-primary btn-full">' +
        '  <span>Continue</span>' +
        ARROW_RIGHT_ICON +
        '</button>';

      document.getElementById('s4-next-btn').addEventListener('click', function () {
        sound.playClick();
        goToStage('hold-btn');
      });
    });
  }

  /* ========================================================================
     STAGE 5: The Never-Ending Loading Screen
     ======================================================================== */
  function renderStage5() {
    var messages = [
      'Searching for your achievements...',
      'Calculating your real age...',
      'Downloading birthday blessings...',
      'Finding your remaining brain cells...',
      'Contacting NASA for assistance...',
      'Generating a personality update...',
      'Checking whether you deserve a birthday gift...',
    ];

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.clock + ' High-Speed Quantum Server</div>' +
      '  <h2 class="stage-title">Processing Your Surprise...</h2>' +
      '  <p class="stage-desc">Please do not close this tab, blink, or question your life choices.</p>' +
      '  <div class="loader-box">' +
      '    <div class="loader-header">' +
      '      <span id="s5-status">Initializing...</span>' +
      '      <span id="s5-pct" style="color:#fbbf24;font-weight:700;">0%</span>' +
      '    </div>' +
      '    <div class="loader-track">' +
      '      <div class="loader-fill" id="s5-fill"></div>' +
      '    </div>' +
      '    <div class="loader-msg" id="s5-msg">' + escapeHtml(messages[0]) + '</div>' +
      '  </div>' +
      '  <div id="s5-done"></div>' +
      '</section>';

    var fill = document.getElementById('s5-fill');
    var pctEl = document.getElementById('s5-pct');
    var statusEl = document.getElementById('s5-status');
    var msgEl = document.getElementById('s5-msg');
    var doneEl = document.getElementById('s5-done');

    function setLoader(pct, statusText, msgIndex) {
      fill.style.width = pct + '%';
      pctEl.textContent = pct + '%';
      if (statusText) statusEl.textContent = statusText;
      if (typeof msgIndex === 'number' && messages[msgIndex]) {
        msgEl.textContent = messages[msgIndex];
      }
    }

    var timeline = [
      { delay: 450, fn: function () { setLoader(18, 'Scanning...', 0); } },
      { delay: 1350, fn: function () { setLoader(39, 'Computing...', 1); } },
      { delay: 2250, fn: function () { setLoader(61, 'Downloading...', 2); } },
      { delay: 3150, fn: function () { setLoader(79, 'Searching...', 3); } },
      { delay: 4050, fn: function () { setLoader(92, 'Dialing Houston...', 4); } },
      { delay: 4900, fn: function () { setLoader(99, 'Almost done!', 5); } },
      {
        delay: 6400,
        fn: function () {
          sound.playDramaticReset();
          setLoader(37, 'Oops. Dropped a packet.', 6);
          setProgress(37, '37%', 'Wait... why did it go backwards?!');
        },
      },
      { delay: 7500, fn: function () { setLoader(74, 'Recovering dignity...', 6); } },
      {
        delay: 8500,
        fn: function () {
          sound.playSuccess();
          setLoader(100, 'Complete!', 6);
          doneEl.innerHTML =
            '<div class="callout callout-emerald" style="margin-top:18px;">' +
            '  <strong>&ldquo;Congratulations! You have successfully wasted your valuable time.&rdquo;</strong>' +
            '</div>' +
            '<button type="button" id="s5-next-btn" class="btn btn-primary btn-full">' +
            '  <span>Continue</span>' +
            ARROW_RIGHT_ICON +
            '</button>';
          document.getElementById('s5-next-btn').addEventListener('click', function () {
            sound.playClick();
            goToStage('endless-scroll');
          });
        },
      },
    ];

    timeline.forEach(function (step) {
      addTimeout(step.fn, step.delay);
    });
  }

  /* ========================================================================
     STAGE 6: Legally Binding Birthday Contract (3 Mandatory Checkboxes)
     ======================================================================== */
  function renderStage6() {
    var terms = [
      'I accept that I am getting older.',
      'I promise to give a birthday treat.',
      'I accept that the creator of this website is awesome.',
    ];

    var termsHtml = terms
      .map(function (text, idx) {
        return (
          '<label class="term-item">' +
          '  <input type="checkbox" class="s6-check" data-idx="' + idx + '" />' +
          '  <span class="term-text">' + escapeHtml(text) + '</span>' +
          '</label>'
        );
      })
      .join('');

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.scale + ' Legally Binding Birthday Contract</div>' +
      '  <h2 class="stage-title">Terms &amp; Conditions</h2>' +
      '  <p class="stage-desc">Please read and agree to all clauses below. Imaginary lawyers are watching.</p>' +
      '  <div class="terms-list">' + termsHtml + '</div>' +
      '  <div id="s6-feedback"></div>' +
      '  <div class="terms-actions-arena" id="s6-arena">' +
      '    <button type="button" id="s6-agree-btn" class="btn btn-primary" disabled>' +
      '      <span>Continue</span>' +
      ARROW_RIGHT_ICON +
      '    </button>' +
      '    <button type="button" id="s6-reject-btn" class="btn btn-danger" style="position:relative;">Reject</button>' +
      '  </div>' +
      '</section>';

    var agreeBtn = document.getElementById('s6-agree-btn');
    var rejectBtn = document.getElementById('s6-reject-btn');
    var arena = document.getElementById('s6-arena');
    var feedback = document.getElementById('s6-feedback');
    var checks = stageRoot.querySelectorAll('.s6-check');
    var rejectAttempts = 0;
    var lastRejectDodge = 0;

    var rejectQuips = [
      'Nice try. Rejection is not supported in this economy.',
      'The Reject button has trust issues and ran away.',
      'Just check the boxes. You know you owe a birthday treat.',
    ];

    function updateAgreeState() {
      var allChecked = true;
      checks.forEach(function (c) {
        if (!c.checked) allChecked = false;
      });
      agreeBtn.disabled = !allChecked;
    }

    checks.forEach(function (c) {
      c.addEventListener('change', function () {
        sound.playClick();
        feedback.innerHTML = '';
        updateAgreeState();
      });
    });

    function dodgeReject(e) {
      var now = Date.now();
      if (now - lastRejectDodge < 130) return;
      lastRejectDodge = now;
      if (e && e.cancelable) e.preventDefault();

      if (rejectBtn.style.position !== 'absolute') {
        var arenaRect = arena.getBoundingClientRect();
        var btnRect = rejectBtn.getBoundingClientRect();
        rejectBtn.style.left = Math.round(btnRect.left - arenaRect.left) + 'px';
        rejectBtn.style.top = Math.round(btnRect.top - arenaRect.top) + 'px';
        rejectBtn.style.position = 'absolute';
        void rejectBtn.offsetWidth;
      }

      sound.playBoing();
      rejectAttempts++;
      moveButtonInsideArena(rejectBtn, arena);

      feedback.innerHTML =
        '<div class="callout callout-rose">' +
        escapeHtml(rejectQuips[(rejectAttempts - 1) % rejectQuips.length]) +
        '</div>';
    }

    rejectBtn.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') dodgeReject(e);
    });
    rejectBtn.addEventListener('touchstart', dodgeReject, { passive: false });
    rejectBtn.addEventListener('pointerdown', dodgeReject);
    rejectBtn.addEventListener('click', dodgeReject);

    agreeBtn.addEventListener('click', function () {
      if (agreeBtn.disabled) return;
      sound.playSuccess();
      goToStage('confirm-popups');
    });
  }

  /* ========================================================================
     STAGE 7: Premium Loot Crates (3 Mystery Boxes with Photo Reveals)
     ======================================================================== */
  function renderStage7() {
    var boxes = cfg.lootBoxes || [];
    var openedMap = {};
    var openedCount = 0;

    var cardsHtml = boxes
      .map(function (b) {
        return (
          '<button type="button" class="gift-card" data-box="' + b.id + '">' +
          '  <span class="gift-icon-box">' + ICONS.giftLarge + '</span>' +
          '  <div class="gift-title">' + escapeHtml(b.title) + '</div>' +
          '  <div class="gift-sub">Tap to open</div>' +
          '</button>'
        );
      })
      .join('');

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.gift + ' Premium Loot Crates</div>' +
      '  <h2 class="stage-title">Open All Mystery Boxes</h2>' +
      '  <p class="stage-desc">Unbox every single crate to reveal what awaits inside. Tap any revealed photo to enlarge.</p>' +
      '  <div class="loot-status" id="s7-progress">Opened: 0 / ' + boxes.length + ' boxes</div>' +
      '  <div class="gifts-grid">' + cardsHtml + '</div>' +
      '  <button type="button" id="s7-continue" class="btn btn-primary btn-full" disabled>' +
      '    <span>Continue</span>' +
      ARROW_RIGHT_ICON +
      '  </button>' +
      '</section>';

    var progressEl = document.getElementById('s7-progress');
    var continueBtn = document.getElementById('s7-continue');

    stageRoot.querySelectorAll('.gift-card').forEach(function (card) {
      card.addEventListener('click', function () {
        var id = Number(card.getAttribute('data-box'));
        if (openedMap[id]) return;
        openedMap[id] = true;

        var box = boxes.find(function (item) { return item.id === id; });
        if (!box) return;

        card.classList.add('opening');
        sound.playGiftOpen();

        addTimeout(function () {
          openedCount++;
          progressEl.textContent = 'Opened: ' + openedCount + ' / ' + boxes.length + ' boxes';

          card.classList.remove('opening');
          card.classList.add('opened');
          card.innerHTML =
            '<div class="loot-photo-wrap" style="aspect-ratio:' +
            box.width +
            ' / ' +
            box.height +
            ';">' +
            '  <img src="' +
            escapeHtml(box.url) +
            '" alt="' +
            escapeHtml(box.title) +
            '" />' +
            '  <span class="zoom-badge">' + ICONS.search + ' Enlarge</span>' +
            '</div>' +
            '<div class="gift-title" style="margin-top:10px;margin-bottom:0;">' +
            escapeHtml(box.title) +
            '</div>';

          card.querySelector('.loot-photo-wrap').addEventListener('click', function (e) {
            e.stopPropagation();
            openLightbox(box.url, box.title, box.title);
          });

          if (openedCount >= boxes.length) {
            sound.playSuccess();
            continueBtn.disabled = false;
          }
        }, 420);
      });
    });

    continueBtn.addEventListener('click', function () {
      if (continueBtn.disabled) return;
      sound.playClick();
      goToStage('stubborn-slider');
    });
  }

  /* ========================================================================
     STAGE 8: Endurance Challenge
     Round 1: 27 clicks -> "Successfully completed." -> 2s -> "Synchronisation failed." -> Round 2: 27 clicks
     ======================================================================== */
  function renderStage8() {
    var TARGET_CLICKS = 27;
    var round = 1;
    var clicks = 0;
    var lockedByTransition = false;
    var completedAll = false;

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.bolt + ' Endurance Challenge</div>' +
      '  <h2 class="stage-title">Click Verification</h2>' +
      '  <p class="stage-desc">Click the button below <strong>27 times</strong> to continue.</p>' +
      '  <div class="counter-display">' +
      '    <div class="counter-num" id="s8-count">0 / 27</div>' +
      '    <div class="counter-sub" id="s8-sub">Clicks remaining: 27</div>' +
      '  </div>' +
      '  <div class="endurance-progress-track">' +
      '    <div class="endurance-progress-fill" id="s8-bar"></div>' +
      '  </div>' +
      '  <div id="s8-status"></div>' +
      '  <div id="s8-actions">' +
      '    <button type="button" id="s8-click-btn" class="btn btn-primary btn-full">Click Me (0/27)</button>' +
      '  </div>' +
      '</section>';

    var countEl = document.getElementById('s8-count');
    var subEl = document.getElementById('s8-sub');
    var barEl = document.getElementById('s8-bar');
    var statusEl = document.getElementById('s8-status');
    var actionsEl = document.getElementById('s8-actions');
    var clickBtn = document.getElementById('s8-click-btn');

    function syncDisplay() {
      countEl.textContent = clicks + ' / ' + TARGET_CLICKS;
      subEl.textContent = 'Clicks remaining: ' + Math.max(0, TARGET_CLICKS - clicks);
      barEl.style.width = Math.round((clicks / TARGET_CLICKS) * 100) + '%';
      clickBtn.textContent = 'Click Me (' + clicks + '/' + TARGET_CLICKS + ')';
    }

    clickBtn.addEventListener('click', function () {
      if (lockedByTransition || completedAll) return;
      clicks++;

      if (round === 1 && clicks >= TARGET_CLICKS) {
        lockedByTransition = true;
        syncDisplay();
        sound.playSuccess();
        clickBtn.disabled = true;
        statusEl.innerHTML = '<div class="callout callout-emerald"><strong>Successfully completed.</strong></div>';

        addTimeout(function () {
          sound.playDramaticReset();
          statusEl.innerHTML = '<div class="callout callout-rose"><strong>Synchronisation failed.</strong></div>';
          round = 2;
          clicks = 0;
          lockedByTransition = false;
          clickBtn.disabled = false;
          syncDisplay();
        }, 2000);
        return;
      }

      if (round === 2 && clicks >= TARGET_CLICKS) {
        completedAll = true;
        sound.playSuccess();
        syncDisplay();
        statusEl.innerHTML = '';
        actionsEl.innerHTML =
          '<button type="button" id="s8-next-btn" class="btn btn-primary btn-full">' +
          '  <span>Continue</span>' +
          ARROW_RIGHT_ICON +
          '</button>';
        document.getElementById('s8-next-btn').addEventListener('click', function () {
          sound.playClick();
          goToStage(9);
        });
        return;
      }

      sound.playClick();
      syncDisplay();
    });
  }

  /* ========================================================================
     STAGE 9: Fake Birthday Reveal
     ======================================================================== */
  function renderStage9() {
    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.sparkles + ' Official Grand Finale</div>' +
      '  <div class="countdown-box" id="s9-box">' +
      '    <p class="stage-desc" style="margin-bottom:10px;">Prepare yourself. Here comes the big moment...</p>' +
      '    <div class="countdown-num" id="s9-display">5</div>' +
      '    <div id="s9-sub" style="margin-top:16px;min-height:28px;"></div>' +
      '    <div id="s9-actions" style="margin-top:20px;"></div>' +
      '  </div>' +
      '</section>';

    var display = document.getElementById('s9-display');
    var sub = document.getElementById('s9-sub');
    var actions = document.getElementById('s9-actions');

    function setDisplay(text, isLargeText) {
      display.style.fontSize = isLargeText ? 'clamp(2rem, 6vw, 3rem)' : '';
      display.style.animation = 'none';
      void display.offsetWidth;
      display.style.animation = 'popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
      display.textContent = text;
    }

    function runCountdown(onZero) {
      var n = 5;
      setDisplay(String(n), false);
      sound.playCountdownBeep(false);

      var timer = addInterval(function () {
        n--;
        if (n >= 1) {
          setDisplay(String(n), false);
          sound.playCountdownBeep(false);
        } else {
          window.clearInterval(timer);
          sound.playCountdownBeep(true);
          onZero();
        }
      }, 620);
    }

    runCountdown(function () {
      setDisplay('Happy...', true);
      addTimeout(function () {
        sound.playWrong();
        fx.burstConfetti(0.5, 0.4, 40);
        setDisplay('Happy New Year!', true);
        sub.innerHTML = '<div class="callout callout-rose"><strong>&ldquo;Oops! Wrong occasion.&rdquo;</strong></div>';
        actions.innerHTML =
          '<button type="button" id="s9-retry-1" class="btn btn-primary btn-full">Try Again (Correct Calendar This Time)</button>';

        document.getElementById('s9-retry-1').addEventListener('click', function () {
          sound.playClick();
          sub.innerHTML = '';
          actions.innerHTML = '';

          runCountdown(function () {
            sound.playWrong();
            fx.burstConfetti(0.5, 0.4, 40);
            setDisplay('Happy Independence Day!', true);
            sub.innerHTML =
              '<div class="callout"><strong>&ldquo;Okay, okay. No more jokes. Probably.&rdquo;</strong></div>';
            actions.innerHTML =
              '<button type="button" id="s9-real-btn" class="btn btn-primary btn-full">' +
              '  <span>Continue</span>' +
              ARROW_RIGHT_ICON +
              '</button>';

            document.getElementById('s9-real-btn').addEventListener('click', function () {
              sound.playClick();
              goToStage('spin');
            });
          });
        });
      }, 1050);
    });
  }

  /* ========================================================================
     PRE-FINALE LOADING ANIMATION (Cycles Through the 5 Provided Names)
     ======================================================================== */
  function renderPreFinaleLoader() {
    var names = [
      'ms.reddy',
      'paniki malina vaalu',
      'bewarse',
      'master mental piece',
    ];

    stageRoot.innerHTML =
      '<section class="stage-card glass" style="text-align:center;">' +
      '  <div class="stage-badge">' + ICONS.clock + ' Loading Final Identity...</div>' +
      '  <h2 class="stage-title">Preparing Your Final Surprise...</h2>' +
      '  <p class="stage-desc">Matching your profile across UCSR records...</p>' +
      '  <div class="loader-box" style="text-align:left;">' +
      '    <div class="loader-header">' +
      '      <span id="pre-status">Scanning profiles...</span>' +
      '      <span id="pre-pct" style="color:#fbbf24;font-weight:700;">0%</span>' +
      '    </div>' +
      '    <div class="loader-track">' +
      '      <div class="loader-fill" id="pre-fill"></div>' +
      '    </div>' +
      '    <div class="title-cycle-window" id="pre-name-window">' +
      '      <span class="title-cycle-name" id="pre-name">' + escapeHtml(names[0]) + '</span>' +
      '    </div>' +
      '  </div>' +
      '  <div id="pre-actions" style="margin-top:18px;"></div>' +
      '</section>';

    var fill = document.getElementById('pre-fill');
    var pctEl = document.getElementById('pre-pct');
    var statusEl = document.getElementById('pre-status');
    var nameWindow = document.getElementById('pre-name-window');
    var actionsEl = document.getElementById('pre-actions');

    function showNameStep(pct, statusText, nameText) {
      fill.style.width = pct + '%';
      pctEl.textContent = pct + '%';
      statusEl.textContent = statusText;
      nameWindow.innerHTML =
        '<span class="title-cycle-name">' + escapeHtml(nameText) + '</span>';
      sound.playClick();
    }

    var steps = [
      { delay: 450, pct: 22, status: 'Checking...', name: names[0] },
      { delay: 1450, pct: 48, status: 'Evaluating...', name: names[1] },
      { delay: 2450, pct: 74, status: 'Analyzing...', name: names[2] },
      { delay: 3450, pct: 95, status: 'Finalizing...', name: names[3] },
    ];

    steps.forEach(function (st) {
      addTimeout(function () {
        showNameStep(st.pct, st.status, st.name);
      }, st.delay);
    });

    addTimeout(function () {
      var assigned = names[Math.floor(Math.random() * names.length)];
      testStats.assignedTitle = assigned;
      fill.style.width = '100%';
      pctEl.textContent = '100%';
      statusEl.textContent = 'Match Found!';
      nameWindow.innerHTML =
        '<span class="title-cycle-name">' + escapeHtml(assigned) + '</span>';
      sound.playSuccess();
      actionsEl.innerHTML =
        '<button type="button" id="pre-continue-btn" class="btn btn-primary btn-full">' +
        '  <span>Continue</span>' +
        ARROW_RIGHT_ICON +
        '</button>';
      document.getElementById('pre-continue-btn').addEventListener('click', function () {
        sound.playClick();
        goToStage('server-queue');
      });
    }, 4400);
  }

  /* ========================================================================
     INTERACTION 1: Unnecessary System Update
     ======================================================================== */
  function renderSystemUpdateStage() {
    var messages = [
      'Downloading maturity...',
      'Installing common sense...',
      'Maturity installation failed.',
      'Common sense not found.',
      'Retrying installation...',
      'Device too old to support this update.',
      'Proceeding anyway...',
    ];

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.clock + ' System Maintenance</div>' +
      '  <h2 class="stage-title">Installing Birthday Update...</h2>' +
      '  <div class="loader-box">' +
      '    <div class="loader-header">' +
      '      <span id="upd-status">Initializing...</span>' +
      '      <span id="upd-pct" style="color:#fbbf24;font-weight:700;">0%</span>' +
      '    </div>' +
      '    <div class="loader-track">' +
      '      <div class="loader-fill" id="upd-fill"></div>' +
      '    </div>' +
      '    <div class="loader-msg" id="upd-msg">' + escapeHtml(messages[0]) + '</div>' +
      '  </div>' +
      '  <div id="upd-actions" style="margin-top:18px;"></div>' +
      '</section>';

    var fill = document.getElementById('upd-fill');
    var pctEl = document.getElementById('upd-pct');
    var statusEl = document.getElementById('upd-status');
    var msgEl = document.getElementById('upd-msg');
    var actionsEl = document.getElementById('upd-actions');

    function setUpd(pctWidth, pctLabel, statusText, msg) {
      fill.style.width = pctWidth + '%';
      pctEl.textContent = pctLabel;
      if (statusText) statusEl.textContent = statusText;
      if (msg) msgEl.textContent = msg;
    }

    var timeline = [
      { delay: 400, fn: function () { setUpd(16, '16%', 'Downloading...', messages[0]); } },
      { delay: 1150, fn: function () { setUpd(34, '34%', 'Installing...', messages[1]); } },
      { delay: 1900, fn: function () { sound.playWrong(); setUpd(52, '52%', 'Warning', messages[2]); } },
      { delay: 2650, fn: function () { sound.playWrong(); setUpd(68, '68%', 'Error', messages[3]); } },
      { delay: 3400, fn: function () { setUpd(81, '81%', 'Retrying...', messages[4]); } },
      { delay: 4150, fn: function () { sound.playWrong(); setUpd(93, '93%', 'Compatibility Check', messages[5]); } },
      { delay: 4900, fn: function () { setUpd(99, '99%', 'Bypassing...', messages[6]); } },
      { delay: 5600, fn: function () { setUpd(99.2, '99.2%', 'Bypassing...', messages[6]); } },
      { delay: 6200, fn: function () { setUpd(99.5, '99.5%', 'Bypassing...', messages[6]); } },
      { delay: 6800, fn: function () { setUpd(99.8, '99.8%', 'Bypassing...', messages[6]); } },
      { delay: 7400, fn: function () { setUpd(99.94, '99.94%', 'Bypassing...', messages[6]); } },
      { delay: 8000, fn: function () { setUpd(99.99, '99.99%', 'Almost...', messages[6]); } },
      {
        delay: 8600,
        fn: function () {
          sound.playSuccess();
          setUpd(100, '100%', 'Complete', messages[6]);
          actionsEl.innerHTML =
            '<button type="button" id="upd-continue-btn" class="btn btn-primary btn-full">' +
            '  <span>Continue</span>' +
            ARROW_RIGHT_ICON +
            '</button>';
          document.getElementById('upd-continue-btn').addEventListener('click', function () {
            sound.playClick();
            goToStage(3);
          });
        },
      },
    ];

    timeline.forEach(function (step) { addTimeout(step.fn, step.delay); });
  }

  /* ========================================================================
     INTERACTION 2: Button Multiplication (15 Clicks)
     ======================================================================== */
  function renderButtonMultiplicationStage() {
    var TARGET = 15;
    var clicks = 0;

    stageRoot.innerHTML =
      '<section class="stage-card glass" style="text-align:center;">' +
      '  <div class="stage-badge">' + ICONS.sparkles + ' Button Verification</div>' +
      '  <h2 class="stage-title">Click Continue to Proceed</h2>' +
      '  <div class="attempt-pill" id="bm-count">Clicks: 0</div>' +
      '  <div class="multiply-grid" id="bm-grid"></div>' +
      '</section>';

    var countEl = document.getElementById('bm-count');
    var grid = document.getElementById('bm-grid');

    function spawnContinueBtn() {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-primary';
      b.innerHTML = '<span>Continue</span>' + ARROW_RIGHT_ICON;
      b.addEventListener('click', function () {
        clicks++;
        countEl.textContent = 'Clicks: ' + clicks;
        if (clicks >= TARGET) {
          sound.playSuccess();
          goToStage(4);
          return;
        }
        sound.playBoing();
        spawnContinueBtn();
      });
      grid.appendChild(b);
    }

    spawnContinueBtn();
  }

  /* ========================================================================
     INTERACTION 3: Hold to Continue (10s, Resets at 9.8s on 1st Attempt)
     ======================================================================== */
  function renderHoldToContinueStage() {
    var TARGET_MS = 10000;
    var RESET_AT_MS = 9800;
    var attempt = 1;
    var holding = false;
    var startTime = 0;
    var tickerId = null;
    var done = false;

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.clock + ' Stamina Check</div>' +
      '  <h2 class="stage-title">Hold to Continue</h2>' +
      '  <p class="stage-desc">Press and hold the button continuously for <strong>10 seconds</strong>.</p>' +
      '  <div class="hold-panel">' +
      '    <div class="hold-timer" id="hold-timer">0.0s / 10.0s</div>' +
      '    <div class="endurance-progress-track" style="margin-bottom:0;">' +
      '      <div class="endurance-progress-fill" id="hold-fill"></div>' +
      '    </div>' +
      '  </div>' +
      '  <div id="hold-msg"></div>' +
      '  <button type="button" id="hold-btn" class="btn btn-primary btn-full hold-btn-main">Hold Me</button>' +
      '</section>';

    var timerEl = document.getElementById('hold-timer');
    var fillEl = document.getElementById('hold-fill');
    var msgEl = document.getElementById('hold-msg');
    var holdBtn = document.getElementById('hold-btn');

    function stopHolding(reasonReset) {
      holding = false;
      if (tickerId !== null) {
        window.clearInterval(tickerId);
        tickerId = null;
      }
      if (!done) {
        timerEl.textContent = '0.0s / 10.0s';
        fillEl.style.width = '0%';
        holdBtn.textContent = 'Hold Me';
        if (reasonReset) {
          sound.playWrong();
        }
      }
    }

    function startHolding(e) {
      if (done || holding) return;
      if (e && e.cancelable) e.preventDefault();
      holding = true;
      startTime = Date.now();
      holdBtn.textContent = 'Keep Holding...';

      tickerId = addInterval(function () {
        if (!holding || done) return;
        var elapsed = Date.now() - startTime;

        if (attempt === 1 && elapsed >= RESET_AT_MS) {
          attempt = 2;
          stopHolding(false);
          sound.playDramaticReset();
          msgEl.innerHTML = '<div class="callout callout-rose"><strong>Ayyayyo...malli cheyyi.</strong></div>';
          return;
        }

        if (elapsed >= TARGET_MS) {
          done = true;
          testStats.holdAttempts = attempt;
          stopHolding(false);
          timerEl.textContent = '10.0s / 10.0s';
          fillEl.style.width = '100%';
          holdBtn.disabled = true;
          holdBtn.textContent = 'Completed';
          sound.playSuccess();
          addTimeout(function () { goToStage(5); }, 450);
          return;
        }

        timerEl.textContent = (elapsed / 1000).toFixed(1) + 's / 10.0s';
        fillEl.style.width = Math.min(100, (elapsed / TARGET_MS) * 100).toFixed(1) + '%';
      }, 45);
    }

    holdBtn.addEventListener('pointerdown', startHolding);
    holdBtn.addEventListener('touchstart', startHolding, { passive: false });
    addDocListener('pointerup', function () { if (holding) stopHolding(true); });
    addDocListener('pointercancel', function () { if (holding) stopHolding(true); });
    addDocListener('touchend', function () { if (holding) stopHolding(true); });
    holdBtn.addEventListener('pointerleave', function () { if (holding) stopHolding(true); });
  }

  /* ========================================================================
     INTERACTION 4: Endless Scrolling (Extends 5 Times)
     ======================================================================== */
  function renderEndlessScrollStage() {
    var MAX_EXTENSIONS = 5;
    var extensions = 0;
    var spacerTexts = [
      'Keep scrolling...',
      'Almost there...',
      'Wait, it moved further down.',
      'Why is this page so long?',
      'Okay, really at the bottom now.',
    ];

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.bolt + ' Scroll Verification</div>' +
      '  <h2 class="stage-title">Scroll Down to Continue</h2>' +
      '  <p class="stage-desc">The Continue button is right at the bottom of this page.</p>' +
      '  <div class="scroll-spacer-list" id="es-list">' +
      '    <div class="scroll-spacer-item" style="min-height:42vh;display:grid;place-items:center;">Scroll down...</div>' +
      '    <div class="scroll-spacer-item" style="min-height:42vh;display:grid;place-items:center;">Keep going...</div>' +
      '  </div>' +
      '  <button type="button" id="es-continue-btn" class="btn btn-primary btn-full">' +
      '    <span>Continue</span>' +
      ARROW_RIGHT_ICON +
      '  </button>' +
      '</section>';

    var list = document.getElementById('es-list');
    var continueBtn = document.getElementById('es-continue-btn');
    var lastExtendTime = 0;

    function maybeExtend() {
      if (extensions >= MAX_EXTENSIONS) return;
      var now = Date.now();
      if (now - lastExtendTime < 220) return;

      var rect = continueBtn.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 60) {
        lastExtendTime = now;
        var label = spacerTexts[extensions] || 'Keep scrolling...';
        extensions++;
        sound.playBoing();

        for (var i = 0; i < 2; i++) {
          var div = document.createElement('div');
          div.className = 'scroll-spacer-item';
          div.style.minHeight = '42vh';
          div.style.display = 'grid';
          div.style.placeItems = 'center';
          div.textContent = i === 0 ? label : '...';
          list.appendChild(div);
        }
      }
    }

    addDocListener('scroll', maybeExtend, { passive: true });
    window.addEventListener('scroll', maybeExtend, { passive: true });
    stageCleanups.push(function () {
      window.removeEventListener('scroll', maybeExtend);
    });

    continueBtn.addEventListener('click', function () {
      if (extensions < MAX_EXTENSIONS) {
        maybeExtend();
        return;
      }
      sound.playSuccess();
      goToStage(6);
    });
  }

  /* ========================================================================
     INTERACTION 5: 7 Unnecessary Confirmation Popups
     ======================================================================== */
  function renderConfirmationPopupsStage() {
    var messages = [
      'Confirmed.',
      'Confirmation successful.',
      'Confirmation of confirmation successful.',
      'Final confirmation.',
      'Final final confirmation.',
      'Absolutely final confirmation.',
      'Sare ley...vellu.',
    ];
    var idx = 0;

    stageRoot.innerHTML =
      '<section class="stage-card glass" style="text-align:center;">' +
      '  <div class="stage-badge">' + ICONS.scale + ' Confirmation Protocol</div>' +
      '  <h2 class="stage-title">Processing Contract Confirmation</h2>' +
      '  <p class="stage-desc">Please acknowledge the confirmation prompt.</p>' +
      '</section>';

    var overlay = document.createElement('div');
    overlay.className = 'prank-popup-backdrop';
    overlay.innerHTML =
      '<div class="prank-popup-card">' +
      '  <p class="prank-popup-text" id="cp-text" style="color:#fef3c7;">' + escapeHtml(messages[0]) + '</p>' +
      '  <button type="button" class="btn btn-primary btn-full" id="cp-ok-btn">OK</button>' +
      '</div>';
    document.body.appendChild(overlay);
    stageCleanups.push(function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    });

    var textEl = document.getElementById('cp-text');
    var okBtn = document.getElementById('cp-ok-btn');

    okBtn.addEventListener('click', function () {
      sound.playClick();
      idx++;
      if (idx >= messages.length) {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        sound.playSuccess();
        goToStage(7);
        return;
      }
      textEl.textContent = messages[idx];
    });
  }

  /* ========================================================================
     INTERACTION 6: Stubborn Slider (Snaps Back 3 Times, Succeeds on 4th)
     ======================================================================== */
  function renderStubbornSliderStage() {
    var attempts = 0;
    var unlocked = false;
    var dragging = false;

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.target + ' Slide Verification</div>' +
      '  <h2 class="stage-title">Slide to Unlock</h2>' +
      '  <p class="stage-desc">Drag the slider all the way to the right.</p>' +
      '  <div class="slider-track" id="ss-track">' +
      '    <div class="slider-fill" id="ss-fill"></div>' +
      '    <span class="slider-label" id="ss-label">Slide to unlock</span>' +
      '    <div class="slider-thumb" id="ss-thumb" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">' +
      ARROW_RIGHT_ICON +
      '    </div>' +
      '  </div>' +
      '  <div id="ss-msg"></div>' +
      '  <div id="ss-actions"></div>' +
      '</section>';

    var track = document.getElementById('ss-track');
    var fill = document.getElementById('ss-fill');
    var thumb = document.getElementById('ss-thumb');
    var labelEl = document.getElementById('ss-label');
    var msgEl = document.getElementById('ss-msg');
    var actionsEl = document.getElementById('ss-actions');

    function setSliderPct(pct, animate) {
      if (animate) {
        thumb.classList.add('snapping');
        fill.classList.add('snapping');
      } else {
        thumb.classList.remove('snapping');
        fill.classList.remove('snapping');
      }
      var maxLeft = Math.max(5, track.clientWidth - thumb.offsetWidth - 5);
      var leftPx = 5 + (pct / 100) * (maxLeft - 5);
      thumb.style.left = Math.round(leftPx) + 'px';
      fill.style.width = pct.toFixed(1) + '%';
      thumb.setAttribute('aria-valuenow', String(Math.round(pct)));
    }

    function updateFromClientX(clientX) {
      if (!dragging || unlocked) return;
      var rect = track.getBoundingClientRect();
      var thumbW = thumb.offsetWidth || 48;
      var minX = rect.left + 5 + thumbW / 2;
      var maxX = rect.right - 5 - thumbW / 2;
      var ratio = Math.min(1, Math.max(0, (clientX - minX) / Math.max(1, maxX - minX)));
      var pct = ratio * 100;
      setSliderPct(pct, false);

      if (pct >= 94) {
        dragging = false;
        attempts++;
        if (attempts <= 3) {
          sound.playBoing();
          setSliderPct(0, true);
        } else {
          unlocked = true;
          testStats.sliderAttempts = attempts;
          setSliderPct(100, true);
          sound.playSuccess();
          labelEl.textContent = 'Unlocked';
          msgEl.innerHTML = '<div class="callout callout-emerald"><strong>Cheyyi noppi pudutunda musaldana?</strong></div>';
          actionsEl.innerHTML =
            '<button type="button" id="ss-continue-btn" class="btn btn-primary btn-full">' +
            '  <span>Continue</span>' +
            ARROW_RIGHT_ICON +
            '</button>';
          document.getElementById('ss-continue-btn').addEventListener('click', function () {
            sound.playClick();
            goToStage(8);
          });
        }
      }
    }

    thumb.addEventListener('pointerdown', function (e) {
      if (unlocked) return;
      e.preventDefault();
      dragging = true;
    });

    addDocListener('pointermove', function (e) {
      if (dragging) updateFromClientX(e.clientX);
    });
    addDocListener('pointerup', function () {
      if (dragging && !unlocked) {
        dragging = false;
        setSliderPct(0, true);
      }
    });
    addDocListener('pointercancel', function () {
      if (dragging && !unlocked) {
        dragging = false;
        setSliderPct(0, true);
      }
    });
  }

  /* ========================================================================
     BIRTHDAY SERVER QUEUE (1 -> 27 -> 108 -> 999 -> VIP Access)
     ======================================================================== */
  function renderServerQueueStage() {
    var queueSteps = [1, 27, 108, 999];
    var stepIdx = 0;
    var vipGranted = false;

    stageRoot.innerHTML =
      '<section class="stage-card glass" style="text-align:center;">' +
      '  <div class="stage-badge">' + ICONS.clock + ' Server Queue</div>' +
      '  <h2 class="stage-title">Birthday Server &mdash; Waiting Room</h2>' +
      '  <div class="counter-display">' +
      '    <div class="counter-num" id="sq-num">1</div>' +
      '    <div class="counter-sub" id="sq-sub">People ahead of you</div>' +
      '  </div>' +
      '  <div id="sq-msg"></div>' +
      '  <div id="sq-actions">' +
      '    <button type="button" id="sq-refresh-btn" class="btn btn-primary btn-full">Refresh queue</button>' +
      '  </div>' +
      '</section>';

    var numEl = document.getElementById('sq-num');
    var msgEl = document.getElementById('sq-msg');
    var actionsEl = document.getElementById('sq-actions');
    var refreshBtn = document.getElementById('sq-refresh-btn');

    refreshBtn.addEventListener('click', function () {
      if (vipGranted) return;
      if (stepIdx < queueSteps.length - 1) {
        stepIdx++;
        var nextCount = queueSteps[stepIdx];
        numEl.textContent = String(nextCount);
        sound.playWrong();

        if (nextCount === 999) {
          refreshBtn.disabled = true;
          addTimeout(function () {
            vipGranted = true;
            sound.playSuccess();
            numEl.textContent = '0';
            msgEl.innerHTML =
              '<div class="callout callout-emerald"><strong>VIP access granted. UCSR felt sorry for you.</strong></div>';
            actionsEl.innerHTML =
              '<button type="button" id="sq-continue-btn" class="btn btn-primary btn-full">' +
              '  <span>Continue</span>' +
              ARROW_RIGHT_ICON +
              '</button>';
            document.getElementById('sq-continue-btn').addEventListener('click', function () {
              sound.playClick();
              goToStage('fake-premium');
            });
          }, 1200);
        }
      }
    });
  }

  /* ========================================================================
     FAKE PREMIUM SUBSCRIPTION (UCSR PREMIUM ₹999/month)
     ======================================================================== */
  function renderFakePremiumStage() {
    var features = [
      'Unlimited birthday wishes',
      'Advanced brain cell detection',
      'Ad-free humiliation',
      'Priority birthday treatment',
    ];
    var featuresHtml = features
      .map(function (feat) {
        return (
          '<li>' +
          '  <span class="premium-check-icon">' + ICONS.check + '</span>' +
          '  <span>' + escapeHtml(feat) + '</span>' +
          '</li>'
        );
      })
      .join('');

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.sparkles + ' UCSR PREMIUM</div>' +
      '  <div class="premium-box">' +
      '    <div class="premium-price">&#8377;999<span>/month</span></div>' +
      '    <h2 class="stage-title" style="margin-bottom:6px;">Unlock your birthday wishes</h2>' +
      '    <ul class="premium-features">' + featuresHtml + '</ul>' +
      '  </div>' +
      '  <div id="fp-msg"></div>' +
      '  <button type="button" id="fp-trial-btn" class="btn btn-primary btn-full">Activate Free Trial</button>' +
      '</section>';

    var trialBtn = document.getElementById('fp-trial-btn');
    var msgEl = document.getElementById('fp-msg');
    var triggered = false;

    trialBtn.addEventListener('click', function () {
      if (triggered) return;
      triggered = true;
      trialBtn.disabled = true;
      sound.playWrong();
      msgEl.innerHTML =
        '<div class="callout callout-rose"><strong>Payment failed: Insufficient friendship balance.</strong></div>';

      addTimeout(function () {
        sound.playSuccess();
        msgEl.innerHTML =
          '<div class="callout callout-emerald"><strong>UCSR has sponsored your birthday subscription out of sympathy.</strong></div>';

        addTimeout(function () {
          goToStage('dog-captcha');
        }, 1800);
      }, 1800);
    });
  }

  /* ========================================================================
     PRE-FINALE DOG CAPTCHA (9 Dog Images — Only Target Proceeds)
     ======================================================================== */
  function renderDogCaptchaStage() {
    var captchaCfg = cfg.dogCaptcha || {};
    var items = (captchaCfg.decoyUrls || []).slice(0, 8).map(function (url) {
      return { url: url, isTarget: false };
    });
    items.push({ url: captchaCfg.targetUrl, isTarget: true });

    // Shuffle all 9 tiles
    for (var i = items.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = items[i];
      items[i] = items[j];
      items[j] = tmp;
    }

    var tilesHtml = items
      .map(function (item, idx) {
        return (
          '<button type="button" class="dog-captcha-tile" data-idx="' + idx + '" data-target="' + (item.isTarget ? '1' : '0') + '">' +
          '  <img src="' + escapeHtml(item.url) + '" alt="Dog option ' + (idx + 1) + '" />' +
          '</button>'
        );
      })
      .join('');

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.search + ' Final Security Check</div>' +
      '  <h2 class="stage-title">CAPTCHA Verification</h2>' +
      '  <p class="stage-desc" style="margin-bottom:8px;">Select the real dog to continue.</p>' +
      '  <div class="dog-captcha-grid" id="dc-grid">' +
      tilesHtml +
      '  </div>' +
      '  <div id="dc-msg"></div>' +
      '</section>';

    var msgEl = document.getElementById('dc-msg');
    var solved = false;
    var wrongMessages = [
      'Wrong dog. Look closer.',
      'Not that one. Try again.',
      'Still wrong. Check all 9 carefully.',
    ];
    var wrongCount = 0;

    stageRoot.querySelectorAll('.dog-captcha-tile').forEach(function (tile) {
      tile.addEventListener('click', function () {
        if (solved) return;
        var isTarget = tile.getAttribute('data-target') === '1';

        if (!isTarget) {
          sound.playWrong();
          wrongCount++;
          tile.classList.remove('wrong');
          void tile.offsetWidth;
          tile.classList.add('wrong');
          msgEl.innerHTML =
            '<div class="callout callout-rose">' +
            escapeHtml(wrongMessages[(wrongCount - 1) % wrongMessages.length]) +
            '</div>';
          return;
        }

        solved = true;
        sound.playSuccess();
        tile.classList.add('correct');
        msgEl.innerHTML = '<div class="callout callout-emerald"><strong>Verification passed.</strong></div>';
        addTimeout(function () {
          goToStage('control-panel');
        }, 650);
      });
    });
  }

  /* ========================================================================
     BIRTHDAY CONTROL PANEL (12 Switches — Interference Then Unlock)
     ======================================================================== */
  function renderControlPanelStage() {
    var TOTAL = 12;
    var states = [];
    for (var i = 0; i < TOTAL; i++) states.push(false);
    var toggleCount = 0;
    var interferenceDisabled = false;
    var completed = false;

    var switchesHtml = states
      .map(function (_, idx) {
        return (
          '<button type="button" class="switch-card" data-sw="' + idx + '">' +
          '  <span>Switch ' + (idx + 1) + '</span>' +
          '  <span class="switch-pill" aria-hidden="true"></span>' +
          '</button>'
        );
      })
      .join('');

    stageRoot.innerHTML =
      '<section class="stage-card glass">' +
      '  <div class="stage-badge">' + ICONS.bolt + ' System Switches</div>' +
      '  <h2 class="stage-title">Birthday Control Panel</h2>' +
      '  <p class="stage-desc" id="cp-status">0/12 switches activated</p>' +
      '  <div class="switch-grid" id="cp-grid">' +
      switchesHtml +
      '  </div>' +
      '  <div id="cp-msg"></div>' +
      '  <div id="cp-actions"></div>' +
      '</section>';

    var statusEl = document.getElementById('cp-status');
    var msgEl = document.getElementById('cp-msg');
    var actionsEl = document.getElementById('cp-actions');
    var cards = stageRoot.querySelectorAll('.switch-card');

    function syncSwitches() {
      var activeCount = 0;
      cards.forEach(function (card, idx) {
        if (states[idx]) {
          activeCount++;
          card.classList.add('on');
        } else {
          card.classList.remove('on');
        }
      });
      statusEl.textContent = activeCount + '/12 switches activated';

      if (activeCount === TOTAL && !completed) {
        completed = true;
        sound.playSuccess();
        actionsEl.innerHTML =
          '<button type="button" id="cp-continue-btn" class="btn btn-primary btn-full">' +
          '  <span>Continue</span>' +
          ARROW_RIGHT_ICON +
          '</button>';
        document.getElementById('cp-continue-btn').addEventListener('click', function () {
          sound.playClick();
          goToStage('fake-404');
        });
      }
    }

    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        if (completed) return;
        var idx = Number(card.getAttribute('data-sw'));
        toggleCount++;
        states[idx] = !states[idx];

        if (toggleCount >= 11) {
          interferenceDisabled = true;
        }

        if (!interferenceDisabled && states[idx]) {
          // Turn another currently-ON switch off
          var onOthers = [];
          for (var k = 0; k < TOTAL; k++) {
            if (k !== idx && states[k]) onOthers.push(k);
          }
          if (onOthers.length > 0) {
            var victim = onOthers[Math.floor(Math.random() * onOthers.length)];
            states[victim] = false;
            sound.playBoing();
          } else {
            sound.playClick();
          }
        } else {
          sound.playClick();
        }

        syncSwitches();
      });
    });
  }

  /* ========================================================================
     INTERACTION 9: Fake 404 Website Error Before Final Reveal
     ======================================================================== */
  function renderFake404Stage() {
    stageRoot.innerHTML =
      '<section class="stage-card glass" style="text-align:center;">' +
      '  <div class="fake-404-code">ERROR 404</div>' +
      '  <h2 class="stage-title" id="f404-title">ERROR 404: Birthday Surprise Not Found</h2>' +
      '  <p class="stage-desc" id="f404-sub">All that effort for nothing.</p>' +
      '  <div id="f404-extra"></div>' +
      '</section>';

    var titleEl = document.getElementById('f404-title');
    var subEl = document.getElementById('f404-sub');
    var extraEl = document.getElementById('f404-extra');

    sound.playWrong();

    addTimeout(function () {
      subEl.textContent = 'Recovering birthday surprise...';
      addTimeout(function () {
        sound.playDramaticReset();
        extraEl.innerHTML = '<div class="callout callout-rose"><strong>Recovery failed.</strong></div>';

        addTimeout(function () {
          sound.playSuccess();
          titleEl.textContent = 'Sare ley...inka ninnu edipinchanu.';
          subEl.textContent = '';
          extraEl.innerHTML = '';

          addTimeout(function () {
            goToStage(10);
          }, 1500);
        }, 2000);
      }, 950);
    }, 3000);
  }

  /* ========================================================================
     STAGE 10: Fade to Black -> Emotional Finale
     ======================================================================== */
  function renderStage10() {
    testStats.completedAtMs = Date.now();
    testStats.completedAt = new Date(testStats.completedAtMs);

    var lines = [
      { text: 'Still here?', highlight: false },
      { text: 'After all those annoying buttons...', highlight: false },
      { text: 'All those useless questions...', highlight: false },
      { text: 'And all that wasted time...', highlight: false },
      { text: 'You still didn’t give up.', highlight: true },
      { text: 'Maybe you deserve something special after all.', highlight: true },
    ];

    blackoutContent.innerHTML = '';
    blackoutOverlay.classList.remove('hidden');

    window.requestAnimationFrame(function () {
      blackoutOverlay.classList.add('visible');
    });

    function launchRealCelebration() {
      clearStageTimers();
      blackoutOverlay.classList.remove('visible');
      addTimeout(function () {
        blackoutOverlay.classList.add('hidden');
      }, 850);

      sound.playCelebrationFanfare();
      if (cfg.music && cfg.music.autoPlayOnFinale) {
        sound.startBirthdayMusic();
      }
      fx.startCelebration();

      renderCelebrationView();
    }

    lines.forEach(function (item, idx) {
      var p = document.createElement('p');
      p.className = 'blackout-line' + (item.highlight ? ' highlight' : '');
      p.textContent = item.text;
      blackoutContent.appendChild(p);

      addTimeout(function () {
        p.classList.add('shown');
      }, 650 + idx * 1250);
    });

    addTimeout(launchRealCelebration, 650 + lines.length * 1250 + 1350);
  }

  function renderCelebrationView() {
    var name = escapeHtml((cfg && cfg.recipientName) || 'Friend');
    var heartfelt = escapeHtml((cfg && cfg.heartfeltMessage) || '');
    var photos = cfg && Array.isArray(cfg.photos) ? cfg.photos : [];

    var photosHtml = photos
      .map(function (photo, idx) {
        var ratio = (photo.width && photo.height) ? photo.width + ' / ' + photo.height : '16 / 9';
        return (
          '<article class="polaroid" data-photo-idx="' + idx + '" title="Tap for fullscreen">' +
          '  <div class="polaroid-frame" style="aspect-ratio:' + ratio + ';">' +
          '    <img src="' +
          escapeHtml(photo.imageUrl) +
          '" alt="' +
          escapeHtml(photo.caption) +
          '" />' +
          '    <span class="zoom-badge">' + ICONS.maximize + ' Fullscreen</span>' +
          '  </div>' +
          '  <div class="polaroid-caption-only">' + escapeHtml(photo.caption || '') + '</div>' +
          '</article>'
        );
      })
      .join('');

    stageRoot.innerHTML =
      '<div class="finale-wrap">' +
      '  <section class="finale-hero">' +
      '    <div class="finale-kicker">' + ICONS.sparkles + ' Verification Passed • Celebration Mode Active ' + ICONS.sparkles + '</div>' +
      '    <h1 class="finale-title">HAPPY BIRTHDAY, ' + name.toUpperCase() + '!</h1>' +
      '    <div class="cake-box" id="cake-box" title="Tap to blow out or relight candles!">' +
      '      <svg viewBox="0 0 180 150" width="165" height="138" aria-label="Animated Birthday Cake">' +
      '        <ellipse cx="90" cy="134" rx="76" ry="11" fill="rgba(255,255,255,0.18)" />' +
      '        <rect x="30" y="90" width="120" height="40" rx="10" fill="#fb7185" />' +
      '        <path d="M30 98 Q45 108 60 98 T90 98 T120 98 T150 98 L150 90 L30 90 Z" fill="#fef3c7" />' +
      '        <rect x="48" y="54" width="84" height="38" rx="9" fill="#f59e0b" />' +
      '        <path d="M48 62 Q62 72 76 62 T104 62 T132 62 L132 54 L48 54 Z" fill="#fffbeb" />' +
      '        <rect x="64" y="30" width="8" height="24" rx="3" fill="#38bdf8" />' +
      '        <rect x="86" y="26" width="8" height="28" rx="3" fill="#a855f7" />' +
      '        <rect x="108" y="30" width="8" height="24" rx="3" fill="#34d399" />' +
      '        <path class="flame" d="M68 14 C72 20 73 26 68 29 C63 26 64 20 68 14 Z" fill="#fde047" />' +
      '        <path class="flame" d="M90 10 C94 16 95 22 90 25 C85 22 86 16 90 10 Z" fill="#fde047" />' +
      '        <path class="flame" d="M112 14 C116 20 117 26 112 29 C107 26 108 20 112 14 Z" fill="#fde047" />' +
      '      </svg>' +
      '    </div>' +
      '    <p class="finale-message">' + heartfelt + '</p>' +
      '    <div class="final-gift-panel">' +
      '      <button type="button" id="claim-gift-btn" class="btn btn-primary">Claim Your Birthday Gift.</button>' +
      '      <div id="final-gift-result"></div>' +
      '    </div>' +
      '  </section>' +
      (photos.length > 0
        ? '  <section class="gallery-section">' +
        '    <h2 class="gallery-heading">Moments Worth Celebrating</h2>' +
        '    <div class="gallery-grid">' + photosHtml + '</div>' +
        '  </section>'
        : '') +
      '  <div style="margin-bottom:28px;">' +
      '    <button type="button" id="download-results-btn" class="btn btn-secondary">' +
      DOWNLOAD_ICON +
      '      <span>Download Test Results</span>' +
      '    </button>' +
      '  </div>' +
      '</div>';

    // Hover & touch crackers anywhere on the screen on the final page
    var lastHoverCracker = 0;
    addDocListener('mousemove', function (e) {
      var now = Date.now();
      if (now - lastHoverCracker < 65) return;
      lastHoverCracker = now;
      fx.burstCrackersAt(e.clientX, e.clientY, false);
    });
    addDocListener('pointerdown', function (e) {
      fx.burstCrackersAt(e.clientX, e.clientY, true);
    });
    addDocListener('touchmove', function (e) {
      var now = Date.now();
      if (now - lastHoverCracker < 65) return;
      lastHoverCracker = now;
      var t = e.touches && e.touches[0];
      if (t) {
        fx.burstCrackersAt(t.clientX, t.clientY, false);
      }
    }, { passive: true });

    // Interactive cake candles
    var candlesLit = true;
    var cakeBox = document.getElementById('cake-box');
    cakeBox.addEventListener('click', function () {
      candlesLit = !candlesLit;
      cakeBox.querySelectorAll('.flame').forEach(function (f) {
        if (candlesLit) f.classList.remove('blown-out');
        else f.classList.add('blown-out');
      });
      if (!candlesLit) {
        sound.playSuccess();
        fx.burstConfetti(0.5, 0.4, 55);
      } else {
        sound.playClick();
      }
    });

    // Fullscreen photo lightbox clicks
    stageRoot.querySelectorAll('.polaroid').forEach(function (card) {
      card.addEventListener('click', function () {
        var idx = Number(card.getAttribute('data-photo-idx'));
        var photo = photos[idx];
        if (photo) {
          openLightbox(photo.imageUrl, photo.caption, photo.caption);
        }
      });
    });

    // Claim Birthday Gift button (no punchline text, custom Play/Pause audio bar with NO download button)
    var claimBtn = document.getElementById('claim-gift-btn');
    var giftResult = document.getElementById('final-gift-result');
    claimBtn.addEventListener('click', function () {
      sound.playGiftOpen();
      fx.burstConfetti(0.5, 0.55, 85);
      claimBtn.disabled = true;
      claimBtn.innerHTML = ICONS.gift + '<span>Gift Claimed</span>';

      var audioHtml = cfg && cfg.giftAudioUrl
        ? '<div class="gift-audio-card">' +
        '  <div class="gift-audio-controls">' +
        '    <button type="button" id="gift-audio-play-btn" class="btn btn-primary">' + ICONS.play + '<span>Play</span></button>' +
        '  </div>' +
        '  <div class="gift-audio-progress-wrap">' +
        '    <div class="gift-audio-progress-track" id="gift-audio-track">' +
        '      <div class="gift-audio-progress-fill" id="gift-audio-fill"></div>' +
        '    </div>' +
        '    <span class="gift-audio-time" id="gift-audio-time">0:00</span>' +
        '  </div>' +
        '  <audio id="gift-audio-el" preload="auto" src="' + escapeHtml(cfg.giftAudioUrl) + '"></audio>' +
        '</div>'
        : '';

      giftResult.innerHTML = audioHtml;

      var giftAudioEl = document.getElementById('gift-audio-el');
      var giftPlayBtn = document.getElementById('gift-audio-play-btn');
      var giftTrack = document.getElementById('gift-audio-track');
      var giftFill = document.getElementById('gift-audio-fill');
      var giftTime = document.getElementById('gift-audio-time');

      if (giftAudioEl && giftPlayBtn) {
        function formatSec(sec) {
          var s = Math.floor(sec || 0);
          var m = Math.floor(s / 60);
          var rem = s % 60;
          return m + ':' + (rem < 10 ? '0' + rem : rem);
        }
        function syncAudioBtn() {
          giftPlayBtn.innerHTML = giftAudioEl.paused
            ? ICONS.play + '<span>Play</span>'
            : ICONS.pause + '<span>Pause</span>';
        }
        giftPlayBtn.addEventListener('click', function () {
          if (giftAudioEl.paused) {
            sound.stopBirthdayMusic();
            giftAudioEl.play().catch(function () { });
          } else {
            giftAudioEl.pause();
          }
        });
        giftAudioEl.addEventListener('play', function () {
          sound.stopBirthdayMusic();
          syncAudioBtn();
        });
        giftAudioEl.addEventListener('pause', syncAudioBtn);
        giftAudioEl.addEventListener('timeupdate', function () {
          var dur = giftAudioEl.duration || 0;
          var pct = dur > 0 ? Math.min(100, (giftAudioEl.currentTime / dur) * 100) : 0;
          giftFill.style.width = pct.toFixed(1) + '%';
          giftTime.textContent = formatSec(giftAudioEl.currentTime);
        });
        giftAudioEl.addEventListener('ended', function () {
          giftFill.style.width = '100%';
          giftPlayBtn.innerHTML = ICONS.play + '<span>Play Again</span>';
        });
        giftTrack.addEventListener('click', function (e) {
          var dur = giftAudioEl.duration;
          if (!dur || !isFinite(dur)) return;
          var rect = giftTrack.getBoundingClientRect();
          var ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
          giftAudioEl.currentTime = ratio * dur;
        });
      }
    });

    document.getElementById('download-results-btn').addEventListener('click', function () {
      sound.playSuccess();
      if (pdfReport && typeof pdfReport.download === 'function') {
        pdfReport.download(testStats);
      }
    });
  }

  /* ========================================================================
     GLOBAL CONTROLS: Sound Mute & Music Toggle
     ======================================================================== */
  sound.subscribe(function (state) {
    muteIcon.innerHTML = state.muted ? ICONS.volumeOff : ICONS.volumeOn;
    muteLabel.textContent = state.muted ? 'Muted' : 'Sound On';
    musicIcon.innerHTML = state.musicPlaying ? ICONS.pause : ICONS.music;
    musicLabel.textContent = state.musicPlaying ? 'Pause Music' : 'Play Music';
  });

  muteBtn.addEventListener('click', function () {
    sound.toggleMute();
  });

  musicBtn.addEventListener('click', function () {
    sound.toggleBirthdayMusic();
  });

  // Boot at Stage 1 & silently preload all photos
  if (cfg && cfg.siteTitle) {
    document.title = cfg.siteTitle;
  }
  preloadAllPhotographs();
  goToStage(1);
})();
