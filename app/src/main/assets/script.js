const CODE_A = '8823';
const CODE_B = '352411';

const passwordInput = document.getElementById('password');
const unlockBtn = document.getElementById('unlock-btn');
const messageEl = document.getElementById('message');
const loginView = document.getElementById('login-view');
const osView = document.getElementById('os-view');
const addAppView = document.getElementById('add-app-view');
const notesView = document.getElementById('notes-view');
const musicView = document.getElementById('music-view');
const homeAppsEl = document.getElementById('home-apps');
const liveTimeEl = document.getElementById('live-time');
const liveDateEl = document.getElementById('live-date');
const notesArea = document.getElementById('notes-area');

const newAppNameInput = document.getElementById('new-app-name');
const newAppTargetInput = document.getElementById('new-app-target');
const iconPackPickerEl = document.getElementById('icon-pack-picker');
const customAppListEl = document.getElementById('custom-app-list');
const addAppStatusEl = document.getElementById('add-app-status');

let activeSession = null;

const ICON_PACK = ['📱', '🚀', '⚡', '🔥', '🎮', '🌐', '📷', '🎵', '📝', '🗺️', '💬', '⚙️'];
let selectedIcon = ICON_PACK[0];

const DEFAULT_APPS_BY_SESSION = {
  A: [
    { id: 'google', name: 'Google', icon: '🌐', type: 'url', target: 'https://www.google.com', packageName: 'com.google.android.googlequicksearchbox' },
    { id: 'notes', name: 'Notes', icon: '📝', type: 'internal', target: 'notes' }
  ],
  B: [
    { id: 'insta', name: 'Instagram', icon: '📷', type: 'url', target: 'https://www.instagram.com', packageName: 'com.instagram.android' },
    { id: 'youtube', name: 'YouTube', icon: '▶️', type: 'url', target: 'https://www.youtube.com', packageName: 'com.google.android.youtube' },
    { id: 'google', name: 'Google', icon: '🌐', type: 'url', target: 'https://www.google.com', packageName: 'com.google.android.googlequicksearchbox' },
    { id: 'notes', name: 'Notes', icon: '📝', type: 'internal', target: 'notes' },
    { id: 'music', name: 'Music', icon: '🎵', type: 'internal', target: 'music' }
  ]
};

function getSessionApps(session) {
  const storageKey = `vos_apps_${session}`;
  const saved = localStorage.getItem(storageKey);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (_) {
      // Fall back to default apps if saved JSON is invalid
    }
  }
  const initial = DEFAULT_APPS_BY_SESSION[session] || [];
  localStorage.setItem(storageKey, JSON.stringify(initial));
  return initial;
}

function saveSessionApps(session, apps) {
  localStorage.setItem(`vos_apps_${session}`, JSON.stringify(apps));
}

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
  [loginView, osView, addAppView, notesView, musicView].forEach((view) => {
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
  if (app.type === 'internal') {
    if (app.target === 'notes') {
      if (notesArea) {
        notesArea.value = localStorage.getItem(`vos_notes_${activeSession}`) || '';
      }
      showScreen(notesView);
      return;
    }
    if (app.target === 'music') {
      updateMusicUI();
      showScreen(musicView);
      return;
    }
  }

  const target = (app.target || '').trim();
  const isUrl = target.startsWith('http://') || target.startsWith('https://');

  if (!isUrl && window.AndroidOS && target) {
    window.AndroidOS.launchApp(target);
    return;
  }

  if (app.packageName && window.AndroidOS) {
    window.AndroidOS.launchApp(app.packageName);
    return;
  }

  if (isUrl) {
    window.open(target, '_blank', 'noopener,noreferrer');
  } else if (window.AndroidOS && target) {
    window.AndroidOS.launchApp(target);
  }
}

function closeSubApp() {
  showScreen(osView);
}

function renderHomeApps() {
  if (!activeSession || !homeAppsEl) return;
  const apps = getSessionApps(activeSession);
  homeAppsEl.innerHTML = '';

  apps.forEach((app) => {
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

function renderIconPack() {
  if (!iconPackPickerEl) return;
  iconPackPickerEl.innerHTML = '';

  ICON_PACK.forEach((icon) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `icon-choice ${selectedIcon === icon ? 'selected' : ''}`;
    btn.textContent = icon;
    btn.onclick = () => {
      selectedIcon = icon;
      renderIconPack();
    };
    iconPackPickerEl.appendChild(btn);
  });
}

function renderManageAppList() {
  if (!activeSession || !customAppListEl) return;
  const apps = getSessionApps(activeSession);
  customAppListEl.innerHTML = '';

  apps.forEach((app, index) => {
    const row = document.createElement('div');
    row.className = 'store-item';
    row.innerHTML = `
      <div class="store-item-info">
        <span class="store-icon">${app.icon}</span>
        <div>
          <div class="store-name">${app.name}</div>
          <div class="store-cat">${app.target || 'Built-in'}</div>
        </div>
      </div>
      <button type="button" class="get-btn installed">Remove</button>
    `;

    row.querySelector('button').onclick = () => {
      const updated = getSessionApps(activeSession).filter((_, i) => i !== index);
      saveSessionApps(activeSession, updated);
      renderManageAppList();
    };

    customAppListEl.appendChild(row);
  });
}

function addCustomApp() {
  if (!activeSession) return;
  const name = newAppNameInput ? newAppNameInput.value.trim() : '';
  const rawTarget = newAppTargetInput ? newAppTargetInput.value.trim() : '';

  if (!name || !rawTarget) {
    if (addAppStatusEl) addAppStatusEl.textContent = 'Enter both an app name and a package name or URL.';
    return;
  }

  const isUrl = rawTarget.startsWith('http://') || rawTarget.startsWith('https://');
  const apps = getSessionApps(activeSession);

  apps.push({
    id: `${Date.now()}`,
    name,
    icon: selectedIcon,
    type: isUrl ? 'url' : 'package',
    target: rawTarget
  });

  saveSessionApps(activeSession, apps);
  if (newAppNameInput) newAppNameInput.value = '';
  if (newAppTargetInput) newAppTargetInput.value = '';
  if (addAppStatusEl) addAppStatusEl.textContent = `Added ${name} (${selectedIcon}).`;
  renderManageAppList();
}

function openAddAppTab() {
  selectedIcon = ICON_PACK[0];
  if (addAppStatusEl) addAppStatusEl.textContent = '';
  renderIconPack();
  renderManageAppList();
  showScreen(addAppView);
}

function closeAddAppTab() {
  renderHomeApps();
  showScreen(osView);
}
