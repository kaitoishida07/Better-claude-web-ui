// Better Claude UI: unofficial theme extension for claude.ai

(function () {
  'use strict';

  // ─── STORAGE ────────────────────────────────────────────────────────────────
  const STORAGE_KEY = 'claude_ui_customizer';
  const CHAT_COLORS_KEY = 'claude_chat_colors';

  function loadSettings() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch { return {}; }
  }
  function saveSettings(s) { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }
  function loadChatColors() {
    try { return JSON.parse(localStorage.getItem(CHAT_COLORS_KEY)) || {}; }
    catch { return {}; }
  }
  function saveChatColors(c) { localStorage.setItem(CHAT_COLORS_KEY, JSON.stringify(c)); }

  let settings = loadSettings();

  // ─── ICONS (real SVG shapes, so they never depend on a font) ───────────────
  const svg = (inner, size = 18) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
  const ICONS = {
    // 4-point sparkle
    sparkle: (s) => svg('<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"/><path d="M19 3v4M17 5h4"/>', s),
    // sliders (settings)
    sliders: (s) => svg('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>', s),
    close:   (s) => svg('<path d="M6 6l12 12M18 6L6 18"/>', s),
    reset:   (s) => svg('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>', s),
    arrowUp: (s) => svg('<path d="M12 19V5M5 12l7-7 7 7"/>', s),
  };

  // ─── GOOGLE FONTS ───────────────────────────────────────────────────────────
  const FONTS = [
    { label: 'Default',         value: '' },
    { label: 'Inter',           value: 'Inter' },
    { label: 'DM Sans',         value: 'DM+Sans' },
    { label: 'Sora',            value: 'Sora' },
    { label: 'Outfit',          value: 'Outfit' },
    { label: 'Nunito',          value: 'Nunito' },
    { label: 'Raleway',         value: 'Raleway' },
    { label: 'Playfair Display',value: 'Playfair+Display' },
    { label: 'Space Mono',      value: 'Space+Mono' },
    { label: 'JetBrains Mono',  value: 'JetBrains+Mono' },
    { label: 'Lora',            value: 'Lora' },
    { label: 'Merriweather',    value: 'Merriweather' },
  ];

  let fontLinkEl = document.getElementById('claude-customizer-font');
  if (!fontLinkEl) {
    fontLinkEl = document.createElement('link');
    fontLinkEl.id = 'claude-customizer-font';
    fontLinkEl.rel = 'stylesheet';
    document.head.appendChild(fontLinkEl);
  }

  function applyFont(fontValue) {
    if (!fontValue) {
      fontLinkEl.href = '';
      document.documentElement.style.removeProperty('--cust-font');
      return;
    }
    fontLinkEl.href = `https://fonts.googleapis.com/css2?family=${fontValue}:wght@300;400;500;600;700&display=swap`;
    const familyName = fontValue.replace(/\+/g, ' ');
    document.documentElement.style.setProperty('--cust-font', `'${familyName}', system-ui, sans-serif`);
  }

  if (settings.font) applyFont(settings.font);

  // ─── MAIN STYLE ELEMENT ─────────────────────────────────────────────────────
  const styleEl = document.createElement('style');
  styleEl.id = 'claude-customizer-styles';
  document.head.appendChild(styleEl);

  // ─── INPUT BAR POSITIONS ────────────────────────────────────────────────────
  const BAR_POSITIONS = {
    default: '',
    top: `
      /* Move input bar to top */
      [class*="composer"], [class*="Composer"],
      form[class*="input"], div[class*="inputArea"] {
        position: fixed !important;
        top: 0 !important;
        bottom: auto !important;
        left: 50% !important;
        transform: translateX(-50%) !important;
        z-index: 100 !important;
        width: min(720px, 90vw) !important;
        border-radius: 0 0 16px 16px !important;
      }
    `,
    left: `
      [class*="composer"], [class*="Composer"],
      form[class*="input"], div[class*="inputArea"] {
        position: fixed !important;
        bottom: 20px !important;
        left: 20px !important;
        right: auto !important;
        transform: none !important;
        width: min(600px, 60vw) !important;
        z-index: 100 !important;
      }
    `,
    center: `
      [class*="composer"], [class*="Composer"],
      form[class*="input"], div[class*="inputArea"] {
        left: 50% !important;
        transform: translateX(-50%) !important;
        width: min(860px, 92vw) !important;
      }
    `,
  };

  // ─── ARROW ANIMATION KEYFRAMES ──────────────────────────────────────────────
  const ARROW_ANIM_CSS = `
    @keyframes arrowAppear {
      0%   { opacity: 0; transform: scale(0.4) rotate(-90deg); }
      50%  { opacity: 1; transform: scale(1.25) rotate(8deg); }
      70%  { transform: scale(0.92) rotate(-3deg); }
      100% { opacity: 1; transform: scale(1) rotate(0deg); }
    }
    @keyframes arrowGlow {
      0%, 100% { box-shadow: 0 0 0px 0px rgba(234,179,8,0); }
      50%       { box-shadow: 0 0 14px 4px rgba(234,179,8,0.55); }
    }
    @keyframes arrowPulse {
      0%   { transform: scale(1); }
      50%  { transform: scale(1.08); }
      100% { transform: scale(1); }
    }

    .claude-arrow-animated {
      animation: arrowAppear 0.45s cubic-bezier(0.34,1.56,0.64,1) forwards,
                 arrowGlow 1.2s ease-in-out 0.3s 2;
    }
  `;

  // Colour helpers so the floating button can follow the theme accent
  function hexToRgb(hex) {
    const h = (hex || '').replace('#', '');
    if (h.length !== 6) return null;
    const n = parseInt(h, 16);
    if (Number.isNaN(n)) return null;
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function readableOn(hex) {
    const c = hexToRgb(hex);
    if (!c) return '#000000';
    const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
    return lum > 0.6 ? '#000000' : '#ffffff';
  }

  function updateStyles() {
    const s = settings;
    // Floating button colours: theme accent, or luxe white when no accent is set
    const fabBg = s.accentColor || '#f5f5f5';
    const fabFg = readableOn(fabBg);
    const fabRgb = hexToRgb(fabBg) || { r: 245, g: 245, b: 245 };
    const fabGlow = (a) => `rgba(${fabRgb.r},${fabRgb.g},${fabRgb.b},${a})`;
    const edgeA = s.edgeOpacity ?? 0.3;   // header / footer bar opacity (own slider)

    styleEl.textContent = `
      ${ARROW_ANIM_CSS}

      /* Font override (our own panel, button and menu keep their own look) */
      ${s.font ? `
        body,
        body :is(input, textarea, button, p, span, div, a, li, label, h1, h2, h3, h4):not(svg):not(svg *):not([class*="icon" i]):not([class*="material" i]):not([class*="symbol" i]):not([class*="glyph" i]):not(#claude-customizer-panel *):not(#claude-customizer-fab *):not(#claude-ctx-menu *) {
          font-family: var(--cust-font) !important;
        }
      ` : ''}

      /* Video background */
      #claude-bg-video {
        position: fixed;
        top: 0; left: 0;
        width: 100vw; height: 100vh;
        object-fit: cover;
        z-index: -1;
        opacity: ${s.videoOpacity ?? 0.25};
        pointer-events: none;
        border: none;
      }
      /* YouTube iframe: scale to cover the screen like object-fit: cover */
      iframe#claude-bg-video {
        width: max(100vw, 177.78vh);
        height: max(100vh, 56.25vw);
        top: 50%; left: 50%;
        transform: translate(-50%, -50%);
      }
      ${s.videoUrl ? `
        /* let the video show through the page */
        html, body { background: transparent !important; }
      ` : ''}

      /* Glass overlay */
      ${s.glassEnabled ? `
        main, [class*="sidebar"], [class*="Sidebar"],
        nav, [class*="conversation"], [class*="chat-"] {
          background: rgba(${s.glassBg ?? '15,15,20'}, ${s.glassBgOpacity ?? 0.65}) !important;
          backdrop-filter: blur(${s.glassBlur ?? 14}px) saturate(180%) !important;
          -webkit-backdrop-filter: blur(${s.glassBlur ?? 14}px) saturate(180%) !important;
          border: none !important;
          box-shadow: none !important;
        }

        /* Search bar / input bar / composer — glass effect */
        [class*="composer"], [class*="Composer"],
        form[class*="input"], div[class*="inputArea"],
        input[type="search"], input[type="text"][placeholder*="earch" i],
        [class*="search-bar"], [class*="SearchBar"], [role="search"],
        [class*="search" i] input, [class*="Search" i] input {
          background: rgba(${s.glassBg ?? '15,15,20'}, ${(s.glassBgOpacity ?? 0.65) * 0.85}) !important;
          backdrop-filter: blur(${s.glassBlur ?? 14}px) saturate(180%) !important;
          -webkit-backdrop-filter: blur(${s.glassBlur ?? 14}px) saturate(180%) !important;
          border: none !important;
          box-shadow: none !important;
          border-radius: 16px !important;
        }

        /* Header / footer bars found by the edge scanner: same glass as the rest, no lines */
        [data-cust-glass] {
          background: rgba(${s.glassBg ?? '15,15,20'}, ${edgeA}) !important;
          background-image: none !important;
          backdrop-filter: blur(${s.glassBlur ?? 14}px) saturate(180%) !important;
          -webkit-backdrop-filter: blur(${s.glassBlur ?? 14}px) saturate(180%) !important;
          border-color: transparent !important;
          box-shadow: none !important;
        }
        [data-cust-glass]::before, [data-cust-glass]::after {
          background: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
        }
        /* Big panels found by the scanner (main chat area): same glass as the sidebar */
        [data-cust-panel] {
          background: rgba(${s.glassBg ?? '15,15,20'}, ${s.glassBgOpacity ?? 0.65}) !important;
          background-image: none !important;
          backdrop-filter: blur(${s.glassBlur ?? 14}px) saturate(180%) !important;
          -webkit-backdrop-filter: blur(${s.glassBlur ?? 14}px) saturate(180%) !important;
          border-color: transparent !important;
          box-shadow: none !important;
        }
        /* Opaque layers nested inside a glass panel: clear, so they don't add extra grey */
        [data-cust-clear][data-cust-clear] {
          background: transparent !important;
          background-image: none !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
          border-color: transparent !important;
          box-shadow: none !important;
        }
        /* Fallback for a semantic page header */
        [role="banner"], body header:not(article *):not(blockquote *) {
          background: rgba(${s.glassBg ?? '15,15,20'}, ${edgeA}) !important;
          background-image: none !important;
          backdrop-filter: blur(${s.glassBlur ?? 14}px) saturate(180%) !important;
          -webkit-backdrop-filter: blur(${s.glassBlur ?? 14}px) saturate(180%) !important;
          border-color: transparent !important;
          box-shadow: none !important;
        }
      ` : ''}

      /* Accent color */
      ${s.accentColor ? `
        a, button[class*="primary"], [class*="accent"] {
          color: ${s.accentColor} !important;
        }
      ` : ''}

      /* Input bar position */
      ${BAR_POSITIONS[s.barPosition] || ''}

      /* ── PANEL STYLES (black & white, luxe) ── */
      #claude-customizer-panel {
        position: fixed;
        top: 0; left: 0;
        width: 340px;
        max-width: calc(100vw - 24px);
        max-height: calc(100vh - 24px);
        overflow-y: auto;
        background: rgba(0,0,0,0.94);
        backdrop-filter: blur(28px) saturate(120%);
        -webkit-backdrop-filter: blur(28px) saturate(120%);
        border: 1px solid rgba(255,255,255,0.16);
        border-radius: 14px;
        padding: 26px 24px 22px;
        z-index: 999999;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #f2f2f2;
        box-shadow: 0 30px 80px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.06);
        display: none;
        scrollbar-width: thin;
        scrollbar-color: rgba(255,255,255,0.18) transparent;
      }
      #claude-customizer-panel.open { display: block; }
      #claude-customizer-panel h2 {
        display: flex; align-items: center; gap: 10px;
        margin: 0 0 22px;
        padding-bottom: 16px;
        border-bottom: 1px solid rgba(255,255,255,0.12);
        font-family: Georgia, 'Times New Roman', serif;
        font-size: 13px;
        font-weight: 400;
        letter-spacing: 0.32em;
        text-transform: uppercase;
        color: #ffffff;
      }
      #claude-customizer-panel .section {
        margin-bottom: 20px;
        padding-bottom: 20px;
        border-bottom: 1px solid rgba(255,255,255,0.08);
      }
      #claude-customizer-panel .section:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
      #claude-customizer-panel label {
        display: block;
        font-size: 9px;
        font-weight: 500;
        color: #8c8c8c;
        margin-bottom: 9px;
        letter-spacing: 0.24em;
        text-transform: uppercase;
      }
      #claude-customizer-panel input[type="url"],
      #claude-customizer-panel select {
        width: 100%;
        background: transparent;
        border: 1px solid rgba(255,255,255,0.18);
        border-radius: 8px;
        color: #f2f2f2;
        font-size: 12px;
        padding: 10px 12px;
        box-sizing: border-box;
        outline: none;
        transition: border-color 0.2s, background 0.2s;
        appearance: none;
        -webkit-appearance: none;
      }
      #claude-customizer-panel input[type="url"]::placeholder { color: #666; }
      #claude-customizer-panel select option { background: #000; color: #f2f2f2; }
      #claude-customizer-panel input[type="url"]:focus,
      #claude-customizer-panel select:focus {
        border-color: #ffffff;
        background: rgba(255,255,255,0.04);
      }
      #claude-customizer-panel input[type="range"] {
        width: 100%;
        accent-color: #ffffff;
        cursor: pointer;
      }
      #claude-customizer-panel .range-row { display: flex; align-items: center; gap: 12px; }
      #claude-customizer-panel .range-row span {
        font-size: 11px;
        color: #bdbdbd;
        min-width: 36px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      #claude-customizer-panel .btn {
        padding: 9px 16px;
        border-radius: 8px;
        border: 1px solid transparent;
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.2s;
        font-family: inherit;
      }
      #claude-customizer-panel .btn-primary { background: #ffffff; color: #000000; }
      #claude-customizer-panel .btn-primary:hover { background: #d9d9d9; }
      #claude-customizer-panel .btn-ghost {
        background: transparent;
        color: #f2f2f2;
        border-color: rgba(255,255,255,0.2);
      }
      #claude-customizer-panel .btn-ghost:hover { border-color: #ffffff; background: rgba(255,255,255,0.06); }
      #claude-customizer-panel .btn-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
      #claude-customizer-panel .toggle-row {
        display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;
      }
      #claude-customizer-panel .toggle-label { font-size: 12px; color: #e6e6e6; letter-spacing: 0.04em; }
      #claude-customizer-panel .toggle { position: relative; width: 38px; height: 20px; cursor: pointer; margin: 0; }
      #claude-customizer-panel .toggle input { display: none; }
      #claude-customizer-panel .toggle-track {
        width: 38px; height: 20px;
        background: transparent;
        border: 1px solid rgba(255,255,255,0.3);
        border-radius: 10px; box-sizing: border-box; transition: background 0.2s, border-color 0.2s;
      }
      #claude-customizer-panel .toggle input:checked + .toggle-track { background: #ffffff; border-color: #ffffff; }
      #claude-customizer-panel .toggle-thumb {
        position: absolute; top: 4px; left: 4px;
        width: 12px; height: 12px; background: #ffffff;
        border-radius: 50%; transition: left 0.2s, background 0.2s; pointer-events: none;
      }
      #claude-customizer-panel .toggle input:checked ~ .toggle-thumb { left: 22px; background: #000000; }
      #claude-customizer-panel .swatches { display: flex; gap: 9px; flex-wrap: wrap; margin-top: 4px; }
      #claude-customizer-panel .swatch {
        width: 22px; height: 22px; border-radius: 50%; cursor: pointer;
        border: 1px solid rgba(255,255,255,0.25);
        box-shadow: 0 0 0 3px #000 inset;
        transition: transform 0.15s, border-color 0.2s;
      }
      #claude-customizer-panel .swatch:hover { transform: scale(1.12); border-color: #fff; }
      #claude-customizer-panel .swatch.active { border-color: #fff; outline: 1px solid #fff; outline-offset: 2px; }

      #claude-customizer-panel .hint { font-size: 11px; color: #777; margin-top: 4px; line-height: 1.5; }
      #claude-customizer-panel .status { font-size: 11px; margin-top: 10px; min-height: 14px; color: #8c8c8c; letter-spacing: 0.02em; }
      #claude-customizer-panel .status.ok { color: #f2f2f2; }
      #claude-customizer-panel .status.err { color: #ff8f8f; }

      /* Font preview strip */
      #font-preview {
        margin-top: 10px;
        font-size: 14px;
        color: #cfcfcf;
        padding: 10px 12px;
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 8px;
        font-family: var(--cust-font, inherit);
        transition: font-family 0.3s;
      }

      /* Bar position pills */
      .bar-pills { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 4px; }
      .bar-pill {
        padding: 7px 14px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        cursor: pointer;
        border: 1px solid rgba(255,255,255,0.2);
        background: transparent;
        color: #cfcfcf;
        transition: all 0.2s;
        font-family: inherit;
      }
      .bar-pill:hover { border-color: #fff; color: #fff; }
      .bar-pill.active { background: #ffffff; border-color: #ffffff; color: #000000; }

      /* FAB (draggable, follows the theme accent) */
      #claude-customizer-fab {
        position: fixed;
        top: 0; left: 0;
        width: 48px; height: 48px;
        padding: 0;
        border-radius: 50%;
        background: ${fabBg};
        color: ${fabFg};
        border: 1px solid rgba(255,255,255,0.28);
        cursor: grab;
        z-index: 999999;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 6px 24px ${fabGlow(0.45)}, 0 0 0 1px rgba(0,0,0,0.35);
        transition: background 0.35s, color 0.35s, box-shadow 0.35s, filter 0.2s;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
      }
      #claude-customizer-fab svg { pointer-events: none; display: block; }
      #claude-customizer-fab:hover {
        filter: brightness(1.1);
        box-shadow: 0 8px 30px ${fabGlow(0.65)}, 0 0 0 1px rgba(0,0,0,0.35);
      }
      #claude-customizer-fab.dragging {
        cursor: grabbing;
        transition: none;
        box-shadow: 0 12px 38px ${fabGlow(0.8)}, 0 0 0 1px rgba(0,0,0,0.35);
      }
      #claude-customizer-panel h2 svg { flex: none; }
      #claude-customizer-panel .btn svg, #claude-ctx-menu .ctx-item svg { flex: none; }
      #claude-customizer-panel .btn.with-icon { display: inline-flex; align-items: center; justify-content: center; gap: 8px; }

      /* Context menu (black & white) */
      #claude-ctx-menu {
        position: fixed;
        background: rgba(0,0,0,0.96);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(255,255,255,0.18);
        border-radius: 12px;
        padding: 8px;
        z-index: 9999999;
        display: none;
        min-width: 190px;
        box-shadow: 0 14px 50px rgba(0,0,0,0.8);
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      }
      #claude-ctx-menu.open { display: block; }
      #claude-ctx-menu .ctx-title {
        font-size: 9px; color: #8c8c8c;
        padding: 6px 10px 10px;
        text-transform: uppercase; letter-spacing: 0.24em; font-weight: 500;
      }
      #claude-ctx-menu .ctx-colors { display: flex; gap: 8px; padding: 4px 10px 10px; flex-wrap: wrap; }
      #claude-ctx-menu .ctx-swatch {
        width: 20px; height: 20px; border-radius: 50%; cursor: pointer;
        border: 1px solid rgba(255,255,255,0.3); transition: transform 0.15s, border-color 0.15s;
      }
      #claude-ctx-menu .ctx-swatch:hover { transform: scale(1.18); border-color: #fff; }
      #claude-ctx-menu .ctx-divider { border: none; border-top: 1px solid rgba(255,255,255,0.1); margin: 4px 0; }
      #claude-ctx-menu .ctx-item {
        display: flex; align-items: center; gap: 8px;
        padding: 9px 10px; border-radius: 8px;
        font-size: 12px; color: #e6e6e6; cursor: pointer; transition: background 0.15s;
      }
      #claude-ctx-menu .ctx-item:hover { background: rgba(255,255,255,0.08); }
      #claude-ctx-menu .ctx-item.danger { color: #ff9a9a; }
    `;
  }

  updateStyles();

  // ─── VIDEO BACKGROUND ───────────────────────────────────────────────────────
  // Supports: YouTube links, direct video URLs (.mp4/.webm), and a local file you pick
  // (local files are kept in the browser's IndexedDB, so they survive refreshes).
  const LOCAL_TOKEN = 'local-file';
  let videoEl = null;
  let localObjectUrl = null;
  let videoStatus = { msg: '', kind: '' };

  function setVideoStatus(msg, kind = '') {
    videoStatus = { msg, kind };
    const el = document.getElementById('video-status');
    if (el) { el.textContent = msg; el.className = 'status ' + kind; }
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('claude_customizer_db', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('files');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function dbPut(key, value) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
  async function dbGet(key) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('files', 'readonly');
      const req = tx.objectStore('files').get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function dbDelete(key) {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  function youtubeId(url) {
    const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  let ytTimers = [];
  let ytPlaying = false;
  function clearYtTimers() { ytTimers.forEach(t => { clearTimeout(t); clearInterval(t); }); ytTimers = []; }

  function removeVideo() {
    clearYtTimers();
    ytPlaying = false;
    if (videoEl) { videoEl.remove(); videoEl = null; }
    if (localObjectUrl) { URL.revokeObjectURL(localObjectUrl); localObjectUrl = null; }
  }

  function mountVideo(src) {
    const v = document.createElement('video');
    v.id = 'claude-bg-video';
    v.muted = true;
    v.loop = true;
    v.autoplay = true;
    v.playsInline = true;
    v.addEventListener('loadeddata', () => setVideoStatus('Video playing.', 'ok'));
    v.addEventListener('error', () => setVideoStatus("Couldn't load that video. Use a direct .mp4/.webm link, or pick a file from your computer.", 'err'));
    v.src = src;
    document.body.prepend(v);
    videoEl = v;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  }

  async function applyVideoBackground(url) {
    removeVideo();
    if (!url) { setVideoStatus(''); return; }

    // Local file stored in IndexedDB
    if (url === LOCAL_TOKEN) {
      try {
        const blob = await dbGet('bg-video');
        if (!blob) { setVideoStatus('No saved file found. Pick one again.', 'err'); return; }
        localObjectUrl = URL.createObjectURL(blob);
        mountVideo(localObjectUrl);
      } catch (e) {
        setVideoStatus("Couldn't read the saved file. Pick it again.", 'err');
      }
      return;
    }

    // YouTube
    const id = youtubeId(url);
    if (id) {
      const f = document.createElement('iframe');
      f.id = 'claude-bg-video';
      const origin = encodeURIComponent(location.origin);
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&disablekb=1&fs=0&modestbranding=1&rel=0&playsinline=1&iv_load_policy=3&enablejsapi=1&origin=${origin}`;
      f.allow = 'autoplay; encrypted-media';
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      f.tabIndex = -1;
      document.body.prepend(f);
      videoEl = f;
      ytPlaying = false;
      setVideoStatus('Loading YouTube…');

      const send = (func, args = []) => {
        try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*'); } catch {}
      };
      const listen = () => {
        try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); } catch {}
      };

      // Once the player page loads: subscribe to its events, then tell it to mute and play
      f.addEventListener('load', () => {
        let n = 0;
        const t = setInterval(() => {
          listen(); send('mute'); send('playVideo');
          if (ytPlaying || ++n > 12) clearInterval(t);
        }, 600);
        ytTimers.push(t);
      });

      // If nothing is playing after a while, say why instead of leaving a grey screen
      ytTimers.push(setTimeout(() => {
        if (videoEl === f && !ytPlaying && !/Error|blocked|owner/i.test(videoStatus.msg)) {
          setVideoStatus("YouTube isn't playing. Common reasons: the video owner blocks embedding, the browser is blocking autoplay, or YouTube is showing a bot check. Try another video, or use Choose file.", 'err');
        }
      }, 10000));
      return;
    }

    // Direct video URL
    if (/^https?:\/\//i.test(url)) {
      setVideoStatus('Loading…');
      mountVideo(url);
      return;
    }

    setVideoStatus('Paste a YouTube link or a direct http(s) video link, or pick a file from your computer.', 'err');
  }

  // Replies from the YouTube player (state changes and error codes)
  const YT_ERRORS = {
    2:   'Error 2: YouTube rejected the video link. Check the link.',
    5:   'Error 5: YouTube’s player had a problem. Try again or use another video.',
    100: 'Error 100: that video was removed or is private. Try another one.',
    101: 'Blocked: the video owner doesn’t allow embedding. Pick another video or use Choose file.',
    150: 'Blocked: the video owner doesn’t allow embedding. Pick another video or use Choose file.',
    153: 'Error 153: YouTube refused the embed (it wants a referrer the browser didn’t send). Try another video, turn off Brave Shields for claude.ai, or use Choose file.',
  };

  window.addEventListener('message', (e) => {
    if (!videoEl || videoEl.tagName !== 'IFRAME' || e.source !== videoEl.contentWindow) return;
    let d = e.data;
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch { return; } }
    if (!d || typeof d !== 'object') return;

    if (d.event === 'onError') {
      const code = typeof d.info === 'object' && d.info !== null ? d.info.code ?? d.info : d.info;
      setVideoStatus(YT_ERRORS[code] || `YouTube error ${code}. Try another video or use Choose file.`, 'err');
      return;
    }
    const state = d.event === 'onStateChange' ? d.info : (d.event === 'infoDelivery' && d.info ? d.info.playerState : undefined);
    if (state === 1) {
      ytPlaying = true;
      setVideoStatus('YouTube playing.', 'ok');
    } else if (state === 0 || state === 2 || state === 5 || state === -1) {
      // ended / paused / cued / unstarted: nudge it to play again (handles loop and blocked autoplay)
      try { videoEl.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*'); } catch {}
    }
  });

  // Make sure the video is actually visible: glass needs to be on so the UI turns see-through
  function ensureGlassForVideo() {
    if (!settings.glassEnabled) {
      settings.glassEnabled = true;
      if (!settings.glassBgOpacity) settings.glassBgOpacity = 0.45;
      if (!settings.glassBlur) settings.glassBlur = 12;
    }
    if ((settings.videoOpacity ?? 0.25) < 0.4) settings.videoOpacity = 0.6;
  }

  if (settings.videoUrl) applyVideoBackground(settings.videoUrl);

  // ─── GLASS FOR HEADER / FOOTER BARS ─────────────────────────────────────────
  // Claude's top bar and bottom strip are opaque grey. Their class names aren't stable,
  // so we find them by position: wide, shallow elements touching the top or bottom edge.
  let glassifyTimer = null;

  function clearGlassMarks() {
    document.querySelectorAll('[data-cust-glass],[data-cust-panel],[data-cust-clear]').forEach(el => {
      el.removeAttribute('data-cust-glass'); el.removeAttribute('data-cust-panel'); el.removeAttribute('data-cust-clear');
    });
  }

  // Computed colours can come back as rgb(), rgba(), oklab(), oklch(), color(srgb …), etc.
  function bgAlpha(str) {
    if (!str || str === 'transparent') return 0;
    const slash = str.match(/\/\s*([\d.]+)(%?)\s*\)/);
    if (slash) {
      let a = parseFloat(slash[1]);
      if (slash[2] === '%') a /= 100;
      return a;
    }
    const m = str.match(/^rgba?\(([^)]+)\)/);
    if (m) {
      const parts = m[1].split(/[,\s/]+/).filter(Boolean);
      return parts.length > 3 ? parseFloat(parts[3]) : 1;
    }
    return 1; // any other colour function with no alpha = opaque
  }

  function describeEl(el) {
    const cls = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean)[0] || '';
    return el.tagName.toLowerCase() + (cls ? '.' + cls.slice(0, 18) : '');
  }

  let edgeInfo = '';
  function setEdgeInfo(text) {
    edgeInfo = text;
    const el = document.getElementById('edge-info');
    if (el) el.textContent = text;
  }

  function glassifyEdges() {
    clearGlassMarks();
    if (!settings.glassEnabled || !document.elementsFromPoint) { setEdgeInfo(''); return; }

    const vw = window.innerWidth, vh = window.innerHeight;
    const xs = [0.3, 0.45, 0.6, 0.8, 0.95].map(f => Math.round(vw * f));
    const ys = [2, 12, 24, 36, 48, 60, vh - 3, vh - 16, vh - 32, vh - 52, vh - 80, vh - 110];
    const seen = new Set();
    const top = [], bottom = [];

    ys.forEach(y => xs.forEach(x => {
      document.elementsFromPoint(x, y).forEach(el => {
        if (seen.has(el)) return;
        seen.add(el);
        if (el === document.documentElement || el === document.body) return;
        if (el.id === 'claude-bg-video' || el.closest('#claude-customizer-panel, #claude-customizer-fab, #claude-ctx-menu')) return;
        if (el.closest('svg') || el.tagName === 'IFRAME' || el.tagName === 'VIDEO') return;

        const r = el.getBoundingClientRect();
        if (r.width < vw * 0.25) return;
        const touchesTop = r.top <= 6 && r.height <= 120;
        const touchesBottom = r.bottom >= vh - 6 && r.height <= 230;
        if (!touchesTop && !touchesBottom) return;

        const cs = getComputedStyle(el);
        if (bgAlpha(cs.backgroundColor) > 0.05 || cs.backgroundImage !== 'none') {
          (touchesTop ? top : bottom).push(el);
        }
      });
    }));

    [...top, ...bottom].forEach(el => el.setAttribute('data-cust-glass', ''));

    // Big opaque panels (the main chat area / chat column): at least half the window tall and
    // a fifth of its area. The outermost one gets the glass look; opaque layers nested inside
    // it are made clear, so they don't stack up into a solid grey.
    const px = [0.1, 0.25, 0.5, 0.75, 0.92].map(f => Math.round(vw * f));
    const py = [0.15, 0.35, 0.55, 0.75].map(f => Math.round(vh * f));
    const pSeen = new Set();
    const cands = [];
    py.forEach(y => px.forEach(x => {
      document.elementsFromPoint(x, y).forEach(el => {
        if (pSeen.has(el)) return;
        pSeen.add(el);
        if (el === document.documentElement || el === document.body) return;
        if (el.id === 'claude-bg-video' || el.closest('#claude-customizer-panel, #claude-customizer-fab, #claude-ctx-menu')) return;
        if (el.closest('svg') || ['IFRAME', 'VIDEO', 'CANVAS', 'IMG'].includes(el.tagName)) return;
        if (el.hasAttribute('data-cust-glass')) return;
        const r = el.getBoundingClientRect();
        if (r.height < vh * 0.5 || r.width * r.height < vw * vh * 0.2) return;
        const cs = getComputedStyle(el);
        if (bgAlpha(cs.backgroundColor) > 0.05 || cs.backgroundImage !== 'none') cands.push(el);
      });
    }));
    const panelsGlass = [], panelsClear = [];
    cands.forEach(el => (cands.some(o => o !== el && o.contains(el)) ? panelsClear : panelsGlass).push(el));
    panelsGlass.forEach(el => el.setAttribute('data-cust-panel', ''));
    panelsClear.forEach(el => el.setAttribute('data-cust-clear', ''));

    const names = (arr) => arr.slice(0, 3).map(describeEl).join(', ');
    setEdgeInfo(`Glassed — top: ${top.length ? names(top) : 'none'} · bottom: ${bottom.length ? names(bottom) : 'none'} · main area: ${panelsGlass.length ? names(panelsGlass) : 'none'}`);
  }

  function scheduleGlassify() {
    clearTimeout(glassifyTimer);
    glassifyTimer = setTimeout(glassifyEdges, 150);
  }

  window.addEventListener('resize', scheduleGlassify);
  setTimeout(scheduleGlassify, 800);

  // Re-scan whenever styles change (glass toggled, theme switched, sliders moved)
  const _updateStyles = updateStyles;
  updateStyles = function () {
    _updateStyles();
    scheduleGlassify();
  };

  // ─── ARROW BUTTON ANIMATION ─────────────────────────────────────────────────
  // Watch for the submit button changing from mic → arrow (yellow circle with arrow)
  let lastArrowState = false;

  function watchArrowButton() {
    // Claude's send button: typically a button with an SVG arrow inside
    // We detect when it becomes "active" (has yellow background / becomes enabled)
    const checkBtn = () => {
      // Look for the send/submit button — it usually gains a yellow/orange bg when active
      const btn = document.querySelector('button[aria-label*="Send"], button[type="submit"]');
      if (!btn) return;

      const isActive = !btn.disabled && (
        btn.querySelector('svg') !== null
      );

      // Check computed background to detect yellow state
      const bg = window.getComputedStyle(btn).backgroundColor;
      const isYellow = bg.includes('234') || bg.includes('202') || bg.includes('251'); // yellow-ish RGB values

      if (isYellow && !lastArrowState) {
        // Arrow just appeared — animate!
        btn.classList.remove('claude-arrow-animated');
        void btn.offsetWidth; // force reflow to restart animation
        btn.classList.add('claude-arrow-animated');
        setTimeout(() => btn.classList.remove('claude-arrow-animated'), 1800);
        lastArrowState = true;
      } else if (!isYellow) {
        lastArrowState = false;
      }
    };

    // Also watch for input changes
    document.addEventListener('input', checkBtn);

    const arrowObserver = new MutationObserver(checkBtn);
    arrowObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class', 'style'] });
  }

  // Start watching after page settles
  setTimeout(watchArrowButton, 2000);

  // ─── CHAT COLOR CODING ──────────────────────────────────────────────────────
  function applyChatColors() {
    const colors = loadChatColors();
    document.querySelectorAll('a[href*="/chat/"], a[href*="/project/"]').forEach(el => {
      const href = el.getAttribute('href');
      if (colors[href]) {
        el.style.setProperty('border-left', `3px solid ${colors[href]}`, 'important');
        el.style.setProperty('padding-left', '8px', 'important');
        el.style.setProperty('border-radius', '2px', 'important');
      }
    });
  }

  const domObserver = new MutationObserver(() => { applyChatColors(); scheduleGlassify(); });
  domObserver.observe(document.body, { childList: true, subtree: true });
  applyChatColors();

  // ─── CONTEXT MENU ───────────────────────────────────────────────────────────
  const CTX_COLORS = ['#f87171','#fb923c','#facc15','#4ade80','#34d399','#38bdf8','#818cf8','#e879f9','#f472b6','#ffffff','#94a3b8'];

  const ctxMenu = document.createElement('div');
  ctxMenu.id = 'claude-ctx-menu';
  ctxMenu.innerHTML = `
    <div class="ctx-title">Color this chat</div>
    <div class="ctx-colors">${CTX_COLORS.map(c => `<div class="ctx-swatch" style="background:${c}" data-color="${c}"></div>`).join('')}</div>
    <hr class="ctx-divider">
    <div class="ctx-item danger" id="ctx-clear-color">${ICONS.close(14)}<span>Remove color</span></div>
  `;
  document.body.appendChild(ctxMenu);

  let ctxTargetHref = null;
  document.addEventListener('contextmenu', e => {
    const chatLink = e.target.closest('a[href*="/chat/"], a[href*="/project/"]');
    if (!chatLink) { ctxMenu.classList.remove('open'); return; }
    e.preventDefault();
    ctxTargetHref = chatLink.getAttribute('href');
    ctxMenu.style.left = Math.min(e.clientX, window.innerWidth - 200) + 'px';
    ctxMenu.style.top = Math.min(e.clientY, window.innerHeight - 200) + 'px';
    ctxMenu.classList.add('open');
  });
  document.addEventListener('click', () => ctxMenu.classList.remove('open'));
  ctxMenu.addEventListener('click', e => {
    const sw = e.target.closest('.ctx-swatch');
    const clearBtn = e.target.closest('#ctx-clear-color');
    if (!ctxTargetHref) return;
    const colors = loadChatColors();
    if (sw) {
      colors[ctxTargetHref] = sw.dataset.color;
      saveChatColors(colors);
      applyChatColors();
    } else if (clearBtn) {
      delete colors[ctxTargetHref];
      saveChatColors(colors);
      document.querySelectorAll(`a[href="${ctxTargetHref}"]`).forEach(el => {
        el.style.removeProperty('border-left');
        el.style.removeProperty('padding-left');
      });
    }
    ctxMenu.classList.remove('open');
  });

  // ─── THEMES ─────────────────────────────────────────────────────────────────
  const THEMES = {
    midnight: { accentColor: '#818cf8', glassBg: '10,10,20', glassBgOpacity: 0.7,  glassBlur: 16, glassEnabled: true,  font: 'Sora' },
    aurora:   { accentColor: '#34d399', glassBg: '5,20,15',  glassBgOpacity: 0.65, glassBlur: 14, glassEnabled: true,  font: 'Outfit' },
    rose:     { accentColor: '#f472b6', glassBg: '20,10,15', glassBgOpacity: 0.65, glassBlur: 14, glassEnabled: true,  font: 'Raleway' },
    amber:    { accentColor: '#fbbf24', glassBg: '18,14,5',  glassBgOpacity: 0.7,  glassBlur: 12, glassEnabled: true,  font: 'Nunito' },
    serif:    { accentColor: '#a78bfa', glassBg: '12,10,18', glassBgOpacity: 0.6,  glassBlur: 10, glassEnabled: true,  font: 'Lora' },
    default:  { accentColor: '',        glassBg: '15,15,20', glassBgOpacity: 0,    glassBlur: 0,  glassEnabled: false, font: '' },
  };

  function applyTheme(name) {
    const theme = THEMES[name];
    if (!theme) return;
    Object.assign(settings, theme);
    saveSettings(settings);
    applyFont(settings.font);
    updateStyles();
    refreshPanel();
  }

  // ─── SETTINGS PANEL ─────────────────────────────────────────────────────────
  const panel = document.createElement('div');
  panel.id = 'claude-customizer-panel';
  document.body.appendChild(panel);

  const BAR_POSITION_LABELS = { default: 'Default', top: 'Top', left: 'Left', center: 'Wide Center' };

  function refreshPanel() {
    const s = settings;
    const currentFont = s.font || '';
    const currentBar = s.barPosition || 'default';

    panel.innerHTML = `
      <h2>${ICONS.sparkle(16)}<span>UI Customizer</span></h2>

      <div class="section">
        <label>Quick Themes</label>
        <div class="btn-row">
          ${Object.keys(THEMES).map(t => `<button class="btn btn-ghost theme-btn" data-theme="${t}">${t}</button>`).join('')}
        </div>
      </div>

      <div class="section">
        <label>Font</label>
        <select id="font-select">
          ${FONTS.map(f => `<option value="${f.value}" ${currentFont === f.value ? 'selected' : ''}>${f.label}</option>`).join('')}
        </select>
        <div id="font-preview">The quick brown fox jumps over the lazy dog.</div>
      </div>

      <div class="section">
        <label>Input Bar Position</label>
        <div class="bar-pills">
          ${Object.entries(BAR_POSITION_LABELS).map(([k,v]) =>
            `<button class="bar-pill${currentBar === k ? ' active' : ''}" data-bar="${k}">${v}</button>`
          ).join('')}
        </div>
      </div>

      <div class="section">
        <label>Video Background</label>
        <input type="url" id="video-url-input" placeholder="YouTube link or direct video URL">
        <div class="btn-row">
          <button class="btn btn-primary" id="apply-video-btn">Apply</button>
          <button class="btn btn-ghost" id="pick-video-btn">Choose file</button>
          <button class="btn btn-ghost" id="clear-video-btn">Clear</button>
        </div>
        <input type="file" id="video-file-input" accept="video/*" style="display:none">
        <div class="status ${videoStatus.kind}" id="video-status">${videoStatus.msg || (s.videoUrl === LOCAL_TOKEN ? 'Using your saved local file.' : '')}</div>
      </div>

      <div class="section">
        <label>Video Opacity</label>
        <div class="range-row">
          <input type="range" id="video-opacity" min="0" max="1" step="0.05" value="${s.videoOpacity ?? 0.25}">
          <span id="video-opacity-val">${Math.round((s.videoOpacity ?? 0.25) * 100)}%</span>
        </div>
      </div>

      <div class="section">
        <div class="toggle-row">
          <span class="toggle-label">Glass Effect (iOS style)</span>
          <label class="toggle">
            <input type="checkbox" id="glass-toggle" ${s.glassEnabled ? 'checked' : ''}>
            <div class="toggle-track"></div>
            <div class="toggle-thumb"></div>
          </label>
        </div>
        <label>Blur Intensity</label>
        <div class="range-row">
          <input type="range" id="glass-blur" min="0" max="40" step="1" value="${s.glassBlur ?? 14}">
          <span id="glass-blur-val">${s.glassBlur ?? 14}px</span>
        </div>
        <label style="margin-top:10px">Background Opacity</label>
        <div class="range-row">
          <input type="range" id="glass-opacity" min="0" max="1" step="0.05" value="${s.glassBgOpacity ?? 0.65}">
          <span id="glass-opacity-val">${Math.round((s.glassBgOpacity ?? 0.65) * 100)}%</span>
        </div>
        <label style="margin-top:10px">Header &amp; Footer Opacity</label>
        <div class="range-row">
          <input type="range" id="edge-opacity" min="0" max="1" step="0.05" value="${s.edgeOpacity ?? 0.3}">
          <span id="edge-opacity-val">${Math.round((s.edgeOpacity ?? 0.3) * 100)}%</span>
        </div>
        <div class="hint" id="edge-info" style="margin-top:12px;">${edgeInfo}</div>
      </div>

      <div class="section">
        <label>Accent Color</label>
        <div class="swatches">
          ${['#818cf8','#34d399','#f472b6','#fbbf24','#38bdf8','#f87171','#a78bfa','#ffffff'].map(c =>
            `<div class="swatch${s.accentColor === c ? ' active' : ''}" style="background:${c}" data-accent="${c}"></div>`
          ).join('')}
        </div>
      </div>

      <div class="section">
        <label>Chat Colors</label>
        <div class="hint">Right-click any conversation in the sidebar to assign a color tag.</div>
      </div>

      <div class="section">
        <button class="btn btn-ghost with-icon" id="reset-all-btn" style="width:100%;color:#ff9a9a;">${ICONS.reset(14)}<span>Reset Everything</span></button>
      </div>
    `;

    // Theme buttons
    panel.querySelectorAll('.theme-btn').forEach(btn =>
      btn.addEventListener('click', () => applyTheme(btn.dataset.theme))
    );

    // Font select
    const fontSelect = panel.querySelector('#font-select');
    const fontPreview = panel.querySelector('#font-preview');
    fontSelect.addEventListener('change', () => {
      settings.font = fontSelect.value;
      saveSettings(settings);
      applyFont(settings.font);
      const name = settings.font.replace(/\+/g, ' ');
      fontPreview.style.fontFamily = name ? `'${name}', system-ui` : 'inherit';
      updateStyles();
    });

    // Bar position pills
    panel.querySelectorAll('.bar-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        settings.barPosition = pill.dataset.bar;
        saveSettings(settings);
        updateStyles();
        panel.querySelectorAll('.bar-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      });
    });

    // Video
    const urlInput = panel.querySelector('#video-url-input');
    urlInput.value = settings.videoUrl && settings.videoUrl !== LOCAL_TOKEN ? settings.videoUrl : '';
    const fileInput = panel.querySelector('#video-file-input');

    const applyFromInput = () => {
      const url = urlInput.value.trim();
      if (!url) { setVideoStatus('Paste a link first, or choose a file.', 'err'); return; }
      settings.videoUrl = url;
      ensureGlassForVideo();
      saveSettings(settings);
      updateStyles();
      applyVideoBackground(url);
      refreshPanel();
    };
    panel.querySelector('#apply-video-btn').addEventListener('click', applyFromInput);
    urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') applyFromInput(); });

    panel.querySelector('#pick-video-btn').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      try {
        setVideoStatus('Saving…');
        await dbPut('bg-video', file);
        settings.videoUrl = LOCAL_TOKEN;
        ensureGlassForVideo();
        saveSettings(settings);
        updateStyles();
        await applyVideoBackground(LOCAL_TOKEN);
        refreshPanel();
      } catch (e) {
        setVideoStatus("Couldn't save that file in the browser. Try a smaller one.", 'err');
      }
    });

    panel.querySelector('#clear-video-btn').addEventListener('click', async () => {
      settings.videoUrl = '';
      saveSettings(settings);
      await dbDelete('bg-video');
      removeVideo();
      setVideoStatus('');
      updateStyles();
      urlInput.value = '';
    });

    // Video opacity
    const voSlider = panel.querySelector('#video-opacity');
    voSlider.addEventListener('input', () => {
      settings.videoOpacity = parseFloat(voSlider.value);
      panel.querySelector('#video-opacity-val').textContent = Math.round(settings.videoOpacity * 100) + '%';
      if (videoEl) videoEl.style.opacity = settings.videoOpacity;
      saveSettings(settings);
    });

    // Glass toggle
    panel.querySelector('#glass-toggle').addEventListener('change', e => {
      settings.glassEnabled = e.target.checked;
      saveSettings(settings); updateStyles();
    });

    // Glass blur
    const gbSlider = panel.querySelector('#glass-blur');
    gbSlider.addEventListener('input', () => {
      settings.glassBlur = parseInt(gbSlider.value);
      panel.querySelector('#glass-blur-val').textContent = settings.glassBlur + 'px';
      saveSettings(settings); updateStyles();
    });

    // Glass opacity
    const goSlider = panel.querySelector('#glass-opacity');
    goSlider.addEventListener('input', () => {
      settings.glassBgOpacity = parseFloat(goSlider.value);
      panel.querySelector('#glass-opacity-val').textContent = Math.round(settings.glassBgOpacity * 100) + '%';
      saveSettings(settings); updateStyles();
    });

    // Header / footer bar opacity
    const eoSlider = panel.querySelector('#edge-opacity');
    eoSlider.addEventListener('input', () => {
      settings.edgeOpacity = parseFloat(eoSlider.value);
      panel.querySelector('#edge-opacity-val').textContent = Math.round(settings.edgeOpacity * 100) + '%';
      saveSettings(settings); updateStyles();
    });

    // Accent swatches
    panel.querySelectorAll('.swatch[data-accent]').forEach(sw => {
      sw.addEventListener('click', () => {
        settings.accentColor = sw.dataset.accent;
        saveSettings(settings); updateStyles();
        panel.querySelectorAll('.swatch[data-accent]').forEach(s => s.classList.remove('active'));
        sw.classList.add('active');
      });
    });

    // Reset
    panel.querySelector('#reset-all-btn').addEventListener('click', () => {
      if (confirm('Reset all customizations?')) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(CHAT_COLORS_KEY);
        settings = {};
        dbDelete('bg-video');
        removeVideo();
        setVideoStatus('');
        applyFont('');
        saveSettings(settings);
        updateStyles();
        refreshPanel();
        document.querySelectorAll('a[href*="/chat/"], a[href*="/project/"]').forEach(el => {
          el.style.removeProperty('border-left');
          el.style.removeProperty('padding-left');
        });
      }
    });
  }

  refreshPanel();

  // Re-anchor the panel after re-renders (theme/font changes can change its height)
  const _refreshPanel = refreshPanel;
  refreshPanel = function () {
    _refreshPanel();
    if (panel.classList.contains('open')) positionPanel();
  };

  // ─── FAB ────────────────────────────────────────────────────────────────────
  const fab = document.createElement('button');
  fab.id = 'claude-customizer-fab';
  fab.title = 'UI Customizer (drag to move)';
  fab.setAttribute('aria-label', 'UI Customizer');
  fab.innerHTML = ICONS.sparkle(22);
  document.body.appendChild(fab);

  const FAB_SIZE = 48;
  const MARGIN = 12;
  const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));

  function setFabPos(x, y) {
    x = clamp(x, MARGIN, window.innerWidth - FAB_SIZE - MARGIN);
    y = clamp(y, MARGIN, window.innerHeight - FAB_SIZE - MARGIN);
    fab.style.left = x + 'px';
    fab.style.top = y + 'px';
    return { x, y };
  }

  // Place the panel next to the button: above/below and left/right depending on where it sits
  function positionPanel() {
    const fx = parseFloat(fab.style.left) || 0;
    const fy = parseFloat(fab.style.top) || 0;
    const pw = panel.offsetWidth || 330;
    const ph = panel.offsetHeight || 400;
    let px = fx + FAB_SIZE - pw;                 // right-align to the button by default
    if (fx < window.innerWidth / 2) px = fx;     // button on the left half → align left edges
    let py = fy - ph - 10;                       // try above
    if (py < MARGIN) py = fy + FAB_SIZE + 10;    // otherwise below
    panel.style.left = clamp(px, MARGIN, window.innerWidth - pw - MARGIN) + 'px';
    panel.style.top = clamp(py, MARGIN, window.innerHeight - ph - MARGIN) + 'px';
  }

  function togglePanel() {
    if (panel.classList.contains('open')) {
      panel.classList.remove('open');
    } else {
      panel.classList.add('open');
      positionPanel();
    }
  }

  // Initial position: saved spot, or bottom-right like before
  const saved = settings.fabPos;
  if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
    setFabPos(saved.x, saved.y);
  } else {
    setFabPos(window.innerWidth - FAB_SIZE - 20, window.innerHeight - FAB_SIZE - 20);
  }

  // Drag logic (pointer events: mouse, touch and pen). A tiny move still counts as a click.
  let drag = null;
  const DRAG_THRESHOLD = 4;

  fab.addEventListener('pointerdown', e => {
    if (e.button !== undefined && e.button !== 0) return;
    drag = {
      id: e.pointerId,
      startX: e.clientX, startY: e.clientY,
      originX: parseFloat(fab.style.left) || 0,
      originY: parseFloat(fab.style.top) || 0,
      moved: false,
    };
    try { fab.setPointerCapture(e.pointerId); } catch {}
  });

  fab.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!drag.moved) {
      drag.moved = true;
      fab.classList.add('dragging');
    }
    setFabPos(drag.originX + dx, drag.originY + dy);
    if (panel.classList.contains('open')) positionPanel();
  });

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const wasMoved = drag.moved;
    drag = null;
    try { fab.releasePointerCapture(e.pointerId); } catch {}
    fab.classList.remove('dragging');
    if (wasMoved) {
      settings.fabPos = { x: parseFloat(fab.style.left) || 0, y: parseFloat(fab.style.top) || 0 };
      saveSettings(settings);
    } else if (e.type === 'pointerup') {
      togglePanel();
    }
  }
  fab.addEventListener('pointerup', endDrag);
  fab.addEventListener('pointercancel', endDrag);

  // Keep the button on screen if the window gets resized
  window.addEventListener('resize', () => {
    const p = setFabPos(parseFloat(fab.style.left) || 0, parseFloat(fab.style.top) || 0);
    settings.fabPos = p;
    saveSettings(settings);
    if (panel.classList.contains('open')) positionPanel();
  });

  // Close panel on outside click (button is excluded via contains(), since its child is an SVG)
  document.addEventListener('click', e => {
    if (!panel.contains(e.target) && !fab.contains(e.target)) panel.classList.remove('open');
  });

})();