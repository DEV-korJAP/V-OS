const CODE_A = '8823';
const CODE_B = '352411';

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

function getEl(id) {
  return document.getElementById(id);
}

function getSessionApps(session) {
  const storageKey = `vos_apps_${session}`;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {
    // Ignore storage parse errors and use defaults
  }
  const initial = DEFAULT_APPS_BY_SESSION[session] || [];
  try {
    localStorage.setItem(storageKey, JSON.stringify(initial));
  } catch (_) {
    // Ignore storage write errors
  }
  return initial;
}

function saveSessionApps(session, apps) {
  try {
    localStorage.setItem(`vos_apps_${session}`, JSON.stringify(apps));
  } catch (_) {
    // Ignore storage write errors
  }
}

function showScreen(target) {
  if (!target) return;
  const views = [
    getEl('login-view'),
    getEl('os-view'),
    getEl('add-app-view'),
    getEl('notes-view'),
    getEl('music-view')
  ];

  views.forEach((view) => {
    if (view) {
      view.hidden = true;
      view.style.display = 'none';
    }
  });

  target.hidden = false;
  target.style.display = 'flex';
}

function setMessage(text) {
  const msg = getEl('message');
  if (msg) msg.textContent = text;
}

function login() {
  try {
    const input = getEl('password');
    const pin = input ? String(input.value || '').trim() : '';
    setMessage('');

    if (!pin) {
      setMessage('Please enter a passcode.');
      return;
    }

    if (pin === CODE_A) {
      activeSession = 'A';
    } else if (pin === CODE_B) {
      activeSession = 'B';
    } else {
      setMessage(`Invalid passcode (got "${pin}").`);
      return;
    }

    if (input) input.value = '';
    renderHomeApps();
    showScreen(getEl('os-view'));
  } catch (err) {
    setMessage(`Login error: ${err && err.message ? err.message : err}`);
  }
}

function lock() {
  activeSession = null;
  const input = getEl('password');
  if (input) input.value = '';
  setMessage('');
  showScreen(getEl('login-view'));
}

function openApp(app) {
  if (!app) return;

  if (app.type === 'internal') {
    if (app.target === 'notes') {
      const area = getEl('notes-area');
      if (area) {
        try {
          area.value = localStorage.getItem(`vos_notes_${activeSession}`) || '';
        } catch (_) {
          area.value = '';
        }
      }
      showScreen(getEl('notes-view'));
      return;
    }
    if (app.target === 'music') {
      updateMusicUI();
      showScreen(getEl('music-view'));
      return;
    }
  }

  const target = String(app.target || '').trim();
  const isUrl = target.startsWith('http://') || target.startsWith('https://');

  if (!isUrl && window.AndroidOS && typeof window.AndroidOS.launchApp === 'function' && target) {
    window.AndroidOS.launchApp(target);
    return;
  }

  if (app.packageName && window.AndroidOS && typeof window.AndroidOS.launchApp === 'function') {
    window.AndroidOS.launchApp(app.packageName);
    return;
  }

  if (isUrl) {
    window.open(target, '_blank', 'noopener,noreferrer');
  } else if (window.AndroidOS && typeof window.AndroidOS.launchApp === 'function' && target) {
    window.AndroidOS.launchApp(target);
  }
}

function closeSubApp() {
  showScreen(getEl('os-view'));
}

function renderHomeApps() {
  const grid = getEl('home-apps');
  if (!activeSession || !grid) return;

  const apps = getSessionApps(activeSession);
  grid.innerHTML = '';

  apps.forEach((app) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'app-tile';
    tile.innerHTML = `
      <span class="app-icon">${app.icon}</span>
      <span class="app-name">${app.name}</span>
    `;
    tile.addEventListener('click', () => openApp(app));
    grid.appendChild(tile);
  });
}

function renderIconPack() {
  const picker = getEl('icon-pack-picker');
  if (!picker) return;
  picker.innerHTML = '';

  ICON_PACK.forEach((icon) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `icon-choice ${selectedIcon === icon ? 'selected' : ''}`;
    btn.textContent = icon;
    btn.addEventListener('click', () => {
      selectedIcon = icon;
      renderIconPack();
    });
    picker.appendChild(btn);
  });
}

function renderManageAppList() {
  const list = getEl('custom-app-list');
  if (!activeSession || !list) return;

  const apps = getSessionApps(activeSession);
  list.innerHTML = '';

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

    row.querySelector('button').addEventListener('click', () => {
      const updated = getSessionApps(activeSession).filter((_, i) => i !== index);
      saveSessionApps(activeSession, updated);
      renderManageAppList();
    });

    list.appendChild(row);
  });
}

function addCustomApp() {
  if (!activeSession) return;
  const nameEl = getEl('new-app-name');
  const targetEl = getEl('new-app-target');
  const statusEl = getEl('add-app-status');

  const name = nameEl ? String(nameEl.value || '').trim() : '';
  const rawTarget = targetEl ? String(targetEl.value || '').trim() : '';

  if (!name || !rawTarget) {
    if (statusEl) statusEl.textContent = 'Enter both an app name and a package name or URL.';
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
  if (nameEl) nameEl.value = '';
  if (targetEl) targetEl.value = '';
  if (statusEl) statusEl.textContent = `Added ${name} (${selectedIcon}).`;
  renderManageAppList();
}

function openAddAppTab() {
  selectedIcon = ICON_PACK[0];
  const statusEl = getEl('add-app-status');
  if (statusEl) statusEl.textContent = '';
  renderIconPack();
  renderManageAppList();
  showScreen(getEl('add-app-view'));
}

function closeAddAppTab() {
  renderHomeApps();
  showScreen(getEl('os-view'));
}

const tracks = ['Chill Beat 01', 'Night Drive', 'Lo-Fi Study'];
let currentTrack = 0;
let isPlaying = false;

function updateMusicUI() {
  const titleEl = getEl('track-title');
  const statusEl = getEl('track-status');
  const playBtn = getEl('play-btn');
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
  const timeEl = getEl('live-time');
  const dateEl = getEl('live-date');
  if (timeEl) {
    timeEl.textContent = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  if (dateEl) {
    dateEl.textContent = now.toLocaleDateString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const input = getEl('password');
  const btn = getEl('unlock-btn');
  const notes = getEl('notes-area');

  if (input) {
    input.addEventListener('input', () => {
      input.value = String(input.value || '').replace(/[^0-9]/g, '');
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.keyCode === 13) {
        event.preventDefault();
        login();
      }
    });
  }

  if (btn) {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      login();
    });
  }

  if (notes) {
    notes.addEventListener('input', () => {
      if (activeSession) {
        try {
          localStorage.setItem(`vos_notes_${activeSession}`, notes.value);
        } catch (_) {
          // Ignore storage errors
        }
      }
    });
  }

  updateClock();
  setInterval(updateClock, 1000);
});
