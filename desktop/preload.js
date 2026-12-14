// Runs with Node access, but the page itself never gets Node access (contextIsolation is on).
// Only exposes one harmless, read-only fact: the real OS username, which a browser page can
// never read but an installed desktop app legitimately can (same as any normal desktop app
// greeting you by name). Nothing is written anywhere, and nothing else is exposed.
const { contextBridge } = require('electron');
const os = require('os');

contextBridge.exposeInMainWorld('desktopAPI', {
  isDesktop: true,
  getUsername: () => {
    try {
      return os.userInfo().username || null;
    } catch (e) {
      return null;
    }
  }
});
