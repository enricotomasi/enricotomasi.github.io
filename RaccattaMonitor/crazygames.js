// Loaded only in the CrazyGames preset. Do not block the game on a network failure.
window.rmPortal = (() => {
  const key = "rm.best.v1";
  let sdk, active = false, sent = false, pending = 0;
  const portal = {
    musicURL: document.baseURI ? new URL("music.mp3", document.baseURI).href : "",
    musicReady: false,
    muted: true,
    best: 0,
    play(value) {
      active = value;
      if (!sdk || active === sent) return;
      try {
        if (active) {
          sdk.game.gameplayStart();
          if (!portal.musicReady && window.location?.search.includes("measure=1")) {
            const entries = [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")];
            const local = entries.filter(e => new URL(e.name).origin === location.origin);
            console.info("RM gameplayStart " + JSON.stringify({
              files: local.map(e => [new URL(e.name).pathname, e.encodedBodySize]),
              payload: local.reduce((n,e) => n + e.encodedBodySize, 0),
              transfer: local.reduce((n,e) => n + e.transferSize, 0),
              external: entries.filter(e => !local.includes(e)).map(e => [new URL(e.name).host, e.transferSize])
            }));
          }
          portal.musicReady = true;
        }
        else sdk.game.gameplayStop();
        sent = active;
      } catch (error) { console.warn("Gameplay event", error); }
    },
    save(score) {
      if (score <= portal.best) return;
      portal.best = score;
      if (!sdk) { pending = score; return; }
      try { sdk.data.setItem(key, String(score)); }
      catch (error) { console.warn("Score unavailable", error); }
    },
    celebrate() {
      if (sdk) {
        try { sdk.game.happytime(); } catch (error) { console.warn(error); }
      }
    }
  };
  const settings = value => { portal.muted = !!value.muteAudio; };
  const script = document.createElement("script");
  script.src = "https://sdk.crazygames.com/crazygames-sdk-v3.js";
  const offline = () => { portal.muted = false; portal.musicReady = true; };
  script.onerror = offline;
  script.onload = async () => {
    try {
      const api = window.CrazyGames.SDK;
      await api.init();
      if (api.environment === "disabled") { offline(); return; }
      sdk = api;
      portal.play(active);
      settings(api.game.settings);
      api.game.addSettingsChangeListener(settings);
      try {
        portal.best = Number(api.data.getItem(key)) || 0;
        portal.save(pending);
      } catch (error) { console.warn("Enable Progress Save for scores", error); }
    } catch (error) { if (!sdk) offline(); console.warn("CrazyGames unavailable", error); }
  };
  document.head.appendChild(script);
  return portal;
})();
