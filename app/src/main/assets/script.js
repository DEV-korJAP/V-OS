const CODE_A = '8823';
const CODE_B = '352411';

const passwordInput = document.getElementById('password');
const unlockBtn = document.getElementById('unlock-btn');
const messageEl = document.getElementById('message');
const loginView = document.getElementById('login-view');
const osView = document.getElementById('os-view');
const storeView = document.getElementById('store-view');
const notesView = document.getElementById('notes-view');
const musicView = document.getElementById('music-view');
const homeAppsEl = document.getElementById('home-apps');
const storeListEl = document.getElementById('store-list');
const liveTimeEl = document.getElementById('live-time');
const liveDateEl = document.getElementById('live-date');
const notesArea = document.getElementById('notes-area');

let activeSession = null;

const PACKAGE_NAMES = {
  insta: 'com.instagram.android',
  youtube: 'com.google.android.youtube',
  google: 'com.google.android.googlequicksearchbox',
  maps: 'com.google.android.apps.maps'
};

const STORE_APPS = [
  { id: 'insta', name: 'Instagram', icon: '📸', category: 'Social', type: 'url', url: 'https://www.instagram.com' },
  { id: 'youtube', name: 'YouTube', icon: '▶️', category: 'Video', type: 'url', url: 'https://www.youtube.com' },
  { id: 'google', name: 'Google', icon: '🔍', category: 'Browser', type: 'url', url: 'https://www.google.com' },
  { id: 'maps', name: 'Maps', icon: '🗺️', category: 'Navigation', type: 'url', url: 'https://maps.google.com' },
  { id: 'music', name: 'Music', icon: '🎵', category: 'Audio', type: 'internal' },
  { id: 'notes', name: 'Notes', icon: '📝', category: 'Productivity', type: 'internal' }
];

const installedBySession = {
  A: new Set(['google', 'notes']),
  B: new Set(['insta', 'youtube', 'google', 'notes', 'music'])
};

if (passwordInput) {
  passwordInput.addEventListener('input', () => {
    passwordInput.value = passwordInput.value.replace(/[^0-9]/g, '');
  });

  passwordInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      login();
    }
  });
}

if (unlockBtn) {
  unlockBtn.addEventListener('click', () => {
    login();
  });
}

if (notesArea) {
  notesArea.addEventListener('input', () => {
    if (activeSession) {
      localStorage.setItem(`vos_notes_${activeSession}`, notesArea.value);
    }
  });
}

const tracks = ['Chill Beat 01', 'Night Drive', 'Lo-Fi Study'];
let currentTrack = 0;
let isPlaying = false;

function updateMusicUI() {
  const titleEl = document.getElementById('track-title');
  const statusEl = document.getElementById('track-status');
  const playBtn = document.getElementById('play-btn');
  if (titleEl) titleEl.textContent = tracks[currentTrack];
  if (statusEl) statusEl.textContent = isPlaying ? 'Playing...' : 'Paused';
  if (playBtn) playBtn.textContent = isPlaying ? 'Pause' : 'Play';
}

function togglePlay() {
  isPlaying = !isPlaying;
  updateMusicUI();
}

function prevTrack() {
  currentTrack = (currentTrack - 1 + tracks.length) % tracks.length;
  updateMusicUI();
}

function nextTrack() {
  currentTrack = (currentTrack + 1) % tracks.length;
  updateMusicUI();
}

function updateClock() {
  const now = new Date();
  if (liveTimeEl) {
    liveTimeEl.textContent = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  if (liveDateEl) {
    liveDateEl.textContent = now.toLocaleDateString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  }
}

setInterval(updateClock, 1000);
updateClock();

/** @param {HTMLElement | null} target */
function showScreen(target) {
  if (!target) return;
  [loginView, osView, storeView, notesView, musicView].forEach((view) => {
    if (view) {
      view.hidden = true;
      view.style.display = 'none';
    }
  });
  target.hidden = false;
  target.style.display = 'flex';
}

function login() {
  const pin = passwordInput ? passwordInput.value.trim() : '';
  if (messageEl) messageEl.textContent = '';

  if (!pin) {
    if (messageEl) messageEl.textContent = 'Please enter a passcode.';
    return;
  }

  if (pin === CODE_A) {
    activeSession = 'A';
  } else if (pin === CODE_B) {
    activeSession = 'B';
  } else {
    if (messageEl) messageEl.textContent = 'Invalid passcode.';
    return;
  }

  if (passwordInput) passwordInput.value = '';
  renderHomeApps();
  showScreen(osView);
}

function lock() {
  activeSession = null;
  if (passwordInput) passwordInput.value = '';
  if (messageEl) messageEl.textContent = '';
  showScreen(loginView);
}

function openApp(app) {
  if (app.type === 'url') {
    if (window.AndroidOS && PACKAGE_NAMES[app.id]) {
      window.AndroidOS.launchApp(PACKAGE_NAMES[app.id]);
    } else {
      window.open(app.url, '_blank', 'noopener,noreferrer');
    }
    return;
  }

  if (app.id === 'notes') {
    if (notesArea) {
      notesArea.value = localStorage.getItem(`vos_notes_${activeSession}`) || '';
    }
    showScreen(notesView);
  } else if (app.id === 'music') {
    updateMusicUI();
    showScreen(musicView);
  }
}

function closeSubApp() {
  showScreen(osView);
}

function renderHomeApps() {
  if (!activeSession || !homeAppsEl) return;
  const installed = installedBySession[activeSession];
  homeAppsEl.innerHTML = '';

  STORE_APPS.filter((app) => installed.has(app.id)).forEach((app) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'app-tile';
    tile.innerHTML = `
      <span class="app-icon">${app.icon}</span>
      <span class="app-name">${app.name}</span>
    `;
    tile.onclick = () => openApp(app);
    homeAppsEl.appendChild(tile);
  });
}

function openAppStore() {
  renderStore();
  showScreen(storeView);
}

function closeAppStore() {
  renderHomeApps();
  showScreen(osView);
}

function renderStore() {
  if (!activeSession || !storeListEl) return;
  const installed = installedBySession[activeSession];
  storeListEl.innerHTML = '';

  STORE_APPS.forEach((app) => {
    const isInstalled = installed.has(app.id);
    const row = document.createElement('div');
    row.className = 'store-item';
    row.innerHTML = `
      <div class="store-item-info">
        <span class="store-icon">${app.icon}</span>
        <div>
          <div class="store-name">${app.name}</div>
          <div class="store-cat">${app.category}</div>
        </div>
      </div>
      <button type="button" class="get-btn ${isInstalled ? 'installed' : ''}">
        ${isInstalled ? 'Remove' : 'Get'}
      </button>
    `;

    row.querySelector('button').onclick = () => {
      if (installed.has(app.id)) {
        installed.delete(app.id);
      } else {
        installed.add(app.id);
      }
      renderStore();
    };

    storeListEl.appendChild(row);
  });
}
 