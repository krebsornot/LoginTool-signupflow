chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get(["profiles","settings"]);
  if (!existing.profiles) {
    await chrome.storage.local.set({
      profiles: {
        trash: { label:"Trash", email:"trashmail01@mailnull.com", password:"TrashStack2026!", displayName:"Trash User", color:"#a855f7" },
        alt:   { label:"Alt",   email:"altmail02@mailnull.com",   password:"AltMode2026!",   displayName:"Alt User",   color:"#06b6d4" },
        clean: { label:"Clean", email:"cleanmail03@mailnull.com", password:"CleanRoom2026!", displayName:"Clean User", color:"#22c55e" }
      },
      settings: { autoDetect: true }
    });
  }
});
