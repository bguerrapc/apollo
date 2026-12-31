'use strict';
/* Google Drive, kept apart from the rest of the app. The song library only sees { mode, find, get, pick }.
   It reads the one file the learner chooses, and never changes anything in Drive.
   Two ways in: Google's own file chooser on Apollo's site, or the learner's Drive connector when Apollo runs inside Claude. */
window.ApolloDrive = (() => {
  const SERVER = 'Google Drive', DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', DOC = 'application/vnd.google-apps.document';
  const fail = code => Object.assign(new Error(code), { code }), host = () => window.claude && claude.use ? claude.use('mcp') : null;
  /** What went wrong, in the few kinds the page explains. */
  const kind = e => ({ needs_reauth: 'auth', consent_required: 'auth', not_granted: 'auth', approval_required: 'auth', blocked_by_policy: 'blocked', server_not_connected: 'connect', selection_required: 'connect', server_not_found: 'connect', response_too_large: 'large', tool_error: 'gone' })[e && e.code] || (e && ['auth', 'blocked', 'connect', 'gone', 'large', 'type', 'cancel', 'setup'].includes(e.code) ? e.code : 'offline');
  const mode = () => window.claude && claude.use ? 'connector' : window.APOLLO_CONFIG && APOLLO_CONFIG.google.clientId && APOLLO_CONFIG.google.apiKey ? 'chooser' : 'setup';
  const native = m => /^application\/vnd\.google-apps\./.test(m), nameFor = (name, mime) => mime === DOC && !/\.docx$/i.test(name) ? name + '.docx' : name;

  /** Files whose name contains these words. Only names are looked at, and only when asked. */
  async function find(words) {
    const mcp = await host(); if (!mcp) throw fail('connect');
    const safe = words.replace(/['\\]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 6); if (!safe.length) return [];
    try {
      const r = await mcp.callTool(SERVER, 'search_files', { query: safe.map(w => `title contains '${w}'`).join(' and '), pageSize: 20, excludeContentSnippets: true }), files = (r.payload && r.payload.files) || [];
      return files.filter(f => f && f.id && !/folder|shortcut/.test(f.mimeType || '')).map(f => ({ id: f.id, name: String(f.title || ''), mime: f.mimeType || '', modified: f.modifiedTime || '', url: /^https:\/\//.test(f.viewUrl || '') ? f.viewUrl : '' }));
    } catch (e) { throw fail(kind(e)); }
  }
  const bytesOf = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '')), c => c.charCodeAt(0)).buffer;
  async function get(f) {
    if (native(f.mime) && f.mime !== DOC) throw fail('type');
    const mcp = await host(); if (!mcp) throw fail('connect');
    try {
      const r = await mcp.callTool(SERVER, 'download_file_content', { fileId: f.id, ...(f.mime === DOC ? { exportMimeType: DOCX } : {}) }), p = r.payload || {}, blob = (r.content || []).map(c => c.resource && c.resource.blob).find(Boolean);
      const data = blob || (typeof p.content === 'string' && /^[\w+/=\s-]*$/.test(p.content) ? p.content : null); if (!data) throw fail('gone');
      return { ...f, name: nameFor(f.name, f.mime), bytes: bytesOf(data) };
    } catch (e) { throw fail(kind(e)); }
  }
  /** Google's sign-in cannot open in this page, which is closed off so that the scan reader can use several processor cores. A small page of Apollo's own does it and hands the file over. */
  function pick(lang) {
    if (mode() !== 'chooser') return Promise.reject(fail('setup'));
    return new Promise((ok, no) => {
      const line = new BroadcastChannel('apollo-drive'), id = Math.random().toString(36).slice(2), url = `drive.html?lang=${lang}&id=${id}`; let wait = setTimeout(() => end(() => no(fail('cancel'))), 6e5);
      const end = f => { clearTimeout(wait); line.close(); f(); };
      line.onmessage = ({ data: d }) => { if (!d || d.id !== id) return; if (d.file) end(() => ok({ ...d.file, name: nameFor(d.file.name, d.file.mime) })); else end(() => no(fail(d.code || 'cancel'))); };
      if (!window.open(url, '_blank', 'popup,width=760,height=640') && matchMedia('(display-mode: standalone)').matches) location.assign(url);
    });
  }
  return { mode, find, get, pick, kind };
})();
