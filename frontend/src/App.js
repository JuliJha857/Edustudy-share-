import logo from './logo.png';
import { useState, useEffect } from 'react';
import './App.css';
import { supabase } from './supabase';

// Naam double ho to ek baar hi dikhao - juli juli -> Juli
function cleanName(name) {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  const seen = new Set();
  const unique = [];
  parts.forEach(p => {
    const low = p.toLowerCase();
    if (!seen.has(low)) { seen.add(low); unique.push(p); }
  });
  return unique.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

// ===== NAYA MODERN LOGIN / SIGNUP PAGE =====
function AuthPage({ theme, setPage, setUser, adminMsg }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleAuth = async () => {
    setMsg('');
    if (mode === 'signup' && !name.trim()) { setMsg('❌ Apna Naam bharo!'); return; }
    if (!email.trim() || !pass) { setMsg('❌ Email aur Password bharo!'); return; }
    if (!email.includes('@') || !email.includes('.')) { setMsg('❌ Sahi Email daalo'); return; }
    if (pass.length < 6) { setMsg('❌ Password kam se kam 6 letter ka hona chahiye'); return; }
    if (mode === 'signup' && pass !== confirmPass) { setMsg('❌ Dono Password same nahi hai'); return; }

    setLoading(true);
    let users = [];
    try { users = JSON.parse(localStorage.getItem('allUsers') || '[]'); } catch { users = []; }

    setTimeout(() => {
      setLoading(false);
      if (mode === 'signup') {
        if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
          setMsg('❌ Ye Email pehle se hai, Login karo!');
          return;
        }
        const newUser = { name: cleanName(name.trim()), email: email.toLowerCase().trim(), pass };
        users.push(newUser);
        localStorage.setItem('allUsers', JSON.stringify(users));
        const loginData = { name: newUser.name, email: newUser.email };
        localStorage.setItem('user', JSON.stringify(loginData));
        setUser(loginData);
        setMsg('✅ Account ban gaya! Welcome 🎉');
        setTimeout(() => setPage('home'), 800);
      } else {
        const found = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim() && u.pass === pass);
        if (!found) { setMsg('❌ Email ya Password galat hai. Pehle Sign Up karo!'); return; }
        const loginData = { name: cleanName(found.name), email: found.email };
        localStorage.setItem('user', JSON.stringify(loginData));
        setUser(loginData);
        setMsg(`✅ Welcome Back, ${loginData.name.split(' ')[0]}! 👋`);
        setTimeout(() => setPage('home'), 800);
      }
    }, 800);
  };

  const inputStyle = { width: '100%', padding: '13px 14px', marginBottom: '12px', borderRadius: '12px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box', fontSize: '14px', outline: 'none', fontFamily: 'inherit' };

  return (
    <div style={{ maxWidth: '420px', margin: '20px auto', textAlign: 'left' }}>
      {adminMsg && <div style={{ padding: '12px', textAlign: 'center', fontSize: '14px', marginBottom: '14px', background: '#FEF3C7', color: '#92400E', borderRadius: '12px', fontWeight: '700', border: '1px solid #FCD34D' }}>🔒 {adminMsg}</div>}
      <div style={{ background: theme.cardBg, padding: '28px 26px', borderRadius: '22px', border: `1px solid ${theme.border}`, boxShadow: '0 15px 35px rgba(0,0,0,0.10)' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <img src={logo} alt="logo" style={{ width: '62px', height: '62px', borderRadius: '18px', background: 'white', padding: '6px' }} />
          <h2 style={{ color: theme.text, margin: '12px 0 4px 0', fontSize: '24px' }}>{mode === 'login' ? 'Welcome Back 👋' : 'Create Account ✨'}</h2>
          <p style={{ color: theme.subText, fontSize: '13px', margin: 0 }}>{mode === 'login' ? 'Apne account me login karo' : 'Free me account banao, 1 minute me'}</p>
        </div>

        <div style={{ display: 'flex', background: theme.bg, borderRadius: '50px', padding: '4px', marginBottom: '18px' }}>
          <button onClick={() => { setMode('login'); setMsg(''); }} style={{ flex: 1, border: 'none', padding: '10px', borderRadius: '50px', cursor: 'pointer', fontWeight: '700', background: mode === 'login' ? '#2563EB' : 'transparent', color: mode === 'login' ? 'white' : theme.text, fontFamily: 'inherit' }}>Login</button>
          <button onClick={() => { setMode('signup'); setMsg(''); }} style={{ flex: 1, border: 'none', padding: '10px', borderRadius: '50px', cursor: 'pointer', fontWeight: '700', background: mode === 'signup' ? '#2563EB' : 'transparent', color: mode === 'signup' ? 'white' : theme.text, fontFamily: 'inherit' }}>Sign Up</button>
        </div>

        {mode === 'signup' && (
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="👤 Full Name - e.g. Juli Jha" style={inputStyle} />
        )}
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="📧 Email - e.g. edu-study-share@gmail.com" style={inputStyle} />
        <div style={{ position: 'relative' }}>
          <input value={pass} onChange={(e) => setPass(e.target.value)} type={showPass ? 'text' : 'password'} placeholder="🔒 Password (min 6 letter)" style={{ ...inputStyle, paddingRight: '45px' }} />
          <span onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '12px', top: '12px', cursor: 'pointer', fontSize: '18px' }}>{showPass ? '🙈' : '👁️'}</span>
        </div>
        {mode === 'signup' && (
          <input value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} type="password" placeholder="🔒 Confirm Password" style={inputStyle} />
        )}

        {mode === 'login' && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', fontSize: '13px' }}>
            <label style={{ color: theme.subText, display: 'flex', gap: '6px', alignItems: 'center', cursor: 'pointer' }}><input type="checkbox" defaultChecked /> Remember me</label>
            <span style={{ color: '#2563EB', fontWeight: '600', cursor: 'pointer' }} onClick={() => alert('Abhi ke liye Sign Up se naya account banao!')}>Forgot Password?</span>
          </div>
        )}

        {msg && <div style={{ padding: '10px', textAlign: 'center', fontSize: '13px', marginBottom: '12px', background: msg.includes('✅') ? '#DCFCE7' : '#FEE2E2', color: '#111', borderRadius: '10px', fontWeight: '600' }}>{msg}</div>}

        <button onClick={handleAuth} style={{ width: '100%', background: 'linear-gradient(135deg,#2563EB,#1D4ED8)', color: 'white', border: 'none', padding: '13px', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '15px', fontFamily: 'inherit' }}>{loading ? 'Wait...' : mode === 'login' ? 'Login →' : 'Create Account →'}</button>

        <p style={{ textAlign: 'center', color: theme.subText, fontSize: '13px', marginTop: '16px' }}>
          {mode === 'login' ? <>Account nahi hai? <b style={{ color: '#2563EB', cursor: 'pointer' }} onClick={() => setMode('signup')}>Sign Up karo</b></> : <>Pehle se account hai? <b style={{ color: '#2563EB', cursor: 'pointer' }} onClick={() => setMode('login')}>Login karo</b></>}
        </p>
      </div>
      
    </div>
  );
}

