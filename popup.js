let profiles = {};
let activeTab = null;

async function init() {
  const data = await chrome.storage.local.get(['profiles']);
  profiles = data.profiles || {};
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTab = tab;
  renderProfiles();
  await checkPage();
}

function renderProfiles() {
  const grid = document.getElementById('profileGrid');
  grid.innerHTML = '';
  for (const [key, p] of Object.entries(profiles)) {
    const btn = document.createElement('button');
    btn.className = 'profile-btn';
    btn.innerHTML = `
      <div class="pdot" style="background:${p.color};box-shadow:0 0 10px ${p.color}"></div>
      <div class="pinfo"><div class="pname">${p.label}</div><div class="pmail">${p.email}</div></div>
      <span class="fill-status" id="status-${key}">✓ gefüllt</span>
    `;
    btn.addEventListener('click', () => fillProfile(key));
    grid.appendChild(btn);
  }
}

async function checkPage() {
  if (!activeTab?.url || activeTab.url.startsWith('chrome') || activeTab.url.startsWith('opera')) {
    setStatus('warn', 'Keine Webseite aktiv'); return;
  }
  try {
    const result = await chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      func: () => {
        const forms = document.querySelectorAll('form');
        let best = 0;
        for (const form of forms) {
          let s = 0;
          for (const i of form.querySelectorAll('input')) {
            if (i.type === 'password' || i.getAttribute('inputmode') === 'email') s += 3;
            const k = `${i.name||''} ${i.id||''} ${i.placeholder||''} ${i.autocomplete||''} ${i.getAttribute('aria-label')||''}`;
            if (/email|mail/i.test(k)) s += 3;
          }
          const t = (form.innerText||'').toLowerCase();
          if (/sign up|signup|register|create account|konto erstellen|registrieren/.test(t)) s += 4;
          if (s > best) best = s;
        }
        return best;
      }
    });
    const score = result?.[0]?.result || 0;
    if (score >= 4) setStatus('ok', 'Registrierungsformular erkannt!');
    else if (score >= 2) setStatus('warn', 'Formular gefunden (evtl. Login)');
    else setStatus('warn', 'Kein Registrierungsformular erkannt');
  } catch(e) { setStatus('warn', 'Seite kann nicht analysiert werden'); }
}

function setStatus(type, text) {
  document.getElementById('statusDot').className = `dot ${type}`;
  document.getElementById('statusText').textContent = text;
}

async function fillProfile(key) {
  const profile = profiles[key];
  if (!profile || !activeTab) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      func: (p) => {
        function classify(input) {
          const all = [input.name, input.id, input.placeholder, input.autocomplete,
            input.getAttribute('aria-label'), input.getAttribute('aria-placeholder'),
            input.getAttribute('inputmode'), input.title,
            (input.closest('label') || input.parentElement)?.innerText || ''
          ].join(' ').toLowerCase();
          if (input.type === 'password') return 'password';
          if (input.getAttribute('inputmode') === 'email') return 'email';
          if (/autocomplete/.test(input.autocomplete) && input.autocomplete === 'email') return 'email';
          if (/email|e-mail|mail/i.test(all)) return 'email';
          if (/password|passwort|pass|pwd/i.test(all)) return 'password';
          if (/username|benutzername|handle|nickname/i.test(all)) return 'username';
          if (/\bname\b|vorname|nachname/i.test(all)) return 'name';
          return 'unknown';
        }
        const inputs = [...document.querySelectorAll('input')].filter(i =>
          !['hidden','submit','button','checkbox','radio','file','image'].includes(i.type) &&
          i.offsetParent !== null
        );
        let filled = 0;
        for (const input of inputs) {
          const role = classify(input);
          let val = null;
          if (role === 'email') val = p.email;
          if (role === 'password') val = p.password;
          if (role === 'username' || role === 'name') val = p.displayName;
          if (val !== null) {
            const ns = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
            ns ? ns.call(input, val) : (input.value = val);
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            filled++;
          }
        }
        return filled;
      },
      args: [profile]
    });
    document.getElementById(`status-${key}`)?.style.setProperty('display','block');
    showToast(`${profile.label} ausgefüllt!`);
  } catch(e) { showToast('Fehler: Seite nicht erreichbar'); }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

document.getElementById('openOverlay').addEventListener('click', async () => {
  if (!activeTab) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      func: () => window.dispatchEvent(new CustomEvent('TSO_OPEN'))
    });
    window.close();
  } catch(e) {}
});

init();
