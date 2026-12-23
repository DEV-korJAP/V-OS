const CODE_A = '8823';
const CODE_B = '352411';

const passwordInput = document.getElementById('password');
const messageEl = document.getElementById('message');
const loginView = document.getElementById('login-view');
const osView = document.getElementById('os-view');
const storeView = document.getElementById('store-view');
const homeAppsEl = document.getElementById('home-apps');
const storeListEl = document.getElementById('store-list');
const liveTimeEl = document.getElementById('live-time');
const liveDateEl = document.getElementById('live-date');

let activeSession = null;

// Catalog of apps available in the V-OS App Store
const STORE_APPS = [
  { id: 'insta', name: 'Instagram', icon: '📸', category: 'Social' },
  { id: 'youtube', name: 'YouTube', icon: '▶️', category: 'Video' },
  { id: 'google', name: 'Google', icon: '🔍', category: 'Browser' },
  { id: 'maps', name: 'Maps', icon: '🗺️', category: 'Navigation' },
  { id: 'music', name: 'Music', icon: '🎵', category: 'Audio' },
  { id: 'notes', name: 'Notes', icon: '📝', category: 'Productivity' }
];

// Separate installed app lists per session
const installedBySession = {
  A: new Set(['google']),
  B: new Set(['insta', 'youtube', 'google'])
};

// Restrict PIN input to digits only
passwordInput.addEventListener('input', () => {
  passwordInput.value = passwordInput.value.replace(/[^0-9]/g, '');
});

// Submit on Enter key
passwordInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    login();
  }
});

// Update local clock every second
function updateClock() {
  const now = new Date();
  liveTimeEl.textContent = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
  liveDateEl.textContent = now.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
}

setInterval(updateClock, 1000);
updateClock();

function showScreen(target) {
  loginView.hidden = true;
  osView.hidden = true;
  storeView.hidden = true;
  target.hidden = false;
}

function login() {
  const pin = passwordInput.value;
  messageEl.textContent = '';

  if (!pin) {
    messageEl.textContent = 'Please enter a passcode.';
    return;
  }

  if (pin === CODE_A) {
    activeSession = 'A';
  } else if (pin === CODE_B) {
    activeSession = 'B';
  } else {
    messageEl.textContent = 'Invalid passcode.';
    return;
  }

  passwordInput.value = '';
  renderHomeApps();
  showScreen(osView);
}

function lock() {
  activeSession = null;
  passwordInput.value = '';
  messageEl.textContent = '';
  showScreen(loginView);
}

function renderHomeApps() {
  const installed = installedBySession[activeSession];
  homeAppsEl.innerHTML = '';

  STORE_APPS.filter((app) => installed.has(app.id)).forEach((app) => {
    const tile = document.createElement('button');
    tile.className = 'app-tile';
    tile.innerHTML = `
      <span class="app-icon">${app.icon}</span>
      <span class="app-name">${app.name}</span>
    `;
    tile.onclick = () => alert(`Opening ${app.name}...`);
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
      <button class="get-btn ${isInstalled ? 'installed' : ''}">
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
