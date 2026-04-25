# PortWin11

A fully responsive personal portfolio website built with vanilla HTML, CSS, and JavaScript — styled to mimic the Windows 11 desktop experience, complete with glassmorphism, draggable windows, a taskbar, start menu, and more.

---

## Preview

> Boot screen → Lock screen → Desktop → Windows, taskbar, start menu — all in the browser.

---

## Features

### Boot & Lock Screen
- Animated Windows logo with bouncing spinner dots on boot
- Lock screen with a live clock and date
- Click anywhere to sign in and fade into the desktop

### Desktop
- Windows 11-style wallpaper using layered CSS gradients
- Clickable desktop icons (double-click to open windows)
- Right-click context menu with Refresh and Theme toggle

### Windows
Five fully functional windows, each with:
- Draggable title bar (mouse and touch)
- Minimize, Maximize, and Close buttons
- Double-click title bar to maximize / restore
- Native CSS resizing
- Smooth open and close animations
- Active window focus management via z-index

| Window | Contents |
|---|---|
| About Me | Bio, avatar, education timeline |
| Projects | Cards with stack tags and links |
| Skills | Animated progress bars + tool chips |
| Contact | Social links + message form with validation |
| File Explorer | Sidebar, address bar, icon grid, status bar |

### Taskbar
- Centered layout matching Windows 11
- Start button, Search, and Task View buttons
- Pinned app buttons with a running indicator dot
- System tray: theme toggle, WiFi / Sound / Battery icons
- Live clock and date — click to show full date as a toast

### Start Menu
- Opens above the taskbar with a smooth scale animation
- Search input
- 10-item pinned apps grid
- Recommended recent files section
- User profile and power button in the footer

### Dark / Light Mode
- Toggle via the 🌙 button in the system tray or right-click context menu
- Switches the entire UI including windows, taskbar, and start menu

### Responsiveness
- On screens ≤ 640px, windows go full-screen and the desktop icons reflow to a centered bottom row
- Touch dragging supported on mobile

---

## Project Structure

```
PortWin11/
├── index.html    # Markup — desktop, windows, taskbar, start menu
├── style.css     # All styling — glassmorphism, animations, responsive
└── script.js     # All logic — window management, dragging, clock, theme
```

No build tools, no frameworks, no dependencies — just open `index.html` in a browser.

---

## Getting Started

```bash
git clone https://github.com/arikmukherjee/PortWin11.git
cd PortWin11
open index.html   # or just drag it into your browser
```

---

## Customization

### Change the profile info
Edit the content inside the window divs in `index.html`:
- `#win-about` — name, bio, education
- `#win-projects` — project cards, tags, links
- `#win-skills` — skill names and `data-pct` values (0–100)
- `#win-contact` — social links

### Change the wallpaper
In `style.css`, find the `#desktop` rule and edit the `background` gradients.

### Add a new window
1. Add a `.desktop-icon` in `index.html` with `data-window="mywindow"`
2. Add a `.win-window` with `id="win-mywindow"` and the standard title bar + content structure
3. Add a `.taskbar-app-btn` with `data-window="mywindow"`
4. The JS picks it up automatically — no changes needed in `script.js`

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `Esc` | Close start menu / context menu |
| `Meta / Win` | Toggle start menu |

---

## Browser Support

Works in all modern browsers. Glassmorphism (`backdrop-filter`) requires Chrome 76+, Safari 9+, or Firefox 103+.

---

## License

MIT — free to use, modify, and distribute.
