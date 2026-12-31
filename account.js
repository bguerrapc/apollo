'use strict';
/* The learner's own copy of everything, one file in the root of their Google Drive.
   After the sign-in it is found and opened; on the way out, "Save your progress?" writes it back and saves the same file on the device.
   The app never writes to Drive without a yes. */
{
  const { $, el } = Apolo, API = 'https://www.googleapis.com/drive/v3/', UP = 'https://www.googleapis.com/upload/drive/v3/files', FILE = 'Apollo backup.json', FIELDS = 'id,name,md5Checksum,modifiedTime';
  const T = {
    en: {
      leave: 'Save and leave', signIn: 'Sign in', opening: 'Opening your progress', wait: 'Looking for your file in Google Drive.', getting: 'Getting your sheet music, chords and progress.',
      opened: d => `Your progress from ${d} is open.`, joined: 'Your saved progress was joined with what was on this device. Save it so your other devices get it too.', fresh: 'There is no Apollo file in your Drive yet. Apollo creates it the first time you save.', pending: 'Changes from last time are not in your Drive yet.', saveNow: 'Save now', hide: 'Close',
      offT: 'Google Drive did not answer', off: 'You can go on with what is on this device. Nothing is lost.', retry: 'Try again', goOn: 'Go on',
      badT: 'The file in your Drive cannot be read', bad: 'It may be damaged. Apollo leaves it as it is, and your next save makes a new file.',
      otherT: 'This device has another person’s work', other: n => `${n || 'Someone else'} has changes here that were never saved to their Drive. Save them as a file for that person before you go on.`, otherGo: 'Save their file and go on', cancel: 'Cancel',
      askT: 'Save your progress?', ask: 'Yes saves one file with all your sheet music, chords and progress in your Google Drive, and a copy on this device.', clean: 'Everything is already in your Google Drive. Yes saves it again, with a copy on this device.', yes: 'Yes, save', no: 'No', stay: 'Keep practising', shared: 'This is a shared device: remove my work from it when I leave',
      sure: 'Changes since your last save will be deleted. Press No again to leave without them.', saving: 'Saving', savingText: 'Keep Apollo open for a moment.', savedT: 'Saved', saved: 'Your progress is in your Google Drive, in “Apollo backup.json”, and as a file on this device. You can close Apollo now.', noFile: 'Your progress is in your Google Drive, in “Apollo backup.json”. The copy on this device was not saved. You can close Apollo now.', large: n => `Too large for the file, so keep your own copy: ${n}.`, byeT: 'See you soon', bye: 'Nothing was saved to your Drive. Your latest changes are still on this device. You can close Apollo now.', byeGone: 'Your work was removed from this device. You can close Apollo now.', back: 'Back to sign-in',
      failT: 'Not saved to Google Drive', fail: 'Google Drive did not answer. Your changes are still on this device, and Apollo saved a file there too.', full: 'Your Google Drive is full. Free some space and try again. Your changes are still on this device, and Apollo saved a file there too.'
    },
    pt: {
      leave: 'Salvar e sair', signIn: 'Entrar', opening: 'Abrindo seu progresso', wait: 'Procurando seu arquivo no Google Drive.', getting: 'Trazendo suas partituras, acordes e progresso.',
      opened: d => `Seu progresso de ${d} está aberto.`, joined: 'Seu progresso salvo foi reunido com o que estava neste aparelho. Salve para que seus outros aparelhos também recebam.', fresh: 'Ainda não há um arquivo do Apollo no seu Drive. O Apollo cria um quando você salvar pela primeira vez.', pending: 'As mudanças da última vez ainda não estão no seu Drive.', saveNow: 'Salvar agora', hide: 'Fechar',
      offT: 'O Google Drive não respondeu', off: 'Você pode continuar com o que está neste aparelho. Nada se perde.', retry: 'Tentar de novo', goOn: 'Continuar',
      badT: 'Não foi possível ler o arquivo do seu Drive', bad: 'Ele pode estar danificado. O Apollo não mexe nele, e na próxima vez que você salvar um novo arquivo será criado.',
      otherT: 'Este aparelho tem o trabalho de outra pessoa', other: n => `${n || 'Outra pessoa'} tem mudanças aqui que nunca foram salvas no Drive dela. Salve-as em um arquivo para essa pessoa antes de continuar.`, otherGo: 'Salvar o arquivo dela e continuar', cancel: 'Cancelar',
      askT: 'Salvar seu progresso?', ask: 'Sim salva um arquivo com todas as suas partituras, acordes e progresso no seu Google Drive, e uma cópia neste aparelho.', clean: 'Tudo já está no seu Google Drive. Sim salva de novo, com uma cópia neste aparelho.', yes: 'Sim, salvar', no: 'Não', stay: 'Continuar praticando', shared: 'Este aparelho é compartilhado: remover meu trabalho dele quando eu sair',
      sure: 'As mudanças feitas desde a última vez que você salvou serão apagadas. Aperte Não de novo para sair sem elas.', saving: 'Salvando', savingText: 'Deixe o Apollo aberto por um momento.', savedT: 'Salvo', saved: 'Seu progresso está no seu Google Drive, em “Apollo backup.json”, e em um arquivo neste aparelho. Você já pode fechar o Apollo.', noFile: 'Seu progresso está no seu Google Drive, em “Apollo backup.json”. A cópia neste aparelho não foi salva. Você já pode fechar o Apollo.', large: n => `Grande demais para o arquivo, então guarde sua própria cópia: ${n}.`, byeT: 'Até logo', bye: 'Nada foi salvo no seu Drive. Suas últimas mudanças continuam neste aparelho. Você já pode fechar o Apollo.', byeGone: 'Seu trabalho foi removido deste aparelho. Você já pode fechar o Apollo.', back: 'Voltar para a entrada',
      failT: 'Não foi salvo no Google Drive', fail: 'O Google Drive não respondeu. Suas mudanças continuam neste aparelho, e o Apollo também salvou um arquivo nele.', full: 'Seu Google Drive está cheio. Libere espaço e tente de novo. Suas mudanças continuam neste aparelho, e o Apollo também salvou um arquivo nele.'
    }
  };
  const t = () => T[Apolo.lang], tab = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch { /* storage is off */ } } };
  const own = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* storage is off */ } } };
  const json = s => { try { return JSON.parse(s); } catch { return null; } };
  // Whose work is on this device: { id, name, email, sum }. `sum` is the fingerprint of the file in Drive that this device last opened or wrote.
  const account = () => json(own.get('apolo-account')), keepAccount = a => own.set('apolo-account', a && JSON.stringify(a)), dirty = () => own.get('apolo-dirty');
  const inside = () => window.APOLLO_LOGIN && tab.get('apolo-in') === 'google', pass = () => { const p = json(tab.get('apolo-pass')); return p && p.until > Date.now() ? p.token : ''; };
  const fail = code => Object.assign(new Error(code), { code });
  let leaving = false, busy = false;
  const again = () => { leaving = true; tab.set('apolo-then', 'save'); location.replace('login.html?again=1'); };

  // ---------- Drive ----------
  async function call(url, o = {}) {
    const token = pass(); if (!token) throw fail('auth'); let r;
    try { r = await fetch(url, { ...o, headers: { ...o.headers, Authorization: 'Bearer ' + token } }); } catch { throw fail('off'); }
    if (r.ok) return r; if (r.status === 401) { tab.set('apolo-pass', null); throw fail('auth'); }
    throw fail(r.status === 403 && /storageQuota/.test(await r.text().catch(() => '')) ? 'full' : r.status === 404 ? 'gone' : 'off');
  }
  const who = async () => { const { user = {} } = await (await call(API + 'about?fields=user(displayName,emailAddress,permissionId)')).json(); if (!user.permissionId) throw fail('off'); return { id: user.permissionId, name: user.displayName || '', email: user.emailAddress || '' }; };
  /** Apollo's file in this Drive, wherever it was moved and whatever it is called now. The mark on it is only visible to Apollo. */
  const find = async () => { const q = "appProperties has { key='apollo' and value='progress' } and trashed=false"; return ((await (await call(`${API}files?spaces=drive&orderBy=modifiedTime%20desc&pageSize=10&fields=files(${FIELDS})&q=${encodeURIComponent(q)}`)).json()).files || [])[0] || null; };
  const fetchText = async f => (await call(`${API}files/${encodeURIComponent(f.id)}?alt=media`)).text();
  /** Writes the file whole. Without an id it is created in the root, "My Drive". */
  async function write(id, blob) {
    const start = await call(`${UP}${id ? '/' + encodeURIComponent(id) : ''}?uploadType=resumable&fields=${FIELDS}`, { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'application/json' }, body: JSON.stringify(id ? {} : { name: FILE, mimeType: 'application/json', appProperties: { apollo: 'progress' } }) });
    const to = start.headers.get('Location'); if (!to || !/^https:\/\/www\.googleapis\.com\//.test(to)) throw fail('off'); return (await call(to, { method: 'PUT', body: blob })).json();
  }

  // ---------- the question and the messages ----------
  const box = $('account-box'); let redraw = null;
  function ask(draw) { redraw = () => { const { title, text, buttons = [], shared = false } = draw(); $('account-title').textContent = title; $('account-text').textContent = text; $('account-shared').hidden = !shared; $('account-shared').querySelector('span').textContent = t().shared; $('account-do').replaceChildren(...buttons.map(([label, f, main]) => { const b = el('button', main ? 'main' : '', label); b.onclick = f; return b; })); }; redraw(); if (!box.open) box.showModal(); }
  const close = () => { redraw = null; if (box.open) box.close(); }, choice = make => new Promise(done => ask(() => make(v => done(v))));
  let closable = null; box.addEventListener('cancel', e => { e.preventDefault(); if (closable) closable(); });
  let noteNow = null; function note(f, save) { noteNow = f && [f, save]; const n = $('account-note'); n.hidden = !f; if (!f) return; n.querySelector('p').textContent = f(); const b = n.querySelector('button'); b.textContent = save ? t().saveNow : t().hide; b.onclick = save ? leave : () => note(null); }
  function button() { const b = $('account'); b.hidden = !window.APOLLO_LOGIN; b.textContent = inside() ? t().leave : t().signIn; b.onclick = inside() ? leave : () => { leaving = true; location.assign('login.html'); }; }

  // ---------- opening ----------
  /** Puts d in the place of what is here. If that fails, what was here comes back. */
  async function replace(d) { const before = await Apolo.makeBackup(); try { await Apolo.clearWork(); await Apolo.openBackup(d); } catch (e) { await Apolo.clearWork(); await Apolo.openBackup(Apolo.readBackup(before.text)); throw e; } }
  async function open() {
    ask(() => ({ title: t().opening, text: t().wait }));
    const me = await who(), had = account(); let mine = had && had.id === me.id;
    if (had && !mine) {
      if (dirty()) { if (!await choice(done => ({ title: t().otherT, text: t().other(had.name), buttons: [[t().otherGo, () => done(true), true], [t().cancel, () => done(false)]] }))) { tab.set('apolo-in', null); tab.set('apolo-pass', null); tab.set('apolo-then', null); leaving = true; location.replace('login.html'); return new Promise(() => {}); } await Apolo.saveFile(Apolo.backupName(), (await Apolo.makeBackup()).text); }
      ask(() => ({ title: t().opening, text: t().wait }));
    }
    const f = await find(), other = had && !mine; let d = null, bad = false;
    if (f && !(mine && had.sum && f.md5Checksum === had.sum)) { ask(() => ({ title: t().opening, text: t().getting })); const text = await fetchText(f); try { d = Apolo.readBackup(text); } catch { bad = true; } }
    // Only from here on does anything on this device change.
    if (other) { await Apolo.quietly(Apolo.clearWork); own.set('apolo-dirty', null); keepAccount(null); }
    const some = await Apolo.anyWork(), unsaved = mine ? !!dirty() : some;
    try { if (d) await Apolo.quietly(() => unsaved ? Apolo.openBackup(d) : replace(d)); } catch (e) { console.error(e); bad = true; }
    keepAccount({ ...me, sum: f && !bad ? f.md5Checksum || '' : '', ...(bad ? { skip: f.id } : {}) });
    if (unsaved || (!f || bad) && some) { if (!dirty()) Apolo.changed(); } else own.set('apolo-dirty', null);
    tab.set('apolo-then', null);
    if (bad) { await choice(done => ({ title: t().badT, text: t().bad, buttons: [[t().goOn, done, true]] })); note(null); }
    else if (!f) note(() => t().fresh, some); else if (d && unsaved) note(() => t().joined, true); else if (d) { const when = new Date(f.modifiedTime); note(() => t().opened(when.toLocaleString(Apolo.lang === 'pt' ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }))); } else if (unsaved) note(() => t().pending, true);
    close();
  }
  async function start() {
    for (;;) {
      try { await open(); return; } catch (e) {
        console.error(e); if (e.code === 'auth') { leaving = true; tab.set('apolo-in', null); location.replace('login.html'); return; }
        if (!await choice(done => ({ title: t().offT, text: t().off, buttons: [[t().retry, () => done(true), true], [t().goOn, () => done(false)]] }))) { tab.set('apolo-in', 'guest'); tab.set('apolo-then', null); close(); button(); return; }
      }
    }
  }

  // ---------- leaving ----------
  /** Saves to Drive. If another device saved in the meantime, its work is joined in first. */
  async function save() {
    const me = account(), f = await find(), skip = f && me.skip === f.id; let bad = skip;
    if (f && !skip && f.md5Checksum !== me.sum) { let d = null; const text = await fetchText(f); try { d = Apolo.readBackup(text); } catch { bad = true; } if (d) await Apolo.quietly(() => Apolo.openBackup(d)); }
    const mark = dirty(), made = await Apolo.makeBackup(), blob = new Blob([made.text], { type: 'application/json' });
    const now = await write(f && !bad ? f.id : null, blob); keepAccount({ id: me.id, name: me.name, email: me.email, sum: now.md5Checksum || '' }); if (dirty() === mark) own.set('apolo-dirty', null);
    return { blob, left: made.left };
  }
  const signOut = () => { leaving = true; for (const k of ['apolo-in', 'apolo-pass', 'apolo-then']) tab.set(k, null); }, wipe = async () => { await Apolo.quietly(Apolo.clearWork); own.set('apolo-dirty', null); keepAccount(null); };
  const bye = (title, text) => { closable = null; note(null); ask(() => ({ title: title(), text: text(), buttons: [[t().back, () => location.replace('login.html'), true]] })); };
  const file = async blob => { try { await Apolo.saveFile(Apolo.backupName(), blob); return true; } catch { return false; } };
  async function yes(shared) {
    if (busy) return; if (!pass()) { again(); return; } busy = true; closable = null; Apolo.leave.practice(); ask(() => ({ title: t().saving, text: t().savingText }));
    try {
      const { blob, left } = await save(), ok = await file(blob); if (shared) await wipe(); signOut(); bye(() => t().savedT, () => (ok ? t().saved : t().noFile) + (left.length ? ' ' + t().large(left.join(', ')) : ''));
    } catch (e) {
      console.error(e); if (e.code === 'auth') { again(); return; }
      await file(new Blob([(await Apolo.makeBackup()).text], { type: 'application/json' })); closable = close; ask(() => ({ title: t().failT, text: e.code === 'full' ? t().full : t().fail, buttons: [[t().retry, () => yes(shared), true], [t().stay, close]] }));
    } finally { busy = false; }
  }
  /** "Save your progress?" */
  function leave() {
    if (busy || box.open) return; const tick = $('account-shared').querySelector('input'); tick.checked = false; let sure = false; closable = close;
    ask(() => ({
      title: t().askT, text: sure ? t().sure : dirty() ? t().ask : t().clean, shared: true,
      buttons: [[t().yes, () => yes(tick.checked), true], [t().no, async () => { if (tick.checked && dirty() && !sure) { sure = true; redraw(); return; } const gone = tick.checked; if (gone) await wipe(); signOut(); bye(() => t().byeT, () => gone ? t().byeGone : t().bye); }], [t().stay, close]]
    }));
  }
  // The browser only allows its own standard warning when the page closes. Apollo's question is there if the person stays.
  addEventListener('beforeunload', e => { if (leaving || !inside() || !dirty()) return; e.preventDefault(); e.returnValue = true; setTimeout(leave, 300); });
  Apolo.langHooks.push(() => { button(); if (redraw) redraw(); if (noteNow) note(...noteNow); });
  button(); if (inside()) { const then = tab.get('apolo-then'); if (then === 'open') start(); else if (then === 'save') { tab.set('apolo-then', null); who().then(me => { if (account() && account().id === me.id) leave(); else { tab.set('apolo-then', 'open'); start(); } }, leave); } }
}
