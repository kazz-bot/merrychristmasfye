(() => {
  const screens = [...document.querySelectorAll('.screen')];
  const progressFill = document.getElementById('progressFill');
  const progressLabel = document.getElementById('progressLabel');
  const app = document.querySelector('.app-shell');
  const topBack = document.getElementById('topBack');
  const topbar = document.querySelector('.topbar');
  const mobileQuery = window.matchMedia ? window.matchMedia('(max-width: 800px)') : null;
  let current = Number(document.querySelector('.screen.is-active')?.dataset.screen || 1);
  let screenHistory = current > 1 ? Array.from({ length: current - 1 }, (_, index) => index + 1) : [];
  let noAttempts = 0;
  let toastTimer;
  let leaveTimer;

  const labels = screens.reduce((map, screen) => {
    map[screen.dataset.screen] = screen.dataset.label;
    return map;
  }, {});

  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  function syncTopbarScroll() {
    if (!topbar || !mobileQuery) return;
    if (!mobileQuery.matches) {
      topbar.style.transform = '';
      return;
    }
    const active = document.querySelector('.screen.is-active');
    if (!active) return;
    topbar.style.transform = `translateY(${-active.scrollTop}px)`;
  }

  function handleTopbarScroll(event) {
    if (!topbar || !mobileQuery || !mobileQuery.matches) return;
    const active = document.querySelector('.screen.is-active');
    if (!active || !active.contains(event.target)) return;
    let node = event.target;
    let offset = 0;
    while (node && node !== active && node !== document.body) {
      if (node.scrollTop > 0 && node.scrollHeight > node.clientHeight) offset += node.scrollTop;
      node = node.parentElement;
    }
    if (active.scrollTop > 0 && active.scrollHeight > active.clientHeight) offset += active.scrollTop;
    topbar.style.transform = `translateY(${-offset}px)`;
  }

  function updateScreen(next, back, historyMode) {
    const newScreen = document.querySelector(`[data-screen="${next}"]`);
    if (!newScreen) return;
    const oldScreen = document.querySelector(`[data-screen="${current}"]`);
    if (historyMode === 'push') {
      window.history.pushState({ screen: next, back }, '', `#screen-${next}`);
    } else if (historyMode === 'replace') {
      window.history.replaceState({ screen: next, back }, '', `#screen-${next}`);
    }
    if (oldScreen && oldScreen !== newScreen) oldScreen.classList.add('is-leaving');
    window.clearTimeout(leaveTimer);
    leaveTimer = window.setTimeout(() => {
      screens.forEach((screen) => {
        if (screen !== newScreen) screen.classList.remove('is-active', 'is-leaving');
      });
    }, 80);
    newScreen.classList.add('is-active');
    current = next;
    screenHistory = back;
    progressFill.style.width = `${current * 10}%`;
    progressLabel.textContent = labels[current] || 'A LITTLE BLUE SURPRISE';
    app.dataset.screen = current;
    topBack.hidden = current === 1;
    topBack.disabled = current === 1;
    topBack.setAttribute('aria-disabled', String(current === 1));
    if (current === 10) makeCelebration();
    syncTopbarScroll();
    window.setTimeout(() => document.getElementById('experience')?.focus({ preventScroll: true }), 90);
  }

  function goTo(target) {
    const next = Number(target);
    if (!next || next === current || next < 1 || next > 10) return;
    updateScreen(next, [...screenHistory, current], 'push');
  }

  function goBackTo(target) {
    let next = Number(target);
    if (!next || next < 1 || next > 10 || next === current) return;
    let index = screenHistory.indexOf(next);
    if (index === -1) {
      const fallback = screenHistory.length ? screenHistory[screenHistory.length - 1] : current - 1;
      if (fallback === current) return;
      next = fallback;
      index = screenHistory.lastIndexOf(next);
      if (index === -1) return;
    }
    updateScreen(next, screenHistory.slice(0, index), 'replace');
  }

  function goBack() {
    if (current <= 1) return;
    let target = current === 10 ? 9 : ([6, 7, 8, 9].includes(current) ? 5 : screenHistory[screenHistory.length - 1]);
    if (target === undefined || target === current) target = Math.max(1, current - 1);
    goBackTo(target);
  }

  window.history.replaceState({ screen: current, back: screenHistory }, '', `#screen-${current}`);
  topBack.hidden = current === 1;
  topBack.disabled = current === 1;
  topBack.setAttribute('aria-disabled', String(current === 1));
  window.addEventListener('popstate', (event) => {
    const state = event.state;
    if (!state || !state.screen) return;
    const next = Number(state.screen);
    if (!next || next < 1 || next > 10) return;
    updateScreen(next, Array.isArray(state.back) ? state.back : [], null);
  });

  syncTopbarScroll();
  document.addEventListener('scroll', handleTopbarScroll, true);
  window.addEventListener('resize', syncTopbarScroll);

  document.querySelectorAll('[data-next]').forEach((button) => button.addEventListener('click', () => goTo(button.dataset.next)));
  document.querySelectorAll('[data-back]').forEach((button) => button.addEventListener('click', () => goTo(button.dataset.back)));
  document.querySelectorAll('.back-btn').forEach((button) => button.addEventListener('click', () => goBackTo(5)));
  topBack.addEventListener('click', goBack);
  document.getElementById('restartBtn').addEventListener('click', () => {
    noAttempts = 0;
    document.getElementById('questionReaction').textContent = '';
    const polaroidImg = document.getElementById('surprisePolaroidImg');
    if (polaroidImg) { polaroidImg.src = 'snoopywithhat.png'; polaroidImg.alt = 'Snoopy carrying a Christmas gift'; }
    stillNoSize = 1;
    updateScreen(1, [], 'replace');
  });

   const surpriseDefault = document.getElementById('surpriseDefault');
  const surpriseReaction = document.getElementById('surpriseReaction');
  const ignoreBtn = document.getElementById('ignoreBtn');
  const stillNoBtn = document.getElementById('stillNoBtn');
  function showSadReaction() {
    surpriseDefault.classList.add('is-hidden');
    surpriseReaction.classList.remove('is-hidden');
    const polaroidImg = document.getElementById('surprisePolaroidImg');
    if (polaroidImg) {
      polaroidImg.src = 'snoopysad.png';
      polaroidImg.alt = 'Snoopy sad';
    }
    stillNoSize = 1;
    const reaction = document.getElementById('surpriseReaction');
    const heading = reaction.querySelector('h3');
    const buttons = reaction.querySelectorAll('.button-row .btn');
    if (heading) heading.style.fontSize = '';
    buttons.forEach((btn) => { btn.style.fontSize = ''; });
    showToast('Snoopy is making his most dramatic puppy eyes.');
  }
  ignoreBtn.addEventListener('click', showSadReaction);
  let stillNoSize = 1;
  stillNoBtn.addEventListener('click', () => {
    stillNoBtn.classList.remove('is-moving');
    void stillNoBtn.offsetWidth;
    stillNoBtn.classList.add('is-moving');
    const reaction = document.getElementById('surpriseReaction');
    const heading = reaction.querySelector('h3');
    const buttons = reaction.querySelectorAll('.button-row .btn');
    if (heading) heading.style.fontSize = `${1.1 + stillNoSize * 0.12}rem`;
    buttons.forEach((btn) => { btn.style.fontSize = `${1 + stillNoSize * 0.08}rem`; });
    stillNoSize += 1;
    showToast('One more chance? Snoopy saved the best part.');
  });

  const giftBox = document.getElementById('giftBox');
  let boxOpened = false;
  giftBox.addEventListener('click', () => {
    if (boxOpened) return;
    boxOpened = true;
    giftBox.classList.add('is-open');
    document.getElementById('sparkBurst').classList.add('is-visible');
    document.getElementById('tapHint').textContent = 'your surprises are ready ✦';
    window.setTimeout(() => goTo(5), 1150);
  });

  const modal = document.getElementById('photoModal');
  const modalImage = document.getElementById('modalImage');
  const modalCaption = document.getElementById('modalCaption');
  function openPhoto(card) {
    const path = card.dataset.full;
    const caption = card.querySelector('.photo-caption')?.textContent || 'a little memory';
    modalImage.innerHTML = '<span class="photo-placeholder">YOUR<br />PHOTO</span>';
    const image = new Image();
    image.alt = caption;
    image.src = path;
    image.onload = () => {
      modalImage.innerHTML = '';
      modalImage.appendChild(image);
    };
    modalCaption.textContent = caption;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }
  function closePhoto() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }
  document.querySelectorAll('.photo-card').forEach((card) => card.addEventListener('click', () => openPhoto(card)));
  document.getElementById('modalClose').addEventListener('click', closePhoto);
  modal.addEventListener('click', (event) => { if (event.target === modal) closePhoto(); });

  const audio = document.getElementById('audio');
  const playBtn = document.getElementById('playBtn');
  const record = document.getElementById('record');
  const audioProgress = document.getElementById('audioProgress');
  const currentTime = document.getElementById('currentTime');
  const duration = document.getElementById('duration');
  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return '0:00';
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  };
  function toggleAudio() {
    if (audio.paused) {
      audio.play().then(() => {
        playBtn.textContent = 'Ⅱ';
        record.classList.add('is-playing');
      }).catch(() => showToast('Add your own MP3 to alexandra.mp3 first.'));
    } else {
      audio.pause();
      playBtn.textContent = '▶';
      record.classList.remove('is-playing');
    }
  }
  playBtn.addEventListener('click', toggleAudio);
  audio.addEventListener('loadedmetadata', () => { duration.textContent = formatTime(audio.duration); });
  audio.addEventListener('timeupdate', () => {
    currentTime.textContent = formatTime(audio.currentTime);
    audioProgress.style.width = `${audio.duration ? (audio.currentTime / audio.duration) * 100 : 0}%`;
  });
  audio.addEventListener('ended', () => { playBtn.textContent = '▶'; record.classList.remove('is-playing'); });
  document.querySelector('.audio-progress').addEventListener('click', (event) => {
    if (!audio.duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    audio.currentTime = ((event.clientX - rect.left) / rect.width) * audio.duration;
  });
  document.getElementById('prevBtn').addEventListener('click', () => { audio.currentTime = 0; showToast('Back to the beginning of our song.'); });
  document.getElementById('nextBtn').addEventListener('click', () => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10); showToast('A little skip ahead.'); });

  const noBtn = document.getElementById('noBtn');
  const yesBtn = document.getElementById('yesBtn');
  const questionReaction = document.getElementById('questionReaction');
  noBtn.addEventListener('click', () => {
    noAttempts += 1;
    noBtn.classList.remove('is-moving');
    void noBtn.offsetWidth;
    noBtn.classList.add('is-moving');
    questionReaction.textContent = noAttempts % 2 ? 'Are you sure? Snoopy is rooting for us!' : 'He says there is still room for one tiny yes.';
    if (noAttempts >= 3) showToast('You can say no — but Kazz will keep hoping.');
  });
  yesBtn.addEventListener('click', () => {
    questionReaction.textContent = 'YAYYYY! You just made my Christmas!';
    yesBtn.innerHTML = 'Promise made!';
    noBtn.classList.add('is-hidden');
    makeCelebration();
    window.setTimeout(() => goTo(10), 1500);
  });

  function makeCelebration() {
    for (let i = 0; i < 22; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'celebration-piece';
      piece.textContent = i % 3 === 0 ? '♡' : '✦';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.animationDelay = `${Math.random() * .7}s`;
      piece.style.setProperty('--drift', `${(Math.random() - .5) * 180}px`);
      app.appendChild(piece);
      window.setTimeout(() => piece.remove(), 3300);
    }
  }

  document.getElementById('soundToggle').addEventListener('click', (event) => {
    const pressed = event.currentTarget.getAttribute('aria-pressed') === 'true';
    event.currentTarget.setAttribute('aria-pressed', String(!pressed));
    event.currentTarget.classList.toggle('is-on', !pressed);
    showToast(!pressed ? 'Sparkle mode on ✦' : 'Sparkle mode off');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closePhoto();
    if (event.key === 'ArrowRight' && current < 10) goTo(current + 1);
    if (event.key === 'ArrowLeft' && current > 1) goBackTo(current - 1);
  });
})();