// ===== PROFILE PAGE =====
function ProfilePage({ theme, user, setUser, setPage }) {
  const displayName = cleanName(user.name || user.email);
  return (
    <div style={{ maxWidth: '420px', margin: '20px auto', textAlign: 'center' }}>
      <div style={{ background: theme.cardBg, padding: '30px 26px', borderRadius: '22px', border: `1px solid ${theme.border}`, boxShadow: '0 15px 35px rgba(0,0,0,0.10)' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#2563EB', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', fontWeight: '800', margin: '0 auto 14px auto' }}>
          {displayName.charAt(0).toUpperCase()}
        </div>
        <h2 style={{ color: theme.text, margin: '0 0 4px 0' }}>Hello, {displayName} 👋</h2>
        <p style={{ color: theme.subText, fontSize: '14px', margin: '0 0 20px 0' }}>Tum login ho ✅</p>
        <div style={{ textAlign: 'left', background: theme.bg, padding: '16px', borderRadius: '12px', marginBottom: '18px' }}>
          <p style={{ color: theme.text, margin: '0 0 10px 0' }}><b>👤 Naam:</b> {displayName}</p>
          <p style={{ color: theme.text, margin: 0 }}><b>📧 Email:</b> {user.email}</p>
        </div>
        <button onClick={() => setPage('home')} style={{ width: '100%', background: '#2563EB', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px', fontFamily: 'inherit' }}>Home pe jao →</button>
        <button onClick={() => { localStorage.removeItem('user'); setUser(null); setPage('home'); }} style={{ width: '100%', background: '#EF4444', color: 'white', border: 'none', padding: '12px', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit' }}>Logout</button>
      </div>
    </div>
  );
}

function AboutPage({ theme }) {
  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', textAlign: 'left' }}>
      <div style={{ background: theme.cardBg, padding: '30px', borderRadius: '16px', border: `1px solid ${theme.border}` }}>
        <h1 style={{ textAlign: 'center', color: theme.text }}>About EduStudy-Share 📚</h1>
        <p style={{ color: theme.subText, lineHeight: '1.7', fontSize: '15px' }}><b style={{ color: theme.text }}>EduStudy-Share</b> ek simple platform hai jahan students aur teachers apne notes, PYQ aur books share kar sakte hain.</p>
        <h3 style={{ color: theme.text, marginTop: '24px' }}>🎯 Our Mission</h3>
        <p style={{ color: theme.subText, lineHeight: '1.6' }}>Har student tak free me quality study material pahunchana.</p>
        <h3 style={{ color: theme.text, marginTop: '24px' }}>✨ Features</h3>
        <ul style={{ color: theme.subText, lineHeight: '1.8' }}>
          <li>📄 Notes - Subject wise notes</li>
          <li>📑 PYQ - Previous year question papers</li>
          <li>📚 Books - Reference books</li>
          <li>View & Download instantly</li>
          <li>💾 Save - Refresh pe bhi file rahegi</li>
          <li>🌙 Dark Mode Support</li>
        </ul>
        <div style={{ textAlign: 'center', marginTop: '30px', padding: '18px 16px', background: theme.bg, borderRadius: '10px' }}>
         
          <p style={{ color: theme.subText, margin: '0 0 6px 0', fontSize: '13px' }}>Made with ❤️ for Students</p>
          <p style={{ color: theme.text, fontWeight: '700', margin: '0 0 4px 0', fontSize: '15px' }}>Created by Juli Jha 💙</p>
          <p style={{ color: theme.subText, margin: 0, fontSize: '13px' }}>MCA Student | Batch 2024-26</p>
        </div>
      </div>
    </div>
  );
}

function AdminPage({ theme, data, setData, onView, reload }) {
  const [title, setTitle] = useState('');
  const [cat, setCat] = useState('notes');
  const [by, setBy] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const handleUpload = async () => {
    if (!title || !by || !file) { alert('Title, By aur File teeno bharo!'); return; }
    setUploading(true);
    const fileName = Date.now() + "_" + file.name;
    const { error: upErr } = await supabase.storage.from("files").upload(fileName, file);
    if (upErr) { alert(upErr.message); setUploading(false); return; }
    const { data: urlData } = supabase.storage.from("files").getPublicUrl(fileName);
    const { error } = await supabase.from("files").insert([{ title, by, category: cat, fileName: file.name, file_url: urlData.publicUrl }]);
    if (error) { alert(error.message); setUploading(false); return; }
    setTitle(''); setBy(''); setFile(null);
    document.getElementById('fileInput').value = '';
    setUploading(false);
    alert(`✅ "${file.name}" Save ho gaya!`);
    reload();
  };
  const handleDelete = async (category, index) => {
    if (!window.confirm('Pakka delete karna hai?')) return;
    const item = data[category][index];
    await supabase.from("files").delete().eq("id", item.id);
    setData({ ...data, [category]: data[category].filter((_, i) => i !== index) });
  };
  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', textAlign: 'left' }}>
      <h2 style={{ color: theme.text, textAlign: 'center' }}>🔧 Admin Panel</h2>
      <div style={{ background: theme.cardBg, padding: '20px', borderRadius: '12px', border: `1px solid ${theme.border}`, marginBottom: '24px' }}>
        <select value={cat} onChange={(e) => setCat(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, fontFamily: 'inherit' }}>
          <option value="notes">Notes</option>
          <option value="pyq">PYQ</option>
          <option value="books">Books</option>
        </select>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title e.g. DBMS Unit 1" style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box', fontFamily: 'inherit' }} />
        <input value={by} onChange={(e) => setBy(e.target.value)} placeholder="By e.g. Your Name" style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box', fontFamily: 'inherit' }} />
        <input id="fileInput" type="file" accept=".pdf,.doc,.docx,.ppt,.jpg,.png" onChange={(e) => setFile(e.target.files[0])} style={{ width: '100%', padding: '10px', marginBottom: '14px', borderRadius: '8px', border: `1px solid ${theme.border}`, background: theme.bg, color: theme.text, boxSizing: 'border-box', fontFamily: 'inherit' }} />
        <button onClick={handleUpload} style={{ width: '100%', background: '#16A34A', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit' }}>{uploading ? 'Uploading...' : '📤 Upload'}</button>
      </div>
      {['notes', 'pyq', 'books'].map(c => (
        <div key={c} style={{ marginBottom: '20px' }}>
          <h3 style={{ textTransform: 'uppercase', color: theme.text }}>{c} ({data[c].length})</h3>
          {data[c].map((item, i) => (
            <div key={item.id || i} style={{ background: theme.cardBg, padding: '12px 16px', borderRadius: '10px', border: `1px solid ${theme.border}`, marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '150px' }}>
                <b style={{ color: theme.text }}>{item.title}</b><br />
                <small style={{ color: theme.subText }}>By {item.by} • {item.fileName}</small>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button onClick={() => onView(item)} style={{ background: '#2563EB', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontFamily: 'inherit' }}>View</button>
                <button onClick={() => handleDelete(c, i)} style={{ background: '#EF4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('darkMode') === 'true');
  const [page, setPage] = useState('home');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      if (!saved) return null;
      if (saved.startsWith('{')) { const u = JSON.parse(saved); return { ...u, name: cleanName(u.name) }; }
      return { name: cleanName(saved), email: saved };
    } catch { return null; }
  });
  const [viewItem, setViewItem] = useState(null);
  const [data, setData] = useState({ notes: [], pyq: [], books: [] });
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState('');

  // MODERN FONT - Poppins load karo
  useEffect(() => {
    if (!document.getElementById('poppins-font')) {
      const link = document.createElement('link');
      link.id = 'poppins-font';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => { localStorage.setItem('darkMode', dark); }, [dark]);

  useEffect(() => {
    let lastChange = 0;
    const onWheel = (e) => {
      const now = Date.now();
      if (now - lastChange < 1200) return;
      const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 5;
      const atTop = window.scrollY <= 5;
      if (e.deltaY > 0 && atBottom) {
        if (page === 'home') { setPage('about'); lastChange = now; }
        else if (page === 'about') { setPage('admin'); lastChange = now; }
        else if (page === 'admin') { setPage('login'); lastChange = now; }
        window.scrollTo(0, 0);
      }
      if (e.deltaY < 0 && atTop) {
        if (page === 'about') { setPage('home'); lastChange = now; }
        else if (page === 'admin') { setPage('about'); lastChange = now; }
        else if (page === 'login') { setPage('admin'); lastChange = now; }
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener('wheel', onWheel);
    return () => window.removeEventListener('wheel', onWheel);
  }, [page]);

  const loadFiles = async () => {
    const { data: allFiles, error } = await supabase.from("files").select("*").order("id", { ascending: false });
    if (error) { console.log(error); setLoaded(true); return; }
    const newData = { notes: [], pyq: [], books: [] };
    (allFiles || []).forEach(f => {
      const cat = (f.category || '').toLowerCase().trim();
      const item = { id: f.id, title: f.title, by: f.by, fileName: f.fileName, fileData: f.file_url };
      if (newData[cat]) newData[cat].push(item);
    });
    setData(newData); setLoaded(true);
  };
  useEffect(() => { loadFiles(); }, []);

  const theme = {
    bg: dark ? '#0F172A' : '#F0F7FF',
    cardBg: dark ? '#1E293B' : 'white',
    text: dark ? '#F1F5F9' : '#0F172A',
    subText: dark ? '#94A3B8' : '#475569',
    nav: dark ? '#1E293B' : '#2563EB',
    border: dark ? '#334155' : '#E2E8F0',
    footerBg: dark ? '#0F172A' : '#E8F0FE',
    footerText: dark ? '#94A3B8' : '#64748B',
  };

  const downloadFile = (item) => {
    const a = document.createElement('a');
    a.href = item.fileData;
    a.download = item.fileName || item.title;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const allItems = [
    ...data.notes.map(i => ({ ...i, cat: 'notes' })),
    ...data.pyq.map(i => ({ ...i, cat: 'pyq' })),
    ...data.books.map(i => ({ ...i, cat: 'books' })),
  ];
  const searchResults = search.trim() ? allItems.filter(item =>
    item.title.toLowerCase().includes(search.toLowerCase()) ||
    item.by.toLowerCase().includes(search.toLowerCase()) ||
    item.fileName.toLowerCase().includes(search.toLowerCase()) ||
    item.cat.toLowerCase().includes(search.toLowerCase())
  ) : [];

  const homeCards = [
    { key: 'notes', title: 'Notes', desc: 'Study materials & handwritten notes', icon: '📄', bg: 'linear-gradient(135deg, #3B82F6, #1D4ED8)', count: data.notes.length },
    { key: 'pyq', title: 'PYQ', desc: 'Previous year questions by exam', icon: '📑', bg: 'linear-gradient(135deg, #FB923C, #EA580C)', count: data.pyq.length },
    { key: 'books', title: 'Books', desc: 'Reference & textbooks collection', icon: '📚', bg: 'linear-gradient(135deg, #4ADE80, #16A34A)', count: data.books.length },
  ];

  const displayName = user ? cleanName(user.name || user.email) : '';
  const firstName = displayName ? displayName.split(' ')[0] : '';

  if (!loaded) return <div style={{ textAlign: 'center', padding: '50px', fontFamily: "'Poppins', sans-serif" }}>Loading files...</div>;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: theme.bg, color: theme.text, fontFamily: "'Poppins', 'Inter', system-ui, sans-serif", letterSpacing: '-0.2px' }}>
      <div className="watermark" style={{ opacity: dark ? 0.02 : 0.04, filter: dark ? 'invert(1)' : 'none' }}></div>
      <div style={{ background: theme.nav, padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10, flexWrap: 'wrap', gap: '8px', position: 'sticky', top: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'white', cursor: 'pointer' }} onClick={() => { setViewItem(null); setSearch(''); setPage('home'); window.scrollTo(0, 0); }}>
          <img src={logo} alt="logo" style={{ height: '36px', width: '36px', borderRadius: '10px', background: 'white', padding: '4px' }} />
          <h2 style={{ margin: 0, fontSize: '19px', fontWeight: '800', letterSpacing: '-0.5px' }}>EduStudy-Share</h2>
        </div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => { setViewItem(null); setPage('home'); window.scrollTo(0, 0); }} style={{ background: page === 'home' ? '#3B82F6' : 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' }}>Home</button>
          <button onClick={() => { setViewItem(null); setPage('admin'); window.scrollTo(0, 0); }} style={{ background: page === 'admin' ? '#3B82F6' : 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' }}>Admin 🔒</button>
          <button onClick={() => setDark(!dark)} style={{ border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit' }}>{dark ? '☀️' : '🌙'}</button>
          <button onClick={() => { setViewItem(null); setPage('about'); window.scrollTo(0, 0); }} style={{ background: page === 'about' ? '#3B82F6' : 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' }}>About</button>
          {user ? (
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <span onClick={() => { setPage('profile'); window.scrollTo(0, 0); }} style={{ color: 'white', fontSize: '12px', fontWeight: '600', maxWidth: '100px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', cursor: 'pointer', background: 'rgba(255,255,255,0.2)', padding: '6px 10px', borderRadius: '6px' }}>Hi, {firstName}</span>
              <button onClick={() => { localStorage.removeItem('user'); setUser(null); setPage('home'); }} style={{ background: '#EF4444', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontFamily: 'inherit' }}>Logout</button>
            </div>
          ) : (
            <button onClick={() => { setPage('login'); window.scrollTo(0, 0); }} style={{ background: page === 'login' ? '#3B82F6' : 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' }}>Login</button>
          )}
        </div>
      </div>

      <div style={{ flex: 1, padding: '30px 16px', textAlign: 'center' }}>
        {page === 'home' && (
          <>
            <h1 style={{ fontSize: '32px', fontWeight: '800', margin: '10px 0 6px 0', letterSpacing: '-0.5px' }}>{user ? `Welcome, ${firstName} 👋` : 'Welcome to EduStudy-Share'}</h1>
            <p style={{ color: theme.subText, fontSize: '17px', margin: '0 0 24px 0' }}>View / Download / Save</p>
            <div style={{ maxWidth: '560px', margin: '0 auto 30px auto', display: 'flex', background: theme.cardBg, borderRadius: '50px', padding: '6px 6px 6px 18px', border: `1px solid ${theme.border}`, boxShadow: '0 8px 20px rgba(0,0,0,0.08)', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>🔍</span>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notes, PYQ, books..." style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', color: theme.text, fontSize: '16px', padding: '10px 0', fontFamily: 'inherit' }} />
              {search && <button onClick={() => setSearch('')} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '16px' }}>✕</button>}
              <button style={{ background: '#2563EB', color: 'white', border: 'none', padding: '11px 22px', borderRadius: '50px', fontWeight: '700', cursor: 'pointer', fontSize: '15px', fontFamily: 'inherit' }}>Search</button>
            </div>
            {search.trim() ? (
              <div style={{ maxWidth: '700px', margin: '0 auto', textAlign: 'left' }}>
                <h3 style={{ color: theme.text }}>Search Results for "{search}" ({searchResults.length})</h3>
                {searchResults.length === 0 && <p style={{ color: theme.subText, textAlign: 'center' }}>Kuch nahi mila 😔 Dusra naam try karo.</p>}
                {searchResults.map((item, i) => (
                  <div key={item.id || i} style={{ background: theme.cardBg, padding: '14px 16px', borderRadius: '10px', border: `1px solid ${theme.border}`, marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '180px' }}>
                      <b style={{ color: theme.text }}>{item.title}</b> <span style={{ fontSize: '11px', background: '#EFF6FF', color: '#2563EB', padding: '2px 8px', borderRadius: '20px', fontWeight: '700', textTransform: 'uppercase' }}>{item.cat}</span><br />
                      <small style={{ color: theme.subText }}>By {item.by} • {item.fileName}</small>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => setViewItem(item)} style={{ background: '#2563EB', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontFamily: 'inherit' }}>View</button>
                      <button onClick={() => downloadFile(item)} style={{ background: '#16A34A', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontFamily: 'inherit' }}>Download</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', marginTop: '10px', flexWrap: 'wrap' }}>
                {homeCards.map(t => (
                  <div key={t.key} onClick={() => setPage(t.key)} className="card" style={{ background: theme.cardBg, padding: '28px 20px', borderRadius: '18px', width: '210px', border: `1px solid ${theme.border}`, cursor: 'pointer', boxShadow: '0 10px 25px rgba(0,0,0,0.08)' }}>
                    <div style={{ fontSize: '34px', width: '72px', height: '72px', borderRadius: '16px', margin: '0 auto 14px auto', display: 'flex', alignItems: 'center', justifyContent: 'center', background: t.bg }}>{t.icon}</div>
                    <h3 style={{ margin: '6px 0', color: theme.text, textTransform: 'uppercase', fontSize: '22px', fontWeight: '800' }}>{t.title}</h3>
                    <p style={{ color: theme.text, fontWeight: '600', margin: '6px 0', fontSize: '15px' }}>{t.count} files</p>
                    <small style={{ color: theme.subText, fontSize: '13px', lineHeight: '1.4', display: 'block' }}>{t.desc}</small>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
        {page === 'about' && <AboutPage theme={theme} />}
        {(page === 'notes' || page === 'pyq' || page === 'books') && (
          <div style={{ maxWidth: '700px', margin: '0 auto', textAlign: 'left' }}>
            <button onClick={() => setPage('home')} style={{ background: theme.cardBg, border: `1px solid ${theme.border}`, padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', color: theme.text, marginBottom: '16px', fontWeight: '700', fontFamily: 'inherit' }}>← Back</button>
            <h2 style={{ textTransform: 'uppercase', color: theme.text }}>{page} ({data[page].length})</h2>
            {data[page].length === 0 && <p style={{ color: theme.subText, textAlign: 'center' }}>Koi file nahi hai. Admin me upload karo.</p>}
            {data[page].map((item, i) => (
              <div key={item.id || i} style={{ background: theme.cardBg, padding: '14px 16px', borderRadius: '10px', border: `1px solid ${theme.border}`, marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '180px' }}>
                  <b style={{ color: theme.text }}>{item.title}</b><br />
                  <small style={{ color: theme.subText }}>By {item.by} • {item.fileName}</small>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => setViewItem(item)} style={{ background: '#2563EB', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontFamily: 'inherit' }}>View</button>
                  <button onClick={() => downloadFile(item)} style={{ background: '#16A34A', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontFamily: 'inherit' }}>Download</button>
                </div>
              </div>
            ))}
          </div>
        )}
        {page === 'admin' && !user && <AuthPage theme={theme} setPage={setPage} setUser={setUser} adminMsg="Admin kholne ke liye pehle Login karo!" />}
        {page === 'admin' && user && <AdminPage theme={theme} data={data} setData={setData} onView={(item) => setViewItem(item)} reload={loadFiles} />}
        {page === 'login' && !user && <AuthPage theme={theme} setPage={setPage} setUser={setUser} />}
        {page === 'login' && user && <ProfilePage theme={theme} user={user} setUser={setUser} setPage={setPage} />}
        {page === 'profile' && user && <ProfilePage theme={theme} user={user} setUser={setUser} setPage={setPage} />}
        {page === 'profile' && !user && <AuthPage theme={theme} setPage={setPage} setUser={setUser} />}
      </div>
      <footer style={{ textAlign: 'center', padding: '14px', fontSize: '13px', background: theme.footerBg, color: theme.footerText, borderTop: `1px solid ${theme.border}` }}>© 2026 EduStudy-Share | Created by Juli Jha</footer>
      {viewItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: '#000', zIndex: 9999, display: 'flex', flexDirection: 'column' }}>
          <div style={{ background: '#2563EB', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <b style={{ color: 'white', flex: 1, textAlign: 'left', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{viewItem.title}</b>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => downloadFile(viewItem)} style={{ background: '#16A34A', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontFamily: 'inherit' }}>Download</button>
              <button onClick={() => setViewItem(null)} style={{ background: '#EF4444', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontFamily: 'inherit' }}>✕ Close</button>
            </div>
          </div>
          <iframe src={viewItem.fileData} style={{ flex: 1, border: 'none', background: 'white', width: '100%', height: '100%' }} title="PDF Viewer"></iframe>
        </div>
      )}
    </div>
  );
}
export default App;