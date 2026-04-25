/* ═══════════════════════════════════════════════════
   WINDOWS 11 PORTFOLIO — script.js
   All vanilla JS, no frameworks
═══════════════════════════════════════════════════ */

'use strict';

// ─────────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────────
const state = {
  openWindows: new Set(),       // window ids currently open
  minimizedWindows: new Set(),  // window ids minimized
  maximizedWindows: new Set(),  // window ids maximized
  zCounter: 10,                 // z-index counter for focus management
  isDark: false,
  startMenuOpen: false,
};

// ─────────────────────────────────────────────────
// DOM REFS
// ─────────────────────────────────────────────────
const bootScreen    = document.getElementById('boot-screen');
const lockScreen    = document.getElementById('lock-screen');
const desktop       = document.getElementById('desktop');
const startBtn      = document.getElementById('start-btn');
const startMenu     = document.getElementById('start-menu');
const taskbarTime   = document.getElementById('taskbar-time');
const taskbarDateEl = document.getElementById('taskbar-date-small');
const lockClock     = document.getElementById('lock-clock');
const lockDate      = document.getElementById('lock-date');
const contextMenu   = document.getElementById('context-menu');
const toast         = document.getElementById('toast');
const themeToggle   = document.getElementById('theme-toggle');
const ctxTheme      = document.getElementById('ctx-theme');
const sendContactBtn = document.getElementById('send-contact-btn');

// ─────────────────────────────────────────────────
// CLOCK
// ─────────────────────────────────────────────────
function updateClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  const fullDate = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const fullTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (taskbarTime) taskbarTime.textContent = timeStr;
  if (taskbarDateEl) taskbarDateEl.textContent = dateStr;
  if (lockClock) lockClock.textContent = fullTime;
  if (lockDate) lockDate.textContent = fullDate;
}

updateClock();
setInterval(updateClock, 1000);

// ─────────────────────────────────────────────────
// BOOT SEQUENCE
// ─────────────────────────────────────────────────
function bootSequence() {
  // Step 1: Boot screen → Lock screen
  setTimeout(() => {
    bootScreen.classList.add('fade-out');
    setTimeout(() => {
      bootScreen.style.display = 'none';
      lockScreen.classList.remove('hidden');
    }, 600);
  }, 2200);
}

// Step 2: Lock screen → Desktop
lockScreen.addEventListener('click', () => {
  lockScreen.classList.add('hidden');
  setTimeout(() => {
    desktop.classList.add('visible');
    lockScreen.style.display = 'none';
    // Animate skill bars when desktop is visible
    setTimeout(animateSkillBars, 400);
  }, 700);
});

bootSequence();

// ─────────────────────────────────────────────────
// WINDOW MANAGEMENT
// ─────────────────────────────────────────────────

/**
 * Open a window by its ID key (e.g. 'about', 'projects')
 */
function openWindow(id) {
  const win = document.getElementById(`win-${id}`);
  if (!win) return;

  // If minimized, restore it
  if (state.minimizedWindows.has(id)) {
    state.minimizedWindows.delete(id);
    win.classList.remove('minimized');
    win.classList.add('open');
    focusWindow(id);
    return;
  }

  // If already open, just focus
  if (state.openWindows.has(id)) {
    focusWindow(id);
    return;
  }

  state.openWindows.add(id);
  win.classList.add('open');
  focusWindow(id);

  // Mark taskbar button as running
  markTaskbarRunning(id, true);

  // Animate skill bars if skills window
  if (id === 'skills') {
    setTimeout(animateSkillBars, 100);
  }
}

/**
 * Close a window
 */
function closeWindow(id) {
  const win = document.getElementById(`win-${id}`);
  if (!win) return;

  win.classList.add('closing');
  setTimeout(() => {
    win.classList.remove('open', 'closing', 'maximized', 'active');
    state.openWindows.delete(id);
    state.minimizedWindows.delete(id);
    state.maximizedWindows.delete(id);
    markTaskbarRunning(id, false);
  }, 200);
}

/**
 * Minimize a window
 */
function minimizeWindow(id) {
  const win = document.getElementById(`win-${id}`);
  if (!win) return;

  win.classList.add('minimized');
  win.classList.remove('open', 'active');
  state.minimizedWindows.add(id);
}

/**
 * Toggle maximize/restore
 */
function toggleMaximize(id) {
  const win = document.getElementById(`win-${id}`);
  if (!win) return;

  if (state.maximizedWindows.has(id)) {
    win.classList.remove('maximized');
    state.maximizedWindows.delete(id);
  } else {
    win.classList.add('maximized');
    state.maximizedWindows.add(id);
  }
}

/**
 * Bring window to focus (top z-index)
 */
function focusWindow(id) {
  // Deactivate all
  document.querySelectorAll('.win-window').forEach(w => w.classList.remove('active'));
  const win = document.getElementById(`win-${id}`);
  if (!win) return;
  state.zCounter += 1;
  win.style.zIndex = state.zCounter;
  win.classList.add('active');
}

/**
 * Mark or unmark taskbar app button as "running"
 */
function markTaskbarRunning(id, running) {
  const btn = document.querySelector(`.taskbar-app-btn[data-window="${id}"]`);
  if (btn) btn.classList.toggle('running', running);
}

// ─────────────────────────────────────────────────
// DRAGGING
// ─────────────────────────────────────────────────
function initDragging(win) {
  const titlebar = win.querySelector('.win-titlebar');
  if (!titlebar) return;

  let dragging = false;
  let offsetX = 0, offsetY = 0;

  titlebar.addEventListener('mousedown', (e) => {
    // Don't drag when clicking control buttons
    if (e.target.closest('.win-controls')) return;
    // Don't drag when maximized
    const id = win.id.replace('win-', '');
    if (state.maximizedWindows.has(id)) return;

    dragging = true;
    offsetX = e.clientX - win.offsetLeft;
    offsetY = e.clientY - win.offsetTop;
    focusWindow(id);
    document.body.style.cursor = 'grabbing';
    e.preventDefault();
  });

  // Double-click titlebar to maximize
  titlebar.addEventListener('dblclick', (e) => {
    if (e.target.closest('.win-controls')) return;
    const id = win.id.replace('win-', '');
    toggleMaximize(id);
  });

  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const maxX = window.innerWidth - win.offsetWidth;
    const maxY = window.innerHeight - win.offsetHeight - 52; // taskbar height
    const newX = Math.max(0, Math.min(e.clientX - offsetX, maxX));
    const newY = Math.max(0, Math.min(e.clientY - offsetY, maxY));
    win.style.left = newX + 'px';
    win.style.top = newY + 'px';
  });

  document.addEventListener('mouseup', () => {
    dragging = false;
    document.body.style.cursor = '';
  });

  // Touch drag support for mobile
  titlebar.addEventListener('touchstart', (e) => {
    if (e.target.closest('.win-controls')) return;
    const id = win.id.replace('win-', '');
    if (state.maximizedWindows.has(id)) return;
    const touch = e.touches[0];
    dragging = true;
    offsetX = touch.clientX - win.offsetLeft;
    offsetY = touch.clientY - win.offsetTop;
    focusWindow(id);
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    const touch = e.touches[0];
    const maxX = window.innerWidth - win.offsetWidth;
    const maxY = window.innerHeight - win.offsetHeight - 52;
    const newX = Math.max(0, Math.min(touch.clientX - offsetX, maxX));
    const newY = Math.max(0, Math.min(touch.clientY - offsetY, maxY));
    win.style.left = newX + 'px';
    win.style.top = newY + 'px';
  }, { passive: true });

  document.addEventListener('touchend', () => {
    dragging = false;
  });
}

// Initialize dragging for all windows
document.querySelectorAll('.win-window').forEach(win => {
  initDragging(win);
});

// ─────────────────────────────────────────────────
// WINDOW CONTROL BUTTONS (minimize/maximize/close)
// ─────────────────────────────────────────────────
document.querySelectorAll('.win-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const action = btn.dataset.action;
    const id = btn.dataset.window;
    if (action === 'close') closeWindow(id);
    else if (action === 'minimize') minimizeWindow(id);
    else if (action === 'maximize') toggleMaximize(id);
  });
});

// Click on window body → focus
document.querySelectorAll('.win-window').forEach(win => {
  win.addEventListener('mousedown', () => {
    const id = win.id.replace('win-', '');
    focusWindow(id);
  });
});

// ─────────────────────────────────────────────────
// DESKTOP ICONS
// ─────────────────────────────────────────────────
document.querySelectorAll('.desktop-icon').forEach(icon => {
  icon.addEventListener('dblclick', () => {
    const id = icon.dataset.window;
    if (id) openWindow(id);
  });

  // Single click selects (visual only)
  icon.addEventListener('click', () => {
    document.querySelectorAll('.desktop-icon').forEach(i => i.style.background = '');
    icon.style.background = 'rgba(0,120,212,0.25)';
  });
});

// Deselect icons on desktop click
desktop.addEventListener('click', (e) => {
  if (!e.target.closest('.desktop-icon')) {
    document.querySelectorAll('.desktop-icon').forEach(i => i.style.background = '');
  }
});

// ─────────────────────────────────────────────────
// TASKBAR APP BUTTONS
// ─────────────────────────────────────────────────
document.querySelectorAll('.taskbar-app-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.window;
    if (!id) return;

    if (state.openWindows.has(id) && !state.minimizedWindows.has(id)) {
      // Toggle minimize if already open and focused
      const win = document.getElementById(`win-${id}`);
      if (win && win.classList.contains('active')) {
        minimizeWindow(id);
      } else {
        focusWindow(id);
      }
    } else {
      openWindow(id);
    }
  });
});

// ─────────────────────────────────────────────────
// START MENU
// ─────────────────────────────────────────────────
startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleStartMenu();
});

function toggleStartMenu() {
  state.startMenuOpen = !state.startMenuOpen;
  startMenu.classList.toggle('open', state.startMenuOpen);
  startBtn.style.background = state.startMenuOpen ? 'rgba(255,255,255,0.15)' : '';
}

function closeStartMenu() {
  state.startMenuOpen = false;
  startMenu.classList.remove('open');
  startBtn.style.background = '';
}

// Start menu pinned items open windows
document.querySelectorAll('.start-pin-item[data-window]').forEach(item => {
  item.addEventListener('click', () => {
    const id = item.dataset.window;
    openWindow(id);
    closeStartMenu();
  });
});

// Close start menu when clicking elsewhere
document.addEventListener('click', (e) => {
  if (!e.target.closest('#start-menu') && !e.target.closest('#start-btn')) {
    closeStartMenu();
  }
  if (!e.target.closest('#context-menu')) {
    contextMenu.classList.remove('open');
  }
});

// ─────────────────────────────────────────────────
// FILE EXPLORER — file items open windows
// ─────────────────────────────────────────────────
document.querySelectorAll('.exp-file[data-window]').forEach(item => {
  item.addEventListener('dblclick', () => {
    const id = item.dataset.window;
    openWindow(id);
  });
});

// ─────────────────────────────────────────────────
// CONTEXT MENU (right-click on desktop)
// ─────────────────────────────────────────────────
desktop.addEventListener('contextmenu', (e) => {
  if (e.target.closest('.win-window') || e.target.closest('#taskbar') || e.target.closest('#start-menu')) return;
  e.preventDefault();

  const x = Math.min(e.clientX, window.innerWidth - 200);
  const y = Math.min(e.clientY, window.innerHeight - 200);
  contextMenu.style.left = x + 'px';
  contextMenu.style.top = y + 'px';
  contextMenu.classList.add('open');
});

// Context menu theme toggle
document.querySelector('#context-menu .ctx-item:first-child').addEventListener('click', () => {
  contextMenu.classList.remove('open');
  showToast('🔄 Desktop refreshed');
});

ctxTheme.addEventListener('click', () => {
  toggleTheme();
  contextMenu.classList.remove('open');
});

// ─────────────────────────────────────────────────
// THEME TOGGLE
// ─────────────────────────────────────────────────
function toggleTheme() {
  state.isDark = !state.isDark;
  document.body.classList.toggle('dark-mode', state.isDark);
  themeToggle.textContent = state.isDark ? '☀️' : '🌙';
  ctxTheme.textContent = state.isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
  showToast(state.isDark ? '🌙 Dark mode enabled' : '☀️ Light mode enabled');
}

themeToggle.addEventListener('click', toggleTheme);

// ─────────────────────────────────────────────────
// SKILL BAR ANIMATION
// ─────────────────────────────────────────────────
function animateSkillBars() {
  document.querySelectorAll('.skill-fill').forEach(bar => {
    const pct = bar.dataset.pct || 0;
    bar.style.width = pct + '%';
  });
}

// ─────────────────────────────────────────────────
// CONTACT FORM
// ─────────────────────────────────────────────────
if (sendContactBtn) {
  sendContactBtn.addEventListener('click', () => {
    const inputs = document.querySelectorAll('#win-contact .win-input');
    let allFilled = true;
    inputs.forEach(inp => {
      if (!inp.value.trim()) allFilled = false;
    });

    if (!allFilled) {
      showToast('⚠️ Please fill in all fields');
      return;
    }

    sendContactBtn.textContent = 'Sending…';
    sendContactBtn.disabled = true;

    setTimeout(() => {
      inputs.forEach(inp => inp.value = '');
      sendContactBtn.textContent = 'Send Message ✈️';
      sendContactBtn.disabled = false;
      showToast('✅ Message sent successfully!');
    }, 1400);
  });
}

// ─────────────────────────────────────────────────
// TOAST NOTIFICATION
// ─────────────────────────────────────────────────
let toastTimer = null;

function showToast(msg, duration = 2800) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

// ─────────────────────────────────────────────────
// SEARCH BUTTON (focus start menu search)
// ─────────────────────────────────────────────────
document.getElementById('search-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  if (!state.startMenuOpen) toggleStartMenu();
  setTimeout(() => {
    const s = document.querySelector('.start-search');
    if (s) s.focus();
  }, 100);
});

// ─────────────────────────────────────────────────
// KEYBOARD SHORTCUTS
// ─────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  // ESC closes start menu or top window
  if (e.key === 'Escape') {
    if (state.startMenuOpen) {
      closeStartMenu();
      return;
    }
    contextMenu.classList.remove('open');
  }

  // Win key (Meta) toggles start menu
  if (e.key === 'Meta' || e.key === 'OS') {
    e.preventDefault();
    toggleStartMenu();
  }
});

// ─────────────────────────────────────────────────
// WINDOW RESIZE — fix positions if windows go offscreen
// ─────────────────────────────────────────────────
window.addEventListener('resize', () => {
  document.querySelectorAll('.win-window.open:not(.maximized)').forEach(win => {
    const rect = win.getBoundingClientRect();
    if (rect.right > window.innerWidth) {
      win.style.left = Math.max(0, window.innerWidth - win.offsetWidth) + 'px';
    }
    if (rect.bottom > window.innerHeight - 52) {
      win.style.top = Math.max(0, window.innerHeight - 52 - win.offsetHeight) + 'px';
    }
  });
});

// ─────────────────────────────────────────────────
// TASKBAR CLOCK — click to open/close info
// ─────────────────────────────────────────────────
document.querySelector('.taskbar-clock').addEventListener('click', () => {
  const now = new Date();
  showToast(`📅 ${now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`);
});

// ─────────────────────────────────────────────────
// INITIAL: Open About Me window on desktop load
// ─────────────────────────────────────────────────
lockScreen.addEventListener('click', () => {
  // Wait for desktop to fade in then open About Me
  setTimeout(() => {
    openWindow('about');
  }, 900);
}, { once: true });

// ─────────────────────────────────────────────────
// Stagger window default positions on load
// ─────────────────────────────────────────────────
(function setDefaultPositions() {
  const positions = {
    about:    { top: 60,  left: 110 },
    projects: { top: 80,  left: 150 },
    skills:   { top: 70,  left: 130 },
    contact:  { top: 90,  left: 140 },
    explorer: { top: 65,  left: 120 },
  };

  Object.entries(positions).forEach(([id, pos]) => {
    const win = document.getElementById(`win-${id}`);
    if (win && !win.style.top) {
      win.style.top = pos.top + 'px';
      win.style.left = pos.left + 'px';
    }
  });
})();

console.log(
  '%c Windows 11 Portfolio %c Built with vanilla JS ',
  'background:#0078d4;color:#fff;padding:4px 8px;border-radius:4px 0 0 4px;font-weight:bold',
  'background:#1a1a2e;color:#fff;padding:4px 8px;border-radius:0 4px 4px 0'
);
