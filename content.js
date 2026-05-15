(() => {
  if (window.__tsoLoaded) return;
  window.__tsoLoaded = true;

  // ─── Styles ──────────────────────────────────────────────────────────────────
  const CSS = `
    #__tso_overlay__{all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;font-family:Inter,ui-sans-serif,system-ui,sans-serif}
    #__tso_overlay__.visible{pointer-events:auto}
    #__tso_backdrop__{position:absolute;inset:0;background:rgba(5,10,20,.55);backdrop-filter:blur(9px);opacity:0;transition:opacity 200ms}
    #__tso_overlay__.visible #__tso_backdrop__{opacity:1}
    #__tso_panel__{position:absolute;top:20px;right:20px;width:min(400px,calc(100vw - 40px));max-height:calc(100vh - 40px);overflow-y:auto;background:linear-gradient(180deg,rgba(17,24,39,.97),rgba(8,11,19,.99));border:1px solid rgba(145,160,190,.22);border-radius:22px;box-shadow:0 28px 80px rgba(0,0,0,.55);padding:20px;transform:translateX(30px) scale(.97);opacity:0;transition:all 220ms cubic-bezier(.16,1,.3,1)}
    #__tso_overlay__.visible #__tso_panel__{transform:translateX(0) scale(1);opacity:1}
    .__tso_glow__{position:absolute;inset:-1px;border-radius:22px;padding:1px;background:linear-gradient(135deg,rgba(124,58,237,.65),rgba(6,182,212,.5),rgba(34,197,94,.35));-webkit-mask:linear-gradient(#fff 0 0)content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
    .__tso_header__{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;position:relative;z-index:1}
    .__tso_eyebrow__{font-size:11px;text-transform:uppercase;letter-spacing:.16em;color:#7dd3fc;margin-bottom:6px}
    .__tso_h2__{font-size:26px;font-weight:700;color:#f3f7ff;margin:0}
    .__tso_sub__{font-size:13px;color:rgba(226,232,240,.65);margin-top:6px}
    .__tso_close__{width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,.08);border:none;color:#fff;font-size:22px;cursor:pointer;flex-shrink:0;transition:background 150ms}
    .__tso_close__:hover{background:rgba(255,255,255,.15)}
    .__tso_status__{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;font-size:13px;margin-bottom:8px}
    .__tso_status__.ok{background:rgba(34,197,94,.14);color:#bbf7d0}
    .__tso_status__.warn{background:rgba(251,191,36,.14);color:#fde68a}
    .__tso_sdot__{width:7px;height:7px;border-radius:999px;background:currentColor}
    .__tso_section__{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:14px;margin-bottom:10px;position:relative;z-index:1}
    .__tso_section_label__{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:rgba(226,232,240,.45);margin-bottom:10px}
    .__tso_pgrid__{display:grid;gap:8px}
    .__tso_pcard__{display:flex;align-items:center;gap:12px;width:100%;padding:13px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.06);color:#fff;text-align:left;cursor:pointer;transition:background 140ms,border-color 140ms,transform 140ms}
    .__tso_pcard__:hover{transform:translateY(-1px)}
    .__tso_pdot__{width:11px;height:11px;border-radius:999px;flex-shrink:0}
    .__tso_pinfo__{display:flex;flex-direction:column;gap:2px}
    .__tso_pname__{font-size:14px;font-weight:600}
    .__tso_pmail__{font-size:11px;color:rgba(226,232,240,.6)}
    .__tso_footer__{display:flex;gap:8px;justify-content:flex-end;position:relative;z-index:1}
    .__tso_btn_s__{padding:10px 14px;border-radius:12px;border:none;cursor:pointer;font-weight:600;font-size:13px;background:rgba(255,255,255,.08);color:#e2e8f0;transition:background 150ms}
    .__tso_btn_s__:hover{background:rgba(255,255,255,.14)}

    /* ── Inline Trigger Button neben Eingabefeld ── */
    .__tso_trigger__{
      position:absolute;z-index:2147483646;
      display:flex;align-items:center;gap:6px;
      padding:5px 10px 5px 8px;
      background:linear-gradient(135deg,rgba(17,24,39,.96),rgba(30,20,50,.97));
      border:1px solid rgba(124,58,237,.55);
      border-radius:999px;
      color:#d8b4fe;font-size:12px;font-weight:600;
      cursor:pointer;
      box-shadow:0 4px 20px rgba(124,58,237,.35);
      transition:transform 150ms,box-shadow 150ms,border-color 150ms;
      font-family:Inter,ui-sans-serif,system-ui,sans-serif;
      white-space:nowrap;
      pointer-events:auto;
    }
    .__tso_trigger__:hover{transform:translateY(-1px);box-shadow:0 6px 26px rgba(124,58,237,.5);border-color:rgba(124,58,237,.8)}
    .__tso_trigger_dot__{width:8px;height:8px;border-radius:999px;background:linear-gradient(135deg,#a855f7,#06b6d4);box-shadow:0 0 8px #a855f7}

    .__tso_toast__{position:fixed;bottom:20px;left:50%;transform:translateX(-50%) translateY(10px);background:#22c55e;color:#052e16;padding:10px 20px;border-radius:999px;font-size:13px;font-weight:700;opacity:0;transition:all 280ms;pointer-events:none;z-index:2147483647}
    .__tso_toast__.show{opacity:1;transform:translateX(-50%) translateY(0)}
    @media(max-width:600px){#__tso_panel__{top:auto;bottom:16px;right:12px;left:12px;width:auto;max-height:80vh}}
  `;

  let state = { visible: false, profiles: {}, detected: false };
  const trackedInputs = new WeakSet();

  // ─── Felderkennung ───────────────────────────────────────────────────────────
  function classifyInput(input) {
    const all = [
      input.name, input.id, input.placeholder, input.autocomplete,
      input.getAttribute('aria-label'), input.getAttribute('aria-placeholder'),
      input.title, input.getAttribute('inputmode'),
      getLabelText(input), getSiblingText(input)
    ].join(' ').toLowerCase();

    if (input.type === 'password') return 'password';
    if (input.getAttribute('inputmode') === 'email') return 'email';
    if (input.autocomplete === 'email') return 'email';
    if (input.autocomplete === 'username') return 'username';
    if (/new-password|current-password/.test(input.autocomplete)) return 'password';
    if (/email|e-mail|mail/i.test(all)) return 'email';
    if (/password|passwort|pass|pwd/i.test(all)) return 'password';
    if (/username|benutzername|handle|nickname/i.test(all)) return 'username';
    if (/\bname\b|vorname|display/i.test(all)) return 'name';
    return 'unknown';
  }

  function getLabelText(input) {
    if (input.id) { const l = document.querySelector(`label[for="${CSS.escape(input.id)}"]`); if (l) return l.innerText||''; }
    const p = input.closest('label'); if (p) return p.innerText||'';
    const lb = input.getAttribute('aria-labelledby'); if (lb) { const e = document.getElementById(lb); if (e) return e.innerText||''; }
    return '';
  }
  function getSiblingText(input) { return input.parentElement?.innerText||''; }

  function isLoginField(input) {
    if (['hidden','submit','button','checkbox','radio','file','image'].includes(input.type)) return false;
    if (input.offsetParent === null) return false; // unsichtbar
    const role = classifyInput(input);
    return ['email','password','username'].includes(role);
  }

  // ─── Trigger Button positionieren ───────────────────────────────────────────
  function placeTrigger(input) {
    const existing = document.querySelector(`.__tso_trigger__[data-for="${input.__tsoUID}"]`);
    if (existing) { positionTrigger(existing, input); return; }

    const btn = document.createElement('button');
    btn.className = '__tso_trigger__';
    btn.dataset.for = input.__tsoUID;
    btn.innerHTML = `<div class="__tso_trigger_dot__"></div> Trash Signup`;
    btn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setVisible(true);
    });
    document.body.appendChild(btn);
    positionTrigger(btn, input);
  }

  function positionTrigger(btn, input) {
    const rect = input.getBoundingClientRect();
    const scrollY = window.scrollY;
    const scrollX = window.scrollX;
    // Position: rechts neben dem Feld, vertikal zentriert
    btn.style.top  = `${rect.top  + scrollY + (rect.height / 2) - 14}px`;
    btn.style.left = `${rect.right + scrollX + 8}px`;
    // Falls rechts kein Platz: unterhalb
    if (rect.right + 140 > window.innerWidth) {
      btn.style.left = `${rect.left + scrollX}px`;
      btn.style.top  = `${rect.bottom + scrollY + 4}px`;
    }
  }

  function removeAllTriggers() {
    document.querySelectorAll('.__tso_trigger__').forEach(b => b.remove());
  }

  let triggerTimeout = null;
  function attachTriggerToField(input) {
    if (trackedInputs.has(input)) return;
    if (!isLoginField(input)) return;
    trackedInputs.add(input);

    if (!input.__tsoUID) input.__tsoUID = `tso_${Math.random().toString(36).slice(2)}`;

    input.addEventListener('focus', () => {
      clearTimeout(triggerTimeout);
      placeTrigger(input);
    });
    input.addEventListener('blur', () => {
      triggerTimeout = setTimeout(removeAllTriggers, 200);
    });
  }

  function scanAndAttach() {
    document.querySelectorAll('input').forEach(attachTriggerToField);

    // Auch Erkennung für das Haupt-Overlay
    let best = 0;
    for (const form of document.querySelectorAll('form')) {
      let s = 0;
      for (const i of form.querySelectorAll('input')) {
        if (i.type === 'password' || i.getAttribute('inputmode') === 'email') s += 3;
        const k = [i.name,i.id,i.placeholder,i.autocomplete,i.getAttribute('aria-label')].join(' ');
        if (/email|mail/i.test(k)) s += 3;
      }
      const t = (form.innerText||'').toLowerCase();
      if (/sign up|signup|register|create account|konto erstellen|registrieren/.test(t)) s += 4;
      if (s > best) best = s;
    }
    state.detected = best >= 3;
  }

  // ─── Overlay ─────────────────────────────────────────────────────────────────
  function inject() {
    if (document.getElementById('__tso_overlay__')) return;
    const style = document.createElement('style');
    style.id = '__tso_style__';
    style.textContent = CSS;
    document.head.appendChild(style);
    const root = document.createElement('div');
    root.id = '__tso_overlay__';
    document.body.appendChild(root);
    render();
  }

  function render() {
    const root = document.getElementById('__tso_overlay__');
    if (!root) return;
    root.className = state.visible ? 'visible' : '';
    const cards = Object.entries(state.profiles).map(([key, p]) => `
      <button class="__tso_pcard__" data-profile="${key}">
        <div class="__tso_pdot__" style="background:${p.color};box-shadow:0 0 12px ${p.color}60"></div>
        <div class="__tso_pinfo__">
          <div class="__tso_pname__">${p.label}</div>
          <div class="__tso_pmail__">${p.email}</div>
        </div>
      </button>`).join('');

    root.innerHTML = `
      <div id="__tso_backdrop__"></div>
      <div id="__tso_panel__">
        <div class="__tso_glow__"></div>
        <div class="__tso_header__">
          <div>
            <div class="__tso_eyebrow__">Signup Overlay</div>
            <h2 class="__tso_h2__">Profil wählen</h2>
            <p class="__tso_sub__">Klick auf ein Profil füllt die Felder aus.</p>
          </div>
          <button class="__tso_close__" id="__tso_closeBtn__">×</button>
        </div>
        <div class="__tso_section__">
          <div class="__tso_status__ ${state.detected ? 'ok' : 'warn'}">
            <div class="__tso_sdot__"></div>
            <span>${state.detected ? 'Registrierungsformular erkannt' : 'Eingabefeld erkannt — trotzdem füllbar'}</span>
          </div>
        </div>
        <div class="__tso_section__">
          <div class="__tso_section_label__">Profile</div>
          <div class="__tso_pgrid__">${cards}</div>
        </div>
        <div class="__tso_footer__">
          <button class="__tso_btn_s__" id="__tso_scanBtn__">🔍 Neu scannen</button>
          <button class="__tso_btn_s__" id="__tso_closeBtn2__">Schließen</button>
        </div>
      </div>`;

    root.querySelector('#__tso_closeBtn__')?.addEventListener('click',  () => setVisible(false));
    root.querySelector('#__tso_closeBtn2__')?.addEventListener('click', () => setVisible(false));
    root.querySelector('#__tso_scanBtn__')?.addEventListener('click', scanAndAttach);
    document.getElementById('__tso_backdrop__')?.addEventListener('click', () => setVisible(false));
    root.querySelectorAll('[data-profile]').forEach(btn =>
      btn.addEventListener('click', () => fillProfile(btn.dataset.profile))
    );
  }

  function setVisible(v) { state.visible = v; render(); }

  function fillProfile(key) {
    const p = state.profiles[key];
    if (!p) return;
    const inputs = [...document.querySelectorAll('input')].filter(i =>
      !['hidden','submit','button','checkbox','radio','file','image'].includes(i.type) && i.offsetParent !== null
    );
    let filled = 0;
    for (const input of inputs) {
      const role = classifyInput(input);
      let val = null;
      if (role === 'email')              val = p.email;
      if (role === 'password')           val = p.password;
      if (role === 'username' || role === 'name') val = p.displayName;
      if (val !== null) {
        const ns = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
        ns ? ns.call(input, val) : (input.value = val);
        input.dispatchEvent(new Event('input',  { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        input.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true }));
        input.dispatchEvent(new KeyboardEvent('keyup',   { bubbles: true }));
        filled++;
      }
    }
    showToast(`${p.label}: ${filled} Felder ausgefüllt! ✓`);
    setVisible(false);
  }

  function showToast(msg) {
    let t = document.getElementById('__tso_toast__');
    if (!t) { t = document.createElement('div'); t.id = '__tso_toast__'; t.className = '__tso_toast__'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2400);
  }

  window.addEventListener('TSO_OPEN', () => setVisible(true));

  async function load() {
    const data = await chrome.storage.local.get(['profiles','settings']);
    state.profiles = data.profiles || {};
    inject();
    scanAndAttach();
  }

  load();

  // SPA: Mutation Observer für dynamisch geladene Formulare (Meta, Discord, etc.)
  const observer = new MutationObserver(() => {
    clearTimeout(window.__tsoMutTimer);
    window.__tsoMutTimer = setTimeout(scanAndAttach, 400);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  // Scroll/Resize: Trigger-Position aktualisieren
  window.addEventListener('scroll', () => {
    document.querySelectorAll('input').forEach(input => {
      if (!input.__tsoUID) return;
      const btn = document.querySelector(`.__tso_trigger__[data-for="${input.__tsoUID}"]`);
      if (btn) positionTrigger(btn, input);
    });
  }, { passive: true });

})();
