/* Ocean Survival · network layer shared by the game (index.html) and the admin page (admin.html).
   Online: Firebase Realtime Database + Email/Password auth (project fairy-ocean).
   Offline fallback (no Firebase SDK, or ?local=1): a small database kept in localStorage and shared
   between tabs of the same browser through storage events, so the game still works and can be tested. */
(function () {
  const CFG = {
    apiKey: 'AIzaSyBAaPnp88WjctiGFq2pmhh6HOAhldhGwwA',
    authDomain: 'fairy-ocean.firebaseapp.com',
    databaseURL: 'https://fairy-ocean-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'fairy-ocean',
    storageBucket: 'fairy-ocean.firebasestorage.app',
    messagingSenderId: '666716081242',
    appId: '1:666716081242:web:9ad01b8af3c31ea72b5c63'
  };
  const wantLocal = /[?&]local=1/.test(location.search) || typeof firebase === 'undefined';
  const clone = v => v === undefined ? null : JSON.parse(JSON.stringify(v));
  const parts = p => p.split('/').filter(Boolean);

  // nickname → database key: lower case, no Vietnamese accents, letters/digits/underscore only
  function nickKey(n) {
    return String(n || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  }
  const mkEmail = key => key.replace(/_/g, '-') + '.' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36) + '@player.ocean-survival.app';
  const errText = e => {
    const c = (e && (e.code || e.message)) || String(e);
    if (/wrong-password|invalid-credential|invalid-login|INVALID_PASSWORD|bad-pin/i.test(c)) return 'Mã PIN không đúng';
    if (/user-not-found|no-user/i.test(c)) return 'Biệt danh chưa được đăng kí';
    if (/too-many-requests/i.test(c)) return 'Thử sai quá nhiều lần, hãy đợi vài phút rồi thử lại';
    if (/network|unavailable|offline/i.test(c)) return 'Không kết nối được máy chủ, hãy kiểm tra mạng';
    if (/permission|PERMISSION_DENIED/i.test(c)) return 'Không có quyền thực hiện thao tác này';
    if (/email-already|taken/i.test(c)) return 'Biệt danh đã có người sử dụng';
    if (/operation-not-allowed/i.test(c)) return 'Firebase chưa bật đăng nhập Email/Password';
    return c;
  };

  // ---------------- Firebase backend ----------------
  function firebaseBackend() {
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(CFG);
    const db = app.database(), auth = app.auth();
    let offset = 0; db.ref('.info/serverTimeOffset').on('value', s => { offset = s.val() || 0; });
    const ready = new Promise(res => { const u = auth.onAuthStateChanged(() => { u(); res(); }); });
    return {
      mode: 'firebase', ready,
      uid: () => auth.currentUser && auth.currentUser.uid,
      email: () => auth.currentUser && auth.currentUser.email,
      now: () => Date.now() + offset,
      get: p => db.ref(p).get().then(s => s.val()),
      set: (p, v) => db.ref(p).set(v),
      update: (p, v) => db.ref(p).update(v),
      remove: p => db.ref(p).remove(),
      push: (p, v) => { const r = db.ref(p).push(); return r.set(v).then(() => r.key); },
      on(p, cb) { const r = db.ref(p), f = s => cb(s.val()); r.on('value', f, e => console.warn('listen ' + p, e && e.code)); return () => r.off('value', f); },
      txn(p, fn) { return db.ref(p).transaction(fn).then(r => ({ committed: r.committed, val: r.snapshot.val() })); },
      onDisc(p, v) { const d = db.ref(p).onDisconnect(); return v === undefined ? d.remove() : d.set(v === 'TS' ? firebase.database.ServerValue.TIMESTAMP : v); },
      cancelDisc: p => db.ref(p).onDisconnect().cancel(),
      signIn: (e, pw) => auth.signInWithEmailAndPassword(e, pw).then(c => c.user.uid),
      signUp: (e, pw) => auth.createUserWithEmailAndPassword(e, pw).then(c => c.user.uid),
      signOut: () => auth.signOut(),
      deleteMe: () => auth.currentUser ? auth.currentUser.delete() : Promise.resolve(),
      // admin: make an account without signing the admin out (second app instance)
      async adminCreate(e, pw) {
        const sec = firebase.apps.find(a => a.name === 'adm2') || firebase.initializeApp(CFG, 'adm2');
        const c = await sec.auth().createUserWithEmailAndPassword(e, pw); const uid = c.user.uid; await sec.auth().signOut(); return uid;
      },
      goOffline: () => db.goOffline(), goOnline: () => db.goOnline()
    };
  }

  // ---------------- local backend (localStorage + storage events) ----------------
  function localBackend() {
    // stored in many localStorage keys (one per player / tree / message) so that two tabs writing
    // different things at the same moment never overwrite each other
    const PFX = 'os-db:', AKEY = 'os-auth'; // other tabs hear about changes through the storage event
    const depth = ks => ks[0] === 'inbox' || ks[0] === 'world' ? 3 : 2;
    const setIn = (o, ks, v) => { for (let i = 0; i < ks.length - 1; i++) { if (!o[ks[i]] || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]]; } o[ks[ks.length - 1]] = v; };
    let tree = load();
    function load() { const t = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k.startsWith(PFX)) continue; try { setIn(t, parts(k.slice(PFX.length)), JSON.parse(localStorage.getItem(k))); } catch (e) { } } return t; }
    const at = p => parts(p).reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), tree);
    const empty = v => v === null || v === undefined || (typeof v === 'object' && !Object.keys(v).length);
    function prune(o) { for (const k in o) if (o[k] && typeof o[k] === 'object') { prune(o[k]); if (!Object.keys(o[k]).length) delete o[k]; } }
    function writeAt(ks, v) {
      const d = depth(ks);
      if (ks.length >= d) {
        const bk = PFX + ks.slice(0, d).join('/'), rest = ks.slice(d); let b = null;
        if (rest.length) { try { b = JSON.parse(localStorage.getItem(bk)); } catch (e) { } if (!b || typeof b !== 'object') b = {};
          let o = b; for (let i = 0; i < rest.length - 1; i++) { if (!o[rest[i]] || typeof o[rest[i]] !== 'object') o[rest[i]] = {}; o = o[rest[i]]; }
          if (empty(v)) delete o[rest[rest.length - 1]]; else o[rest[rest.length - 1]] = v; prune(b); }
        else b = v;
        if (empty(b)) localStorage.removeItem(bk); else localStorage.setItem(bk, JSON.stringify(b));
      } else {
        const pre = PFX + ks.join('/'), kill = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k === pre || k.startsWith(pre + '/')) kill.push(k); } kill.forEach(k => localStorage.removeItem(k));
        if (v && typeof v === 'object') for (const k in v) writeAt(ks.concat(k), v[k]); else if (!empty(v)) localStorage.setItem(pre, JSON.stringify(v));
      }
    }
    function put(p, v) { writeAt(parts(p), clone(v)); }
    const L = [];
    const related = (a, b) => { const x = parts(a).join('/'), y = parts(b).join('/'); return !x || !y || x === y || x.startsWith(y + '/') || y.startsWith(x + '/'); };
    function fire(changed) { for (const l of L.slice()) if (changed.some(c => related(c, l.p))) { const v = clone(at(l.p)); const s = JSON.stringify(v); if (s !== l.last) { l.last = s; l.cb(v); } } }
    function commit(changed) { tree = load(); fire(changed); }
    addEventListener('storage', e => { if (e.key && e.key.startsWith(PFX)) { tree = load(); fire([e.key.slice(PFX.length)]); } });
    const disc = new Map();
    addEventListener('pagehide', () => { if (!disc.size) return; tree = load(); const ch = []; for (const [p, v] of disc) { put(p, v === undefined ? null : v === 'TS' ? Date.now() : v); ch.push(p); } commit(ch); });
    const accts = () => { try { return JSON.parse(localStorage.getItem(AKEY) || '{}'); } catch (e) { return {}; } };
    let cur = sessionStorage.getItem('os-local-uid');
    const later = v => new Promise(r => setTimeout(() => r(v), 0));
    return {
      mode: 'local', ready: Promise.resolve(),
      uid: () => cur, email: () => { const a = accts(); return Object.keys(a).find(k => a[k].uid === cur) || null; },
      now: () => Date.now(),
      get: p => { tree = load(); return later(clone(at(p))); },
      set: (p, v) => { tree = load(); put(p, v); commit([p]); return later(); },
      update: (p, v) => { tree = load(); const ch = []; for (const k in v) { put(p + '/' + k, v[k]); ch.push(p + '/' + k); } commit(ch); return later(); },
      remove: p => { tree = load(); put(p, null); commit([p]); return later(); },
      push: (p, v) => { const k = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); tree = load(); put(p + '/' + k, v); commit([p + '/' + k]); return later(k); },
      on(p, cb) { const l = { p, cb, last: undefined }; L.push(l); setTimeout(() => { tree = load(); const v = clone(at(p)); l.last = JSON.stringify(v); cb(v); }, 0); return () => { const i = L.indexOf(l); if (i >= 0) L.splice(i, 1); }; },
      txn(p, fn) { tree = load(); const nv = fn(clone(at(p))); if (nv === undefined) return later({ committed: false, val: clone(at(p)) }); put(p, nv); commit([p]); return later({ committed: true, val: clone(nv) }); },
      onDisc(p, v) { disc.set(p, v); return later(); },
      cancelDisc(p) { disc.delete(p); return later(); },
      signIn(e, pw) { const a = accts()[e]; if (!a) return Promise.reject({ code: 'auth/user-not-found' }); if (a.pw !== pw) return Promise.reject({ code: 'auth/wrong-password' }); cur = a.uid; sessionStorage.setItem('os-local-uid', cur); return later(cur); },
      signUp(e, pw) { const a = accts(); if (a[e]) return Promise.reject({ code: 'auth/email-already-in-use' }); const uid = 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); a[e] = { pw, uid }; localStorage.setItem(AKEY, JSON.stringify(a)); cur = uid; sessionStorage.setItem('os-local-uid', cur); return later(uid); },
      signOut() { cur = null; sessionStorage.removeItem('os-local-uid'); disc.clear(); return later(); },
      deleteMe() { const a = accts(); for (const k in a) if (a[k].uid === cur) delete a[k]; localStorage.setItem(AKEY, JSON.stringify(a)); cur = null; sessionStorage.removeItem('os-local-uid'); return later(); },
      adminCreate(e, pw) { const a = accts(); if (a[e]) return Promise.reject({ code: 'auth/email-already-in-use' }); const uid = 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); a[e] = { pw, uid }; localStorage.setItem(AKEY, JSON.stringify(a)); return later(uid); },
      goOffline() {}, goOnline() {}
    };
  }

  let NET;
  try { NET = wantLocal ? localBackend() : firebaseBackend(); } catch (e) { console.warn('Firebase init failed, using local mode', e); NET = localBackend(); }
  NET.nickKey = nickKey; NET.mkEmail = mkEmail; NET.errText = errText;
  NET.validNick = n => { n = String(n || '').trim(); const k = nickKey(n); if (n.length < 3 || n.length > 16) return 'Biệt danh dài từ 3 đến 16 kí tự'; if (k.length < 3) return 'Biệt danh cần ít nhất 3 chữ cái hoặc chữ số'; return ''; };
  NET.validPin = p => /^\d{6}$/.test(String(p || '')) ? '' : 'Mã PIN gồm đúng 6 chữ số';

  // ---------- accounts by nickname + 6-digit PIN ----------
  NET.register = async function (nick, pin, extra) {
    nick = String(nick).trim(); const key = nickKey(nick);
    const e1 = NET.validNick(nick) || NET.validPin(pin); if (e1) throw new Error(e1);
    if (await NET.get('nicks/' + key)) throw new Error('Biệt danh "' + nick + '" đã có người sử dụng, hãy chọn tên khác');
    const email = mkEmail(key);
    const uid = await NET.signUp(email, pin);
    try { await NET.set('nicks/' + key, { uid, email, nick }); }
    catch (e) { await NET.deleteMe().catch(() => {}); throw new Error('Biệt danh "' + nick + '" đã có người sử dụng, hãy chọn tên khác'); }
    const now = NET.now();
    const user = Object.assign({ nick, key, created: now, lastSeen: now }, extra || {});
    await NET.set('users/' + uid, user);
    return { uid, user };
  };
  NET.login = async function (nick, pin) {
    const key = nickKey(nick); const e1 = NET.validPin(pin); if (e1) throw new Error(e1);
    const n = await NET.get('nicks/' + key); if (!n) throw new Error('Biệt danh "' + String(nick).trim() + '" chưa được đăng kí');
    if (NET.uid() && NET.uid() !== n.uid) await NET.signOut();
    let uid; try { uid = await NET.signIn(n.email, String(pin)); } catch (e) { throw new Error(errText(e)); }
    const user = await NET.get('users/' + uid);
    if (!user) { await NET.signOut(); throw new Error('Tài khoản này đã bị xoá'); }
    if (user.banned) { await NET.signOut(); throw new Error('Tài khoản "' + user.nick + '" đang bị khoá, hãy liên hệ quản trị viên'); }
    return { uid, user };
  };
  // admin helpers
  NET.adminCreateUser = async function (nick, pin, extra) {
    nick = String(nick).trim(); const key = nickKey(nick);
    const e1 = NET.validNick(nick) || NET.validPin(pin); if (e1) throw new Error(e1);
    if (await NET.get('nicks/' + key)) throw new Error('Biệt danh "' + nick + '" đã có người sử dụng');
    const email = mkEmail(key), uid = await NET.adminCreate(email, pin);
    await NET.set('nicks/' + key, { uid, email, nick });
    const now = NET.now(); await NET.set('users/' + uid, Object.assign({ nick, key, created: now, lastSeen: 0 }, extra || {}));
    return uid;
  };
  NET.adminDeleteUser = async function (uid, key) {
    await Promise.all([NET.remove('nicks/' + key), NET.remove('users/' + uid), NET.remove('rafts/' + uid), NET.remove('presence/' + uid), NET.remove('inbox/' + uid)]);
  };
  NET.adminRename = async function (uid, oldKey, nick) {
    nick = String(nick).trim(); const key = nickKey(nick), e1 = NET.validNick(nick); if (e1) throw new Error(e1);
    const n = await NET.get('nicks/' + oldKey);
    if (key !== oldKey) { if (await NET.get('nicks/' + key)) throw new Error('Biệt danh "' + nick + '" đã có người sử dụng'); await NET.set('nicks/' + key, Object.assign({}, n, { nick })); await NET.remove('nicks/' + oldKey); }
    else await NET.update('nicks/' + key, { nick });
    await NET.update('users/' + uid, { nick, key, adminRev: NET.now() });
    const r = await NET.get('rafts/' + uid); if (r) await NET.update('rafts/' + uid, { nick });
  };
  window.NET = NET;
})();
