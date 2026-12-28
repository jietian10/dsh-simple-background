window.__ModuleLoader__.load({
  id: '@local/dsh-simple-background',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'simple-background';
    const SECTION_ID = 'simple-background';
    const PLUGIN_ID = '@local/dsh-simple-background';
    const STORAGE_KEY = 'dsh-simple-background.settings.v1';
    const DB_NAME = 'dsh-simple-background';
    const DB_STORE = 'files';
    const DB_KEY = 'wallpaper';
    const DEFAULT_OPACITY = 0.5;
    const DEFAULT_SIDEBAR_OPACITY = 0.35;
    const DEFAULT_RIGHTBAR_OPACITY = 1;
    const DEFAULT_INPUT_OPACITY = 0.55;
    const MAX_BYTES = 30 * 1024 * 1024;

    const MESSAGES = {
      zh: {
        nav: '背景图',
        title: '背景图',
        intro: '上传一张图片作为整个界面的背景，分别调整整体、左右侧边栏和输入框的不透明度。',
        choose: '选择图片',
        replace: '更换图片',
        clear: '移除背景',
        confirmClear: '确认移除',
        cancel: '取消',
        opacity: '不透明度',
        sidebarOpacity: '左侧边栏不透明度',
        rightbarOpacity: '右侧边栏不透明度',
        inputOpacity: '输入框不透明度',
        emptyHint: '还没有选择图片，当前使用默认界面。',
        note: '图片只保存在本机；停用插件即恢复默认界面。',
        loading: '正在载入…',
        reading: '正在读取…',
        previewAlt: '当前背景预览',
        tooBig: '图片不能超过 30 MB。',
        notImage: '请选择能正常显示的图片文件。',
        saveFailed: '图片保存失败，请重试。',
        storageUnavailable: '当前环境无法读取本地图片存储。',
      },
      en: {
        nav: 'Background',
        title: 'Background',
        intro: 'Upload one image to sit behind the whole interface, and tune the overall, sidebar and input opacity separately.',
        choose: 'Choose image',
        replace: 'Replace image',
        clear: 'Remove background',
        confirmClear: 'Confirm remove',
        cancel: 'Cancel',
        opacity: 'Opacity',
        sidebarOpacity: 'Left sidebar opacity',
        rightbarOpacity: 'Right sidebar opacity',
        inputOpacity: 'Input box opacity',
        emptyHint: 'No image selected — using the default interface.',
        note: 'The image stays on this device. Disabling the plugin restores the default interface.',
        loading: 'Loading…',
        reading: 'Reading…',
        previewAlt: 'Current background preview',
        tooBig: 'The image must be 30 MB or smaller.',
        notImage: 'Choose an image file that can be displayed.',
        saveFailed: 'Could not save the image. Please try again.',
        storageUnavailable: 'Local image storage is unavailable in this environment.',
      },
    };

    // Built-in DSH light / dark palette values for the tokens this plugin softens.
    const PALETTES = {
      light: {
        base: '255, 255, 255',
        sidebar: '249, 250, 251',
        layer1: '255, 255, 255',
        input: '255, 255, 255',
        elevated: '255, 255, 255',
        bubble: '237, 243, 254',
      },
      dark: {
        base: '21, 21, 23',
        sidebar: '27, 27, 28',
        layer1: '35, 35, 36',
        input: '44, 44, 46',
        elevated: '67, 69, 74',
        bubble: '44, 44, 46',
      },
    };

    const ROOT_VARS = [
      '--dsb-rgb-base',
      '--dsb-rgb-sidebar',
      '--dsb-rgb-layer1',
      '--dsb-rgb-input',
      '--dsb-rgb-elevated',
      '--dsb-rgb-bubble',
      '--dsb-alpha-base',
      '--dsb-alpha-sidebar',
      '--dsb-alpha-rightbar',
      '--dsb-alpha-composer',
      '--dsb-alpha-layer1',
      '--dsb-alpha-input',
      '--dsb-image',
    ];

    const CSS = `
html.dsb-has-bg {
  background-color: rgb(var(--dsb-rgb-base)) !important;
  background-image: var(--dsb-image) !important;
  background-position: center center !important;
  background-size: cover !important;
  background-repeat: no-repeat !important;
  background-attachment: fixed !important;
}
html.dsb-has-bg body { background-color: transparent !important; }
html.dsb-has-bg #root {
  background: transparent !important;
  /* Keep the host token intact inside the app; body's copy is cleared only so
     the desktop preload's caption probe reports a transparent overlay color. */
  --dsw-specific-sidebar-fill: rgb(var(--dsb-rgb-sidebar));
}
html.dsb-has-bg .dsb-frame-veil {
  background: rgba(var(--dsb-rgb-base), var(--dsb-alpha-base)) !important;
}
html.dsb-has-bg .dsb-frame-veil::before {
  background: rgba(var(--dsb-rgb-sidebar), var(--dsb-alpha-sidebar)) !important;
}
/* Overlays keep opaque surfaces: undo the wallpaper-tinted tokens if a dialog
   or popup is rendered inside the main column. Portaled overlays already sit
   outside it and use the host's untouched tokens. */
html.dsb-has-bg [role="dialog"],
html.dsb-has-bg [role="alertdialog"],
html.dsb-has-bg [role="menu"],
html.dsb-has-bg [role="listbox"],
html.dsb-has-bg [role="tree"],
html.dsb-has-bg [aria-modal="true"] {
  --dsw-alias-bg-base: rgb(var(--dsb-rgb-base)) !important;
  --dsw-alias-bg-layer-1: rgb(var(--dsb-rgb-layer1)) !important;
  --dsw-specific-input-major: rgb(var(--dsb-rgb-input)) !important;
  --dsw-alias-card-fill: rgb(var(--dsb-rgb-layer1)) !important;
  --dsw-alias-card-fill-hover: rgb(var(--dsb-rgb-layer1)) !important;
  --dsw-alias-markdown-inline-code: rgb(var(--dsb-rgb-layer1)) !important;
  --dsw-alias-button-elevated-fill: rgb(var(--dsb-rgb-elevated)) !important;
  --dsw-alias-button-floating-hover: rgb(var(--dsb-rgb-elevated)) !important;
  --dsw-specific-bubble: rgb(var(--dsb-rgb-bubble)) !important;
  --dsw-alias-markdown-code-block: rgb(var(--dsb-rgb-layer1)) !important;
  --dsw-alias-markdown-code-block-banner: rgb(var(--dsb-rgb-layer1)) !important;
}

/* The turn's changed-files / deliverables cards are content surfaces, not
   overlays. Let the backdrop through their header, file rows and hover tint. */
html.dsb-has-bg .dsb-center-scope [data-changed-files] {
  --dsw-alias-bg-layer-1: rgba(var(--dsb-rgb-layer1), 0.45);
  --changes-fill: transparent;
  --changes-hover: rgba(var(--dsb-rgb-layer1), 0.62);
}
html.dsb-has-bg .dsb-center-scope [data-composer-card] {
  --dsw-specific-input-major: rgba(var(--dsb-rgb-input), var(--dsb-alpha-composer));
}

.dsb-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  min-width: 0;
  padding: 8px 0;
  color: var(--dsw-alias-label-primary);
  box-sizing: border-box;
}
.dsb-page *, .dsb-page *::before, .dsb-page *::after { box-sizing: border-box; }
.dsb-title {
  margin: 0;
  font-size: 18px;
  line-height: 28px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsb-intro {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 22px;
  color: var(--dsw-alias-label-secondary);
}
.dsb-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  padding: 16px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l2));
  border-radius: var(--dsw-radius-xl, 16px);
  background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-1));
}
.dsb-preview {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 6;
  min-height: 108px;
  max-height: 210px;
  overflow: hidden;
  border-radius: var(--dsw-radius-lg, 12px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-tertiary);
}
.dsb-preview-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  border-style: dashed;
  background-image: repeating-linear-gradient(
    135deg,
    transparent 0,
    transparent 14px,
    color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent) 14px,
    color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent) 28px
  );
}
.dsb-preview-icon { display: block; }
.dsb-preview-fill {
  position: absolute;
  inset: 0;
  background-position: center center;
  background-size: cover;
  background-repeat: no-repeat;
}
.dsb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  flex-wrap: wrap;
  min-width: 0;
}
.dsb-file { flex: 1 1 180px; min-width: 0; }
.dsb-file-name {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  line-height: 22px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsb-file-name.is-empty {
  font-weight: 400;
  color: var(--dsw-alias-label-secondary);
}
.dsb-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dsb-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 14px;
  margin: 0;
  border: 0.5px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16));
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.12s ease;
  -webkit-user-select: none;
  user-select: none;
}
.dsb-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.dsb-btn:focus-visible, .dsb-btn:has(.dsb-file-input:focus-visible) {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsb-btn:disabled { opacity: 0.5; cursor: default; }
.dsb-btn-danger { color: var(--dsw-alias-state-error-primary); }
.dsb-btn-primary {
  border-color: transparent;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-inverted);
}
.dsb-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
.dsb-file-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.dsb-file-input:disabled { cursor: default; }
.dsb-slider {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.dsb-slider-label {
  flex: none;
  min-width: 122px;
  margin: 0;
  font-size: 13px;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.dsb-range {
  flex: 1 1 auto;
  min-width: 0;
  height: 20px;
  margin: 0;
  cursor: pointer;
  accent-color: var(--dsw-alias-brand-primary);
}
.dsb-range:disabled { cursor: default; opacity: 0.4; }
.dsb-value {
  flex: none;
  width: 40px;
  text-align: right;
  font-size: 13px;
  line-height: 22px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
}
.dsb-note, .dsb-error {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
}
.dsb-note { color: var(--dsw-alias-label-tertiary); }
.dsb-error { color: var(--dsw-alias-state-error-primary); }
@media (prefers-reduced-motion: reduce) {
  .dsb-btn { transition: none; }
}
`;

    let disposed = false;
    let epochSeq = 0;
    let currentUrl = '';
    let dbPromise = null;
    let boundCtx = null;
    let visualActive = false;
    let painted = null;
    let retryTimer = null;
    let retryCount = 0;

    function clampOpacity(value) {
      return clampUnit(value, DEFAULT_OPACITY);
    }

    function clampUnit(value, fallback) {
      const n = Number(value);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(1, Math.max(0, n));
    }

    function readStoredSettings() {
      const fallback = {
        opacity: DEFAULT_OPACITY,
        sidebarOpacity: DEFAULT_SIDEBAR_OPACITY,
        rightbarOpacity: DEFAULT_RIGHTBAR_OPACITY,
        inputOpacity: DEFAULT_INPUT_OPACITY,
      };
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        const read = (value, defaultValue) => {
          if (typeof value !== 'number' || !Number.isFinite(value)) return defaultValue;
          return clampUnit(value > 1 ? value / 100 : value, defaultValue);
        };
        return {
          opacity: read(parsed && parsed.opacity, DEFAULT_OPACITY),
          sidebarOpacity: read(parsed && parsed.sidebarOpacity, DEFAULT_SIDEBAR_OPACITY),
          rightbarOpacity: read(parsed && parsed.rightbarOpacity, DEFAULT_RIGHTBAR_OPACITY),
          inputOpacity: read(parsed && parsed.inputOpacity, DEFAULT_INPUT_OPACITY),
        };
      } catch {
        // Fall through to the default when storage is unavailable or malformed.
      }
      return fallback;
    }

    function saveSettings(opacity, sidebarOpacity, rightbarOpacity, inputOpacity) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          opacity: Math.round(opacity * 100),
          sidebarOpacity: Math.round(sidebarOpacity * 100),
          rightbarOpacity: Math.round(rightbarOpacity * 100),
          inputOpacity: Math.round(inputOpacity * 100),
        }));
      } catch {
        // Storage failures only cost persistence; the slider keeps working for this session.
      }
    }

    const storedSettings = readStoredSettings();
    let state = {
      loading: true,
      hasImage: false,
      previewUrl: '',
      fileName: '',
      opacity: storedSettings.opacity,
      sidebarOpacity: storedSettings.sidebarOpacity,
      rightbarOpacity: storedSettings.rightbarOpacity,
      inputOpacity: storedSettings.inputOpacity,
      busy: false,
      errorKey: '',
    };
    const listeners = new Set();

    function getSnapshot() {
      return state;
    }

    function subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    }

    function setState(patch) {
      if (disposed) return;
      state = { ...state, ...patch };
      for (const listener of Array.from(listeners)) {
        try { listener(); } catch (error) { console.warn('[simple-background] listener failed', error); }
      }
    }

    function openDb() {
      if (typeof indexedDB === 'undefined') {
        return Promise.reject(new Error('IndexedDB is unavailable'));
      }
      if (dbPromise !== null) return dbPromise;
      dbPromise = new Promise((resolve, reject) => {
        let request;
        try { request = indexedDB.open(DB_NAME, 1); } catch (error) { reject(error); return; }
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
        };
        request.onsuccess = () => {
          const db = request.result;
          db.onversionchange = () => { try { db.close(); } catch {} };
          resolve(db);
        };
        request.onerror = () => reject(request.error || new Error('Could not open local image storage'));
        request.onblocked = () => reject(new Error('Local image storage is blocked'));
      }).catch((error) => {
        dbPromise = null;
        throw error;
      });
      return dbPromise;
    }

    async function idbGet(key) {
      const db = await openDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readonly');
        const request = tx.objectStore(DB_STORE).get(key);
        request.onsuccess = () => resolve(request.result ?? null);
        request.onerror = () => reject(request.error || new Error('Could not read local image'));
      });
    }

    async function idbPut(key, value) {
      const db = await openDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('Could not store local image'));
        tx.onabort = () => reject(tx.error || new Error('Could not store local image'));
        tx.objectStore(DB_STORE).put(value, key);
      });
    }

    async function idbDelete(key) {
      const db = await openDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('Could not remove local image'));
        tx.onabort = () => reject(tx.error || new Error('Could not remove local image'));
        tx.objectStore(DB_STORE).delete(key);
      });
    }

    function replaceUrl(next) {
      const previous = currentUrl;
      currentUrl = next || '';
      if (previous && previous !== currentUrl) {
        try { URL.revokeObjectURL(previous); } catch {}
      }
    }

    function probeImage(url) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image could not be decoded'));
        img.src = url;
      });
    }

    async function loadPersisted() {
      const epoch = epochSeq;
      try {
        const record = await idbGet(DB_KEY);
        if (disposed || epoch !== epochSeq) return;
        if (record && record.blob instanceof Blob) {
          const url = URL.createObjectURL(record.blob);
          replaceUrl(url);
          setState({
            loading: false,
            hasImage: true,
            previewUrl: currentUrl,
            fileName: typeof record.name === 'string' ? record.name : '',
            errorKey: '',
          });
        } else {
          setState({ loading: false });
        }
      } catch (error) {
        console.warn('[simple-background] could not load saved image', error);
        if (!disposed && epoch === epochSeq) {
          setState({ loading: false, errorKey: 'storageUnavailable' });
        }
      }
    }

    async function acceptFile(file) {
      if (disposed || state.busy || !file) return;
      if (file.size > MAX_BYTES) {
        setState({ errorKey: 'tooBig' });
        return;
      }
      const epoch = ++epochSeq;
      setState({ busy: true, errorKey: '' });
      let nextUrl = '';
      try {
        nextUrl = URL.createObjectURL(file);
      } catch (error) {
        setState({ busy: false, errorKey: 'saveFailed' });
        return;
      }
      try {
        await probeImage(nextUrl);
      } catch {
        try { URL.revokeObjectURL(nextUrl); } catch {}
        if (!disposed && epoch === epochSeq) setState({ busy: false, errorKey: 'notImage' });
        return;
      }
      if (disposed || epoch !== epochSeq) {
        try { URL.revokeObjectURL(nextUrl); } catch {}
        return;
      }
      try {
        await idbPut(DB_KEY, {
          blob: file,
          name: file.name || '',
          mime: file.type || '',
          savedAt: Date.now(),
        });
      } catch (error) {
        console.warn('[simple-background] could not save image', error);
        try { URL.revokeObjectURL(nextUrl); } catch {}
        if (!disposed && epoch === epochSeq) setState({ busy: false, errorKey: 'saveFailed' });
        return;
      }
      if (disposed || epoch !== epochSeq) {
        try { URL.revokeObjectURL(nextUrl); } catch {}
        return;
      }
      replaceUrl(nextUrl);
      setState({
        loading: false,
        hasImage: true,
        previewUrl: currentUrl,
        fileName: file.name || '',
        busy: false,
        errorKey: '',
      });
    }

    async function clearBackground() {
      if (disposed || state.busy) return;
      const epoch = ++epochSeq;
      setState({ busy: true, errorKey: '' });
      try {
        await idbDelete(DB_KEY);
      } catch (error) {
        console.warn('[simple-background] could not remove image', error);
        if (!disposed && epoch === epochSeq) setState({ busy: false, errorKey: 'saveFailed' });
        return;
      }
      if (disposed || epoch !== epochSeq) return;
      replaceUrl('');
      saveSettings(DEFAULT_OPACITY, DEFAULT_SIDEBAR_OPACITY, DEFAULT_RIGHTBAR_OPACITY, DEFAULT_INPUT_OPACITY);
      setState({
        busy: false,
        hasImage: false,
        previewUrl: '',
        fileName: '',
        opacity: DEFAULT_OPACITY,
        sidebarOpacity: DEFAULT_SIDEBAR_OPACITY,
        rightbarOpacity: DEFAULT_RIGHTBAR_OPACITY,
        inputOpacity: DEFAULT_INPUT_OPACITY,
        errorKey: '',
      });
    }

    function setOpacity(raw) {
      const value = clampOpacity(Number(raw) / 100);
      saveSettings(value, state.sidebarOpacity, state.rightbarOpacity, state.inputOpacity);
      setState({ opacity: value });
    }

    function setSidebarOpacity(raw) {
      const value = clampUnit(Number(raw) / 100, DEFAULT_SIDEBAR_OPACITY);
      saveSettings(state.opacity, value, state.rightbarOpacity, state.inputOpacity);
      setState({ sidebarOpacity: value });
    }

    function setRightbarOpacity(raw) {
      const value = clampUnit(Number(raw) / 100, DEFAULT_RIGHTBAR_OPACITY);
      saveSettings(state.opacity, state.sidebarOpacity, value, state.inputOpacity);
      setState({ rightbarOpacity: value });
    }

    function setInputOpacity(raw) {
      const value = clampUnit(Number(raw) / 100, DEFAULT_INPUT_OPACITY);
      saveSettings(state.opacity, state.sidebarOpacity, state.rightbarOpacity, value);
      setState({ inputOpacity: value });
    }

    function currentScheme() {
      try {
        if (boundCtx && boundCtx.theme) {
          return boundCtx.theme.getTheme().active.colorScheme === 'dark' ? 'dark' : 'light';
        }
      } catch {}
      return document.body && document.body.hasAttribute('data-ds-dark-theme') ? 'dark' : 'light';
    }

    function updatePaletteVars() {
      const palette = PALETTES[currentScheme()];
      const style = document.documentElement.style;
      style.setProperty('--dsb-rgb-base', palette.base);
      style.setProperty('--dsb-rgb-sidebar', palette.sidebar);
      style.setProperty('--dsb-rgb-layer1', palette.layer1);
      style.setProperty('--dsb-rgb-input', palette.input);
      style.setProperty('--dsb-rgb-elevated', palette.elevated);
      style.setProperty('--dsb-rgb-bubble', palette.bubble);
    }

    function writeAlphaVars(opacity, sidebarOpacity, rightbarOpacity, inputOpacity) {
      const t = clampOpacity(opacity);
      // Ease the transparency curve so mid-range settings stay readable while 100% still clears the base.
      const strength = Math.pow(t, 2.2);
      const style = document.documentElement.style;
      style.setProperty('--dsb-alpha-base', (1 - strength).toFixed(3));
      // Sidebar opacity is the share of the main backdrop that shows through
      // the sidebar: 0 = solid sidebar, 1 = as transparent as the main column.
      const side = clampUnit(sidebarOpacity, DEFAULT_SIDEBAR_OPACITY);
      style.setProperty('--dsb-alpha-sidebar', (1 - side).toFixed(3));
      const rightSide = clampUnit(rightbarOpacity, DEFAULT_RIGHTBAR_OPACITY);
      style.setProperty('--dsb-alpha-rightbar', (1 - rightSide).toFixed(3));
      const composer = clampUnit(inputOpacity, DEFAULT_INPUT_OPACITY);
      style.setProperty('--dsb-alpha-composer', (1 - composer).toFixed(3));
      style.setProperty('--dsb-alpha-layer1', (1 - 0.3 * strength).toFixed(3));
      style.setProperty('--dsb-alpha-input', (1 - 0.35 * strength).toFixed(3));
    }

    function findByShell() {
      const overlay = document.querySelector('[data-shell-overlay]');
      const frame = overlay && overlay.parentElement;
      if (!frame) return null;
      let right = null;
      for (const child of Array.from(frame.children)) {
        if (child instanceof HTMLElement && child.hasAttribute('data-rightbar-col')) {
          right = child;
          break;
        }
      }
      let sidebar = null;
      let center = null;
      if (right) {
        center = right.previousElementSibling;
        sidebar = center ? center.previousElementSibling : null;
      } else {
        const children = Array.from(frame.children);
        const index = children.indexOf(overlay);
        if (index >= 0) {
          center = children[index - 2] || null;
          sidebar = children[index - 3] || null;
        }
      }
      if (!center || !sidebar) return null;
      return { frame, center, sidebar, right };
    }

    function clearPaint() {
      if (!painted) return;
      const old = painted;
      painted = null;
      old.frame.classList.remove('dsb-frame-veil');
      old.center.style.removeProperty('background');
      old.center.style.removeProperty('--dsw-alias-bg-base');
      old.center.style.removeProperty('--dsw-alias-bg-layer-1');
      old.center.style.removeProperty('--dsw-alias-card-fill');
      old.center.style.removeProperty('--dsw-alias-card-fill-hover');
      old.center.style.removeProperty('--dsw-alias-markdown-inline-code');
      old.center.style.removeProperty('--dsw-alias-markdown-code-block');
      old.center.style.removeProperty('--dsw-alias-markdown-code-block-banner');
      old.center.style.removeProperty('--dsw-specific-bubble');
      old.center.style.removeProperty('--dsw-specific-input-major');
      old.center.style.removeProperty('border-top-left-radius');
      old.center.classList.remove('dsb-center-scope');
      old.sidebar.style.removeProperty('background');
      old.sidebar.style.removeProperty('--dsw-specific-sidebar-fill');
      old.sidebar.style.removeProperty('--dsw-alias-button-elevated-fill');
      old.sidebar.style.removeProperty('--dsw-alias-button-floating-hover');
      if (old.right) {
        old.right.style.removeProperty('background');
        old.right.style.removeProperty('--dsw-alias-bg-base');
      }
      if (document.body) document.body.style.removeProperty('--dsw-specific-sidebar-fill');
    }

    function paintShell(parts) {
      if (painted && (painted.frame !== parts.frame || painted.center !== parts.center || painted.sidebar !== parts.sidebar || painted.right !== parts.right)) {
        clearPaint();
      }
      painted = parts;
      // Paint the veil on the frame (behind the rounded centre column too),
      // so the rounded top-left corner cannot expose the raw, unveiled image.
      parts.frame.classList.add('dsb-frame-veil');
      // Let the Windows caption buttons strip use the same translucent veil:
      // the desktop preload probes this token on <body> and mirrors the color
      // into the native titleBarOverlay. #root re-declares it above, so app
      // surfaces keep the host value.
      if (document.body) document.body.style.setProperty('--dsw-specific-sidebar-fill', 'transparent');
      parts.sidebar.style.setProperty('background', 'rgba(var(--dsb-rgb-sidebar), var(--dsb-alpha-sidebar))');
      parts.sidebar.style.setProperty('--dsw-specific-sidebar-fill', 'transparent');
      parts.sidebar.style.setProperty('--dsw-alias-button-elevated-fill', 'rgba(var(--dsb-rgb-elevated), 0.28)');
      parts.sidebar.style.setProperty('--dsw-alias-button-floating-hover', 'rgba(var(--dsb-rgb-elevated), 0.46)');
      parts.center.style.setProperty('background', 'transparent');
      // Inner page roots also paint `--dsw-alias-bg-base`; make them transparent
      // inside the centre column so the corner shows the same single veil, and
      // square off that corner so no seam can remain there.
      parts.center.style.setProperty('--dsw-alias-bg-base', 'transparent');
      parts.center.style.setProperty('--dsw-alias-bg-layer-1', 'rgba(var(--dsb-rgb-layer1), var(--dsb-alpha-layer1))');
      parts.center.style.setProperty('--dsw-alias-card-fill', 'rgba(var(--dsb-rgb-layer1), 0.45)');
      parts.center.style.setProperty('--dsw-alias-card-fill-hover', 'rgba(var(--dsb-rgb-layer1), 0.62)');
      parts.center.style.setProperty('--dsw-alias-markdown-inline-code', 'rgba(var(--dsb-rgb-layer1), 0.38)');
      parts.center.style.setProperty('--dsw-alias-markdown-code-block', 'rgba(var(--dsb-rgb-layer1), 0.42)');
      parts.center.style.setProperty('--dsw-alias-markdown-code-block-banner', 'rgba(var(--dsb-rgb-layer1), 0.55)');
      parts.center.style.setProperty('--dsw-specific-bubble', 'rgba(var(--dsb-rgb-bubble), 0.45)');
      parts.center.style.setProperty('--dsw-specific-input-major', 'rgba(var(--dsb-rgb-input), var(--dsb-alpha-input))');
      parts.center.style.setProperty('border-top-left-radius', '0px');
      parts.center.classList.add('dsb-center-scope');
      if (parts.right) {
        parts.right.style.setProperty('background', 'rgba(var(--dsb-rgb-base), var(--dsb-alpha-rightbar))');
        parts.right.style.setProperty('--dsw-alias-bg-base', 'transparent');
      }
    }

    function clearRootVisuals() {
      const root = document.documentElement;
      root.classList.remove('dsb-has-bg');
      const style = root.style;
      style.removeProperty('--dsb-image');
      style.removeProperty('--dsb-alpha-base');
      style.removeProperty('--dsb-alpha-sidebar');
      style.removeProperty('--dsb-alpha-rightbar');
      style.removeProperty('--dsb-alpha-composer');
      style.removeProperty('--dsb-alpha-layer1');
      style.removeProperty('--dsb-alpha-input');
      if (document.body) document.body.style.removeProperty('--dsw-specific-sidebar-fill');
    }

    function schedulePartsRetry() {
      if (retryTimer !== null || retryCount >= 20 || disposed) return;
      retryCount += 1;
      retryTimer = window.setTimeout(() => {
        retryTimer = null;
        if (!disposed) applyVisual();
      }, 150);
    }

    function applyVisual() {
      if (disposed) return;
      const snap = state;
      const active = snap.hasImage && !!snap.previewUrl && snap.opacity > 0;
      updatePaletteVars();
      if (!active) {
        visualActive = false;
        clearPaint();
        clearRootVisuals();
        return;
      }
      visualActive = true;
      writeAlphaVars(snap.opacity, snap.sidebarOpacity, snap.rightbarOpacity, snap.inputOpacity);
      const root = document.documentElement;
      root.classList.add('dsb-has-bg');
      root.style.setProperty('--dsb-image', 'url("' + snap.previewUrl + '")');
      const parts = findByShell();
      if (parts) {
        retryCount = 0;
        paintShell(parts);
      } else {
        clearPaint();
        schedulePartsRetry();
      }
    }

    function startVisual(ctx) {
      boundCtx = ctx;
      disposed = false;
      updatePaletteVars();
      const unsubscribe = subscribe(applyVisual);
      const onTheme = () => {
        if (disposed) return;
        updatePaletteVars();
      };
      let offTheme = null;
      try { offTheme = ctx.on('theme/change', onTheme); } catch {}
      applyVisual();
      void loadPersisted();
      return () => {
        disposed = true;
        epochSeq += 1;
        unsubscribe();
        if (typeof offTheme === 'function') {
          try { offTheme(); } catch {}
        }
        if (retryTimer !== null) {
          window.clearTimeout(retryTimer);
          retryTimer = null;
        }
        clearPaint();
        clearRootVisuals();
        for (const name of ROOT_VARS) {
          document.documentElement.style.removeProperty(name);
        }
        replaceUrl('');
        if (dbPromise !== null) {
          dbPromise.then((db) => { try { db.close(); } catch {} }, () => {});
          dbPromise = null;
        }
        boundCtx = null;
        listeners.clear();
      };
    }

    function PhotoGlyph() {
      return h('svg', {
        className: 'dsb-preview-icon',
        width: 32,
        height: 32,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('rect', { x: 3, y: 5, width: 18, height: 14, rx: 2.5 }),
        h('circle', { cx: 8.5, cy: 10, r: 1.4 }),
        h('path', { d: 'm4 17 4.5-4.5 3.2 3.2 2.3-2.3L20 17' }),
      );
    }

    function NavIcon(props) {
      const size = Number(props && props.size) || 16;
      return h('svg', {
        xmlns: 'http://www.w3.org/2000/svg',
        width: size,
        height: size,
        viewBox: '0 0 36 36',
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('rect', { x: 4.5, y: 6.5, width: 20, height: 17, rx: 4.5, stroke: 'currentColor', strokeWidth: 2, opacity: 0.42 }),
        h('rect', { x: 10.5, y: 11.5, width: 21, height: 18, rx: 4.5, stroke: 'currentColor', strokeWidth: 2.2 }),
        h('circle', { cx: 16.6, cy: 17, r: 1.8, fill: 'currentColor' }),
        h('path', { d: 'M12.4 26.4l5-5.2a1.2 1.2 0 0 1 1.8 0l2.2 2.5 1.5-1.5a1.2 1.2 0 0 1 1.7 0l4.8 5', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      );
    }

    function useBackgroundState() {
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }

    function previewStyle(url, opacity) {
      const veil = (1 - Math.pow(clampOpacity(opacity), 2.2)).toFixed(3);
      const overlay = 'linear-gradient(rgba(var(--dsb-rgb-base), ' + veil + '), rgba(var(--dsb-rgb-base), ' + veil + '))';
      return {
        backgroundImage: overlay + ', url("' + url + '")',
      };
    }

    function BackgroundSettings(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => MESSAGES.zh[key] || key;
      const snap = useBackgroundState();
      const [confirmingRemove, setConfirmingRemove] = React.useState(false);
      const hasImage = snap.hasImage && !!snap.previewUrl;
      const busy = snap.busy || snap.loading;
      const percent = Math.round(snap.opacity * 100);
      const sidebarPercent = Math.round(snap.sidebarOpacity * 100);
      const rightbarPercent = Math.round(snap.rightbarOpacity * 100);
      const inputPercent = Math.round(snap.inputOpacity * 100);
      const buttonLabel = snap.loading ? t('loading') : snap.busy ? t('reading') : hasImage ? t('replace') : t('choose');

      const onFileChange = (event) => {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        setConfirmingRemove(false);
        if (file) void acceptFile(file);
      };
      const onRangeChange = (event) => {
        setOpacity(event.target.value);
      };
      const onSidebarRangeChange = (event) => {
        setSidebarOpacity(event.target.value);
      };
      const onRightbarRangeChange = (event) => {
        setRightbarOpacity(event.target.value);
      };
      const onInputRangeChange = (event) => {
        setInputOpacity(event.target.value);
      };
      const onClear = () => {
        void clearBackground();
        setConfirmingRemove(false);
      };
      const errorKey = snap.errorKey;

      return h('section', { className: 'dsb-page', 'aria-labelledby': 'dsb-title' },
        h('header', null,
          h('h1', { className: 'dsb-title', id: 'dsb-title' }, t('title')),
          h('p', { className: 'dsb-intro' }, t('intro')),
        ),
        h('div', { className: 'dsb-card' },
          h('div', {
            className: 'dsb-preview' + (hasImage ? '' : ' dsb-preview-empty'),
            role: hasImage ? 'img' : undefined,
            'aria-label': hasImage ? t('previewAlt') : undefined,
          }, hasImage
            ? h('div', { className: 'dsb-preview-fill', style: previewStyle(snap.previewUrl, snap.opacity) })
            : h(PhotoGlyph)
          ),
          h('div', { className: 'dsb-row' },
            h('div', { className: 'dsb-file' },
              h('span', {
                className: 'dsb-file-name' + (hasImage ? '' : ' is-empty'),
                title: hasImage ? snap.fileName : undefined,
              }, snap.loading ? t('loading') : hasImage ? (snap.fileName || t('choose')) : t('emptyHint')),
            ),
            h('div', { className: 'dsb-actions' },
              h('label', { className: 'dsb-btn dsb-btn-primary' },
                buttonLabel,
                h('input', {
                  type: 'file',
                  className: 'dsb-file-input',
                  accept: 'image/*',
                  'aria-label': hasImage ? t('replace') : t('choose'),
                  disabled: busy,
                  onChange: onFileChange,
                }),
              ),
              hasImage && !confirmingRemove
                ? h('button', { type: 'button', className: 'dsb-btn', disabled: busy, onClick: () => setConfirmingRemove(true) }, t('clear'))
                : null,
              hasImage && confirmingRemove
                ? h(React.Fragment, null,
                  h('button', { type: 'button', className: 'dsb-btn dsb-btn-danger', disabled: busy, onClick: onClear }, t('confirmClear')),
                  h('button', { type: 'button', className: 'dsb-btn', disabled: busy, onClick: () => setConfirmingRemove(false) }, t('cancel')),
                )
                : null,
            ),
          ),
          errorKey ? h('p', { className: 'dsb-error', role: 'alert' }, t(errorKey)) : null,
          h('div', { className: 'dsb-slider' },
            h('label', { className: 'dsb-slider-label', htmlFor: 'dsb-opacity' }, t('opacity')),
            h('input', {
              id: 'dsb-opacity',
              className: 'dsb-range',
              type: 'range',
              min: 0,
              max: 100,
              step: 1,
              value: percent,
              disabled: !hasImage || busy,
              'aria-valuetext': percent + '%',
              onChange: onRangeChange,
            }),
            h('output', { className: 'dsb-value', htmlFor: 'dsb-opacity' }, percent + '%'),
          ),
          h('div', { className: 'dsb-slider' },
            h('label', { className: 'dsb-slider-label', htmlFor: 'dsb-sidebar-opacity' }, t('sidebarOpacity')),
            h('input', {
              id: 'dsb-sidebar-opacity',
              className: 'dsb-range',
              type: 'range',
              min: 0,
              max: 100,
              step: 1,
              value: sidebarPercent,
              disabled: !hasImage || busy,
              'aria-valuetext': sidebarPercent + '%',
              onChange: onSidebarRangeChange,
            }),
            h('output', { className: 'dsb-value', htmlFor: 'dsb-sidebar-opacity' }, sidebarPercent + '%'),
          ),
          h('div', { className: 'dsb-slider' },
            h('label', { className: 'dsb-slider-label', htmlFor: 'dsb-rightbar-opacity' }, t('rightbarOpacity')),
            h('input', {
              id: 'dsb-rightbar-opacity',
              className: 'dsb-range',
              type: 'range',
              min: 0,
              max: 100,
              step: 1,
              value: rightbarPercent,
              disabled: !hasImage || busy,
              'aria-valuetext': rightbarPercent + '%',
              onChange: onRightbarRangeChange,
            }),
            h('output', { className: 'dsb-value', htmlFor: 'dsb-rightbar-opacity' }, rightbarPercent + '%'),
          ),
          h('div', { className: 'dsb-slider' },
            h('label', { className: 'dsb-slider-label', htmlFor: 'dsb-input-opacity' }, t('inputOpacity')),
            h('input', {
              id: 'dsb-input-opacity',
              className: 'dsb-range',
              type: 'range',
              min: 0,
              max: 100,
              step: 1,
              value: inputPercent,
              disabled: !hasImage || busy,
              'aria-valuetext': inputPercent + '%',
              onChange: onInputRangeChange,
            }),
            h('output', { className: 'dsb-value', htmlFor: 'dsb-input-opacity' }, inputPercent + '%'),
          ),
          h('p', { className: 'dsb-note' }, t('note')),
        ),
      );
    }

    return {
      inject: ['slots', 'locale', 'theme'],
      apply(ctx) {
        disposed = false;
        const tr = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, 'zh', MESSAGES.zh), 'simple-background: locale zh');
        ctx.effect(() => ctx.locale.register(NS, 'en', MESSAGES.en), 'simple-background: locale en');
        ctx.effect(() => {
          const style = document.createElement('style');
          style.dataset.plugin = PLUGIN_ID;
          style.textContent = CSS;
          document.head.appendChild(style);
          return () => { style.remove(); };
        }, 'simple-background: styles');
        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon',
          id: SECTION_ID,
        }, NavIcon));
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: SECTION_ID,
          order: 36,
          label: () => tr('nav'),
          locale: NS,
        }, BackgroundSettings));
        ctx.effect(() => startVisual(ctx), 'simple-background: wallpaper and storage');
      },
    };
  },
});
