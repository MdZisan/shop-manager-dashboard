import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';

// ─── Google Fonts ───────────────────────────────────────────────────────────
const fontLink = document.createElement('link');
fontLink.rel = 'stylesheet';
fontLink.href = 'https://fonts.googleapis.com/css2?family=Tiro+Bangla:ital@0;1&family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap';
document.head.appendChild(fontLink);

// ─── ADMIN PASSWORD ──────────────────────────────────────────────────────────
const ADMIN_PASSWORD = 'admin123';

// ─── Barcode Scanner Sound ────────────────────────────────────────────────────
const beepAudio = new Audio('/store-scanner-beep-sound-effect.mp3');
beepAudio.preload = 'auto';
const playBeep = () => { try { beepAudio.currentTime = 0; beepAudio.play().catch(() => {}); } catch {} };

// ─── Mobile hook ──────────────────────────────────────────────────────────────
const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640);
  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);
  return isMobile;
};

// ─── Bangla → English number converter ───────────────────────────────────────
const toEnglishNum = (val) => {
  const map = { '০':'0','১':'1','২':'2','৩':'3','৪':'4','৫':'5','৬':'6','৭':'7','৮':'8','৯':'9' };
  return String(val).replace(/[০-৯]/g, d => map[d]);
};
const parseNum = (val) => parseFloat(toEnglishNum(val)) || 0;

// ─── Theme Palettes ──────────────────────────────────────────────────────────
const DARK = {
  bg:'#0f172a', surface:'#1e293b', surface2:'#334155', border:'#303f57', border2:'#475569',
  accent:'#dba51d', accent2:'#d97706', green:'#22c55e', red:'#ef4444', blue:'#38bdf8',
  purple:'#818cf8', orange:'#f97316',
  text:'#f8fafc', text2:'#cbd5e1', text3:'#94a3b8', modalBg:'rgba(2, 6, 23, 0.85)',
  scrollTrack:'#0f172a', scrollThumb:'#334155',
  fontHead:"'Syne', sans-serif", fontBody:"'Tiro Bangla', serif", fontMono:"'JetBrains Mono', monospace",
};
const LIGHT = {
  bg:'#f6f9ff', surface:'#ffffff', surface2:'#eef4ff', border:'#d9e3f5', border2:'#c5d4ee',
  accent:'#2563eb', accent2:'#1d4ed8', green:'#16a34a', red:'#dc2626', blue:'#3b82f6',
  purple:'#7c3aed', orange:'#ea580c',
  text:'#0f172a', text2:'#334155', text3:'#64748b', modalBg:'rgba(15,23,42,0.45)',
  scrollTrack:'#eef2ff', scrollThumb:'#c7d2fe',
  fontHead:"'Syne', sans-serif", fontBody:"'Tiro Bangla', serif", fontMono:"'JetBrains Mono', monospace",
};

// ─── Icons ──────────────────────────────────────────────────────────────────
const Icon = ({ d, size=18, stroke='currentColor', fill='none', style, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" style={style} className={className}>
    {Array.isArray(d) ? d.map((p,i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const icons = {
  store:"M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10",
  box:"M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z",
  cart:"M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z M3 6h18 M16 10a4 4 0 01-8 0",
  trending:"M23 6l-9.5 9.5-5-5L1 18 M17 6h6v6",
  chart:"M18 20V10 M12 20V4 M6 20v-6",
  settings:"M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z",
  refresh:"M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15",
  plus:"M12 5v14 M5 12h14",
  trash:"M3 6h18 M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2",
  search:"M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0",
  link:"M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71 M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71",
  logout:"M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9",
  alert:"M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z M12 9v4 M12 17h.01",
  check:"M20 6L9 17l-5-5",
  money:"M12 1v22 M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
  chevdown:"M6 9l6 6 6-6",
  chevup:"M18 15l-6-6-6 6",
  tag:"M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z M7 7h.01",
  layers:"M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5",
  sun:"M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 5a7 7 0 100 14A7 7 0 0012 5z",
  moon:"M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z",
  x:"M18 6L6 18 M6 6l12 12",
  minimize:"M8 3v3a2 2 0 01-2 2H3 M21 8h-3a2 2 0 01-2-2V3 M3 16h3a2 2 0 012 2v3 M16 21v-3a2 2 0 012-2h3",
  maximize:"M15 3h6v6 M9 21H3v-6 M21 3l-7 7 M3 21l7-7",
  sortasc:"M3 6h18 M3 12h12 M3 18h6",
  shield:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  database:"M12 2C6.48 2 2 4.24 2 7s4.48 5 10 5 10-2.24 10-5-4.48-5-10-5z M2 7v5c0 2.76 4.48 5 10 5s10-2.24 10-5V7 M2 12v5c0 2.76 4.48 5 10 5s10-2.24 10-5v-5",
  edit:"M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7 M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
  lock:"M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z M17 11V7a5 5 0 00-10 0v4",
  unlock:"M11 11V7a5 5 0 019.9-1M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z",
  eye:"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z",
  eyeOff:"M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24 M1 1l22 22",
  save:"M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z M17 21v-8H7v8 M7 3v5h8",
  barcode:["M4 7V4h3","M17 4h3v3","M4 17v3h3","M17 20h3v-3","M7 4v16","M11 4v16","M15 4v4","M15 12v8","M4 8h2","M4 12h4","M4 16h2"],
  camera:"M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z M12 17a4 4 0 100-8 4 4 0 000 8z",
  cameraOff:"M1 1l22 22 M21 21H3a2 2 0 01-2-2V8a2 2 0 012-2h3m3-3h6l2 3h4a2 2 0 012 2v9.34 M15 13a4 4 0 01-5.66 5.66",
};

const LOW_STOCK = 2;
const STORE_NAME = "নওগাঁ চাউল ঘর";

// ─── Global Styles ────────────────────────────────────────────────────────────
const GlobalStyle = ({ t }) => (
  <style>{`
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { -webkit-text-size-adjust: 100%; }
    body { background: ${t.bg}; color: ${t.text}; font-family: ${t.fontBody}; -webkit-font-smoothing: antialiased; transition: background 0.3s, color 0.3s; overscroll-behavior-y: none; }
    input, select, button { font-family: inherit; }
    input:focus, select:focus { border-color: ${t.accent} !important; box-shadow: 0 0 0 3px ${t.accent}28; }
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: ${t.scrollTrack}; }
    ::-webkit-scrollbar-thumb { background: ${t.scrollThumb}; border-radius: 10px; }
    button { transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
    .fade-in { animation: fadeIn 0.35s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
    .slide-up { animation: slideUp 0.3s ease-out; }
    @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
    @keyframes scanLine { 0% { top: 15%; } 50% { top: 75%; } 100% { top: 15%; } }
    @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }
    @keyframes adminGlow { 0%,100% { box-shadow: 0 0 8px ${DARK.orange}40; } 50% { box-shadow: 0 0 20px ${DARK.orange}80; } }
    @keyframes spin { to { transform: rotate(360deg); } }
    .shake { animation: shake 0.4s ease; }
    .mobile-sheet { transition: height 0.32s cubic-bezier(0.4, 0, 0.2, 1), border-radius 0.32s; will-change: height; }
    .scan-line { animation: scanLine 2s ease-in-out infinite; }
  `}</style>
);

// ─── Toast ────────────────────────────────────────────────────────────────────
const Toast = ({ toast }) => {
  if (!toast.show) return null;
  const colors = { success:'#5a9e6e', error:'#c05e4a', info:'#5a80c0', warning:'#c08030' };
  return (
    <div style={{ position:'fixed', bottom:80, left:'50%', transform:'translateX(-50%)', background:colors[toast.type]||colors.info, color:'#fff', padding:'11px 22px', borderRadius:12, zIndex:9999, fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:13, boxShadow:'0 8px 32px rgba(0,0,0,0.3)', whiteSpace:'nowrap', animation:'fadeIn 0.2s ease', maxWidth:'90vw', textAlign:'center' }}>{toast.message}</div>
  );
};

const Badge = ({ children, color, bg }) => (
  <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', minWidth:18, height:18, padding:'0 5px', background:bg||color+'28', color, borderRadius:9, fontSize:10, fontFamily:"'JetBrains Mono', monospace", fontWeight:700, lineHeight:1 }}>{children}</span>
);

const StatCard = ({ label, value, color, icon, sub, accent, t }) => (
  <div style={{ background:accent?`linear-gradient(135deg, ${color}14, transparent)`:t.surface, border:`1px solid ${accent?color+'40':t.border}`, borderRadius:16, padding:'18px 20px', boxShadow:'0 2px 12px rgba(0,0,0,0.10)', display:'flex', flexDirection:'column', gap:8 }}>
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
      <span style={{ fontSize:10, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.text3, textTransform:'uppercase', letterSpacing:1 }}>{label}</span>
      {icon && <div style={{ color, opacity:0.75 }}><Icon d={icons[icon]} size={16} /></div>}
    </div>
    <div style={{ fontSize:22, fontFamily:"'JetBrains Mono', monospace", fontWeight:700, color, letterSpacing:-0.5 }}>{value}</div>
    {sub && <div style={{ fontSize:11, color:t.text3, fontStyle:'italic' }}>{sub}</div>}
  </div>
);

const Input = ({ label, t, ...props }) => {
  const isNumeric = props.type==='number';
  const handleBlur = (e) => {
    if (isNumeric && props.onChange) { const converted=toEnglishNum(e.target.value); if(converted!==e.target.value)props.onChange({target:{value:converted}}); }
    e.target.style.borderColor=t.border2; props.onBlur&&props.onBlur(e);
  };
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
      {label && <label style={{ fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.text3, textTransform:'uppercase', letterSpacing:0.8 }}>{label}</label>}
      <input {...props} type={isNumeric?'text':props.type} inputMode={isNumeric?'decimal':undefined}
        style={{ width:'100%', padding:'11px 14px', background:t.surface2, border:`1px solid ${t.border2}`, borderRadius:10, color:t.text, fontSize:15, outline:'none', transition:'border 0.2s', WebkitAppearance:'none', ...(props.style||{}) }}
        onFocus={e=>e.target.style.borderColor=t.accent} onBlur={handleBlur} />
    </div>
  );
};

const Select = ({ label, children, t, ...props }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
    {label && <label style={{ fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.text3, textTransform:'uppercase', letterSpacing:0.8 }}>{label}</label>}
    <select {...props} style={{ width:'100%', padding:'11px 14px', background:t.surface2, border:`1px solid ${t.border2}`, borderRadius:10, color:t.text, fontSize:15, outline:'none', appearance:'none', WebkitAppearance:'none', backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat:'no-repeat', backgroundPosition:'right 14px center', paddingRight:40 }}>{children}</select>
  </div>
);

const BackupStatus = ({ backupUrl, backupStatus, t }) => {
  if (!backupUrl) return null;
  const cfg = { idle:{color:t.text3,label:'Backup Ready'}, writing:{color:t.accent,label:'লেখা হচ্ছে...',pulse:true}, ok:{color:t.green,label:'Backup ✓'}, error:{color:t.red,label:'Backup ✗'} }[backupStatus]||{color:t.text3,label:'Backup Ready'};
  return (
    <div style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 10px', background:cfg.color+'15', border:`1px solid ${cfg.color}40`, borderRadius:20 }}>
      <div style={{ width:6, height:6, borderRadius:'50%', background:cfg.color, flexShrink:0, animation:cfg.pulse?'pulse 1s infinite':'none' }} />
      <span style={{ fontSize:10, fontFamily:"'Syne', sans-serif", fontWeight:700, color:cfg.color, whiteSpace:'nowrap' }}>{cfg.label}</span>
    </div>
  );
};

// ─── CAMERA BARCODE SCANNER ───────────────────────────────────────────────────
const CameraScanner = ({ onScan, onClose, t }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const detectorRef = useRef(null);
  const rafRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState('starting');
  const [errorMsg, setErrorMsg] = useState('');
  const [facingMode, setFacingMode] = useState('environment');
  const [lastScan, setLastScan] = useState('');
  const lastScanTime = useRef(0);

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  }, []);

  const startCamera = useCallback(async (facing) => {
    stopCamera(); setStatus('starting'); setErrorMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:{ideal:facing}, width:{ideal:1280}, height:{ideal:720} } });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject=stream; videoRef.current.play(); }
      setStatus('scanning');
    } catch (err) {
      setStatus('error');
      if (err.name==='NotAllowedError') setErrorMsg('ক্যামেরার অনুমতি দিন।');
      else if (err.name==='NotFoundError') setErrorMsg('ক্যামেরা পাওয়া যাচ্ছে না।');
      else setErrorMsg('ক্যামেরা চালু করা যায়নি: '+err.message);
    }
  }, [stopCamera]);

  useEffect(() => {
    if ('BarcodeDetector' in window) {
      BarcodeDetector.getSupportedFormats().then(formats => { detectorRef.current=new BarcodeDetector({formats}); }).catch(()=>{ detectorRef.current=new BarcodeDetector({formats:['qr_code','code_128','code_39','ean_13','ean_8','upc_a','upc_e']}); });
    }
    startCamera(facingMode);
    return () => stopCamera();
  }, []);

  useEffect(() => {
    if (status!=='scanning'||!detectorRef.current) return;
    const scan = async () => {
      if (!videoRef.current||videoRef.current.readyState<2) { rafRef.current=requestAnimationFrame(scan); return; }
      try {
        const barcodes = await detectorRef.current.detect(videoRef.current);
        if (barcodes.length>0) {
          const now=Date.now(); const code=barcodes[0].rawValue;
          if (code&&code!==lastScan&&now-lastScanTime.current>1500) {
            lastScanTime.current=now; setLastScan(code);
            playBeep();
            if (canvasRef.current) { const ctx=canvasRef.current.getContext('2d'); ctx.fillStyle='rgba(34,197,94,0.35)'; ctx.fillRect(0,0,canvasRef.current.width,canvasRef.current.height); setTimeout(()=>ctx.clearRect(0,0,canvasRef.current.width,canvasRef.current.height),200); }
            onScan(code);
          }
        }
      } catch {}
      rafRef.current=requestAnimationFrame(scan);
    };
    rafRef.current=requestAnimationFrame(scan);
    return () => { if(rafRef.current)cancelAnimationFrame(rafRef.current); };
  }, [status, onScan, lastScan]);

  const hasBarcodeDetector = 'BarcodeDetector' in window;

  return (
    <div style={{ position:'fixed', inset:0, zIndex:1000, background:'#000', display:'flex', flexDirection:'column' }}>
      <div style={{ flex:1, position:'relative', overflow:'hidden' }}>
        <video ref={videoRef} style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} playsInline muted autoPlay />
        <canvas ref={canvasRef} style={{ position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none' }} />
        {status==='scanning' && (
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', pointerEvents:'none' }}>
            <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.5)' }} />
            <div style={{ position:'relative', width:'72vw', maxWidth:280, height:160, zIndex:2 }}>
              {[['top','left'],['top','right'],['bottom','left'],['bottom','right']].map(([v,h])=>(
                <div key={v+h} style={{ position:'absolute', [v]:0, [h]:0, width:24, height:24, borderTop:v==='top'?`3px solid ${t.green}`:'none', borderBottom:v==='bottom'?`3px solid ${t.green}`:'none', borderLeft:h==='left'?`3px solid ${t.green}`:'none', borderRight:h==='right'?`3px solid ${t.green}`:'none' }} />
              ))}
              <div className="scan-line" style={{ position:'absolute', left:0, right:0, height:2, background:`linear-gradient(90deg, transparent, ${t.green}, transparent)`, boxShadow:`0 0 8px ${t.green}` }} />
            </div>
          </div>
        )}
        {status==='error' && (
          <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:32, textAlign:'center' }}>
            <div style={{ width:64, height:64, background:'rgba(239,68,68,0.2)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16 }}><Icon d={icons.cameraOff} size={28} stroke="#ef4444" /></div>
            <div style={{ color:'#fff', fontSize:15, fontWeight:700, fontFamily:"'Syne', sans-serif", marginBottom:8 }}>ক্যামেরা চালু হয়নি</div>
            <div style={{ color:'rgba(255,255,255,0.7)', fontSize:13, lineHeight:1.6, marginBottom:20 }}>{errorMsg}</div>
            <button onClick={()=>startCamera(facingMode)} style={{ background:t.green, border:'none', borderRadius:10, padding:'10px 20px', color:'#fff', fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:14, cursor:'pointer' }}>আবার চেষ্টা করুন</button>
          </div>
        )}
        {status==='starting' && (
          <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12 }}>
            <div style={{ width:44, height:44, border:`3px solid ${t.green}`, borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
            <div style={{ color:'rgba(255,255,255,0.8)', fontSize:13, fontFamily:"'Syne', sans-serif" }}>ক্যামেরা চালু হচ্ছে...</div>
          </div>
        )}
        {!hasBarcodeDetector&&status==='scanning'&&(
          <div style={{ position:'absolute', top:60, left:16, right:16, background:'rgba(219,165,29,0.92)', borderRadius:10, padding:'10px 14px', textAlign:'center' }}>
            <div style={{ color:'#000', fontSize:12, fontFamily:"'Syne', sans-serif", fontWeight:700 }}>⚠ Chrome বা Samsung Browser ব্যবহার করুন।</div>
          </div>
        )}
        {lastScan && (
          <div style={{ position:'absolute', bottom:90, left:16, right:16, background:'rgba(34,197,94,0.92)', borderRadius:12, padding:'10px 16px', textAlign:'center', animation:'fadeIn 0.2s ease' }}>
            <div style={{ color:'#fff', fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, marginBottom:2 }}>স্ক্যান হয়েছে ✓</div>
            <div style={{ color:'#fff', fontSize:16, fontFamily:"'JetBrains Mono', monospace", fontWeight:700 }}>{lastScan}</div>
          </div>
        )}
      </div>
      <div style={{ background:'rgba(0,0,0,0.85)', backdropFilter:'blur(10px)', padding:'16px 20px', paddingBottom:'calc(16px + env(safe-area-inset-bottom))', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
        <div style={{ flex:1 }}>
          <div style={{ color:'rgba(255,255,255,0.5)', fontSize:10, fontFamily:"'Syne', sans-serif", fontWeight:700, textTransform:'uppercase', letterSpacing:0.8, marginBottom:4 }}>{status==='scanning'?'বারকোড এর উপর ধরুন':status==='starting'?'অপেক্ষা করুন...':'ক্যামেরা বন্ধ'}</div>
          <div style={{ color:'rgba(255,255,255,0.9)', fontSize:12, fontFamily:"'Syne', sans-serif" }}>{hasBarcodeDetector?'🟢 স্বয়ংক্রিয় স্ক্যান চালু':'🔴 Chrome ব্যবহার করুন'}</div>
        </div>
        <button onClick={()=>{ const nf=facingMode==='environment'?'user':'environment'; setFacingMode(nf); startCamera(nf); }} style={{ width:44, height:44, borderRadius:'50%', background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.25)', cursor:'pointer', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/><path d="M9 10l3-3 3 3"/></svg>
        </button>
        <button onClick={()=>{ stopCamera(); onClose(); }} style={{ background:'rgba(239,68,68,0.85)', border:'none', borderRadius:10, padding:'11px 20px', color:'#fff', fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:14, cursor:'pointer', flexShrink:0 }}>✕ বন্ধ</button>
      </div>
    </div>
  );
};

// ─── Searchable Product Select ────────────────────────────────────────────────
const SearchableProductSelect = ({ label, value, onChange, options, placeholder="বেছে নিন...", t }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const selected = options.find(o=>o.value===value);
  const filtered = options.filter(o=>o.label.toLowerCase().includes(query.toLowerCase()));

  useEffect(()=>{ const h=(e)=>{if(containerRef.current&&!containerRef.current.contains(e.target)){setOpen(false);setQuery('');}}; document.addEventListener('mousedown',h); return()=>document.removeEventListener('mousedown',h); },[]);
  useEffect(()=>{ if(open&&inputRef.current)setTimeout(()=>inputRef.current?.focus(),30); },[open]);

  const handleSelect=(val)=>{onChange(val);setOpen(false);setQuery('');};
  const handleClear=(e)=>{e.stopPropagation();onChange('');setQuery('');};

  return (
    <div ref={containerRef} style={{ display:'flex', flexDirection:'column', gap:5, position:'relative' }}>
      {label && <label style={{ fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.text3, textTransform:'uppercase', letterSpacing:0.8 }}>{label}</label>}
      <button type="button" onClick={()=>{setOpen(!open);setQuery('');}} style={{ width:'100%', padding:'11px 14px', background:t.surface2, border:`1px solid ${open?t.accent:t.border2}`, borderRadius:10, color:selected?t.text:t.text3, fontSize:14, outline:'none', textAlign:'left', cursor:'pointer', display:'flex', justifyContent:'space-between', alignItems:'center', boxShadow:open?`0 0 0 3px ${t.accent}28`:'none', transition:'all 0.2s', fontFamily:"'Tiro Bangla', serif", WebkitTapHighlightColor:'transparent' }}>
        <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', flex:1 }}>{selected?selected.label:placeholder}</span>
        <div style={{ display:'flex', alignItems:'center', gap:4, flexShrink:0, marginLeft:6 }}>
          {selected&&(<span onClick={handleClear} style={{ display:'flex', alignItems:'center', color:t.text3, padding:2 }} onMouseEnter={e=>e.currentTarget.style.color=t.red} onMouseLeave={e=>e.currentTarget.style.color=t.text3}><Icon d={icons.x} size={12}/></span>)}
          <Icon d={open?icons.chevup:icons.chevdown} size={14} stroke={t.text3}/>
        </div>
      </button>
      {open&&(
        <div style={{ position:'absolute', top:'calc(100% + 4px)', left:0, right:0, zIndex:9999, background:t.surface, border:`1px solid ${t.border2}`, borderRadius:12, boxShadow:`0 12px 40px rgba(0,0,0,0.32)`, overflow:'hidden', animation:'fadeIn 0.15s ease' }}>
          <div style={{ padding:'10px 10px 8px', borderBottom:`1px solid ${t.border}`, background:t.surface2 }}>
            <div style={{ position:'relative' }}>
              <Icon d={icons.search} size={14} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:t.text3, pointerEvents:'none' }}/>
              <input ref={inputRef} type="text" placeholder="পণ্য খুঁজুন..." value={query} onChange={e=>setQuery(e.target.value)}
                onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);setQuery('');}if(e.key==='Enter'&&filtered.length===1)handleSelect(filtered[0].value);}}
                style={{ width:'100%', padding:'9px 10px 9px 32px', background:t.surface, border:`1px solid ${t.border2}`, borderRadius:8, color:t.text, fontSize:13, outline:'none', fontFamily:"'Tiro Bangla', serif" }}
                onFocus={e=>e.target.style.borderColor=t.accent} onBlur={e=>e.target.style.borderColor=t.border2}/>
            </div>
          </div>
          {query&&<div style={{ padding:'5px 14px 4px', fontSize:10, color:t.text3, fontFamily:"'Syne', sans-serif", fontWeight:700, background:t.surface2, borderBottom:`1px solid ${t.border}` }}>{filtered.length} টি পণ্য পাওয়া গেছে</div>}
          <div style={{ maxHeight:240, overflowY:'auto' }}>
            {filtered.length===0?(<div style={{ padding:'22px 16px', textAlign:'center', color:t.text3, fontSize:13 }}>পাওয়া যায়নি</div>):filtered.map((o,idx)=>{
              const isSel=o.value===value;
              return(<button key={o.value} type="button" onClick={()=>handleSelect(o.value)} style={{ width:'100%', padding:'11px 14px', background:isSel?t.accent+'20':'transparent', border:'none', borderBottom:idx<filtered.length-1?`1px solid ${t.border}`:'none', textAlign:'left', cursor:'pointer', display:'flex', justifyContent:'space-between', alignItems:'center', WebkitTapHighlightColor:'transparent' }} onMouseEnter={e=>{if(!isSel)e.currentTarget.style.background=t.surface2;}} onMouseLeave={e=>{if(!isSel)e.currentTarget.style.background='transparent';}}>
                <span style={{ fontSize:14, color:isSel?t.accent:t.text, fontWeight:isSel?700:500, fontFamily:"'Tiro Bangla', serif", overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', flex:1 }}>{o.label}</span>
                {o.sub&&<span style={{ fontSize:11, color:o.subColor||t.text3, fontFamily:"'JetBrains Mono', monospace", fontWeight:700, flexShrink:0, marginLeft:10, padding:'2px 7px', background:o.subBg||t.surface2, borderRadius:6 }}>{o.sub}</span>}
                {isSel&&<Icon d={icons.check} size={14} stroke={t.accent} style={{ flexShrink:0, marginLeft:6 }}/>}
              </button>);
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const Btn = ({ children, variant='primary', size='md', onClick, disabled, style:sx, type='button', t }) => {
  const colors = { primary:{bg:t.accent,color:'#fff',hover:t.accent2}, green:{bg:t.green,color:'#fff',hover:t.green+'cc'}, blue:{bg:t.blue,color:'#fff',hover:t.blue+'cc'}, ghost:{bg:t.surface2,color:t.text2,hover:t.border2}, danger:{bg:t.red,color:'#fff',hover:t.red+'cc'}, orange:{bg:t.orange,color:'#fff',hover:t.orange+'cc'} };
  const c=colors[variant]||colors.primary;
  const pads={sm:'7px 13px',md:'11px 18px',lg:'13px 24px'};
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{ background:c.bg, color:c.color, border:'none', borderRadius:10, padding:pads[size]||pads.md, fontSize:size==='sm'?12:14, fontFamily:"'Syne', sans-serif", fontWeight:700, cursor:disabled?'not-allowed':'pointer', opacity:disabled?0.5:1, transition:'all 0.15s', display:'flex', alignItems:'center', gap:6, whiteSpace:'nowrap', WebkitTapHighlightColor:'transparent', ...sx }}
      onMouseEnter={e=>{if(!disabled)e.currentTarget.style.background=c.hover;}}
      onMouseLeave={e=>{e.currentTarget.style.background=c.bg;}}>
      {children}
    </button>
  );
};

const ThemeToggle = ({ darkMode, setDarkMode, t }) => (
  <button onClick={()=>setDarkMode(!darkMode)} style={{ background:t.surface2, border:`1px solid ${t.border}`, borderRadius:20, padding:'5px 10px', cursor:'pointer', display:'flex', alignItems:'center', gap:6, color:t.text2, fontSize:12, fontFamily:"'Syne', sans-serif", fontWeight:700, WebkitTapHighlightColor:'transparent' }} onMouseEnter={e=>e.currentTarget.style.background=t.border2} onMouseLeave={e=>e.currentTarget.style.background=t.surface2}>
    <Icon d={darkMode?icons.sun:icons.moon} size={14} stroke="currentColor"/>{darkMode?'Light':'Dark'}
  </button>
);

const Panel = ({ title, icon, iconColor, children, t, defaultOpen=true }) => {
  const isMobile=useIsMobile(); const [open,setOpen]=useState(defaultOpen);
  return (
    <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, overflow:'hidden' }}>
      {isMobile?(
        <button onClick={()=>setOpen(!open)} style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 16px', background:'none', border:'none', cursor:'pointer', borderBottom:open?`1px solid ${t.border}`:'none', WebkitTapHighlightColor:'transparent' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>{icon&&<Icon d={icons[icon]} size={16} stroke={iconColor||t.accent}/>}<span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:14, color:t.text }}>{title}</span></div>
          <Icon d={open?icons.chevup:icons.chevdown} size={16} stroke={t.text3}/>
        </button>
      ):(
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'14px 20px', borderBottom:`1px solid ${t.border}` }}>{icon&&<Icon d={icons[icon]} size={16} stroke={iconColor||t.accent}/>}<span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.text2, textTransform:'uppercase', letterSpacing:1 }}>{title}</span></div>
      )}
      {open&&<div>{children}</div>}
    </div>
  );
};

const MobileFormModal = ({ show, onClose, title, icon, iconColor, children, t }) => {
  const [expanded,setExpanded]=useState(false);
  useEffect(()=>{if(!show)setExpanded(false);},[show]);
  if(!show)return null;
  return (
    <div style={{ position:'fixed', inset:0, zIndex:500, display:'flex', flexDirection:'column', justifyContent:'flex-end' }}>
      <div onClick={onClose} style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.55)' }}/>
      <div className="mobile-sheet" style={{ position:'relative', background:t.surface, borderRadius:expanded?'0px':'20px 20px 0 0', height:expanded?'100dvh':'62vh', display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 20px', borderBottom:`1px solid ${t.border}`, flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}><Icon d={icons[icon]} size={18} stroke={iconColor||t.accent}/><span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:16, color:t.text }}>{title}</span></div>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <button onClick={()=>setExpanded(v=>!v)} style={{ background:t.surface2, border:`1px solid ${t.border}`, borderRadius:8, padding:'5px 10px', cursor:'pointer', color:t.text3, display:'flex', alignItems:'center', gap:5, fontSize:11, fontFamily:t.fontHead, fontWeight:700, WebkitTapHighlightColor:'transparent' }}><Icon d={expanded?icons.minimize:icons.maximize} size={12}/>{expanded?'ছোট':'বড়'}</button>
            <button onClick={onClose} style={{ background:t.surface2, border:'none', borderRadius:8, padding:'6px 12px', color:t.text2, cursor:'pointer', fontSize:12, fontFamily:t.fontHead, fontWeight:700, WebkitTapHighlightColor:'transparent' }}>✕ বন্ধ</button>
          </div>
        </div>
        <div style={{ flex:1, overflowY:'auto', padding:'16px 20px', WebkitOverflowScrolling:'touch' }}>{children}<div style={{ height:24 }}/></div>
      </div>
    </div>
  );
};

const ProductNameInput = ({ value, onChange, products, t }) => {
  const [suggestions,setSuggestions]=useState([]); const [showSug,setShowSug]=useState(false); const containerRef=useRef(null);
  const getSimilarity=(a,b)=>{ a=a.toLowerCase().trim();b=b.toLowerCase().trim();if(b.includes(a)||a.includes(b))return 1;let m=0;for(let i=0;i<a.length;i++){if(b.includes(a[i]))m++;}return m/Math.max(a.length,b.length); };
  useEffect(()=>{ const h=(e)=>{if(containerRef.current&&!containerRef.current.contains(e.target))setShowSug(false);}; document.addEventListener('mousedown',h); return()=>document.removeEventListener('mousedown',h); },[]);
  const handleChange=(e)=>{ const val=e.target.value;onChange(val);if(val.trim().length<2){setSuggestions([]);setShowSug(false);return;}const scored=products.map(p=>({name:p.name,score:getSimilarity(val,p.name)})).filter(x=>x.score>0.3).sort((a,b)=>b.score-a.score).slice(0,5);setSuggestions(scored);setShowSug(scored.length>0); };
  const isExact=products.some(p=>p.name.trim().toLowerCase()===value.trim().toLowerCase());
  return (
    <div ref={containerRef} style={{ display:'flex', flexDirection:'column', gap:5, position:'relative' }}>
      <label style={{ fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.text3, textTransform:'uppercase', letterSpacing:0.8 }}>পণ্যের নাম</label>
      <div style={{ position:'relative' }}>
        <input required placeholder="যেমন: চিনি, আটা, ডাল..." value={value} onChange={handleChange} onFocus={()=>suggestions.length>0&&setShowSug(true)}
          style={{ width:'100%', padding:'11px 40px 11px 14px', background:t.surface2, border:`1px solid ${isExact?t.red:showSug?t.accent:t.border2}`, borderRadius:10, color:t.text, fontSize:15, outline:'none', transition:'all 0.2s' }}/>
        {value.trim().length>1&&(<div style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)' }}>{isExact?<Icon d={icons.alert} size={16} stroke={t.red}/>:suggestions.length>0?<Icon d={icons.search} size={15} stroke={t.accent}/>:<Icon d={icons.check} size={15} stroke={t.green}/>}</div>)}
      </div>
      {isExact&&<div style={{ fontSize:11, color:t.red, fontFamily:"'Syne', sans-serif", fontWeight:700 }}>⚠ এই নামে পণ্য আগেই আছে!</div>}
      {showSug&&!isExact&&(
        <div style={{ position:'absolute', top:'calc(100% + 2px)', left:0, right:0, zIndex:9999, background:t.surface, border:`1px solid ${t.border2}`, borderRadius:10, boxShadow:`0 8px 28px rgba(0,0,0,0.28)`, overflow:'hidden', animation:'fadeIn 0.15s ease' }}>
          <div style={{ padding:'6px 12px 5px', fontSize:10, color:t.text3, fontFamily:"'Syne', sans-serif", fontWeight:700, background:t.surface2 }}>মিলে যাওয়া নাম</div>
          {suggestions.map((s,i)=>(
            <button key={i} type="button" onClick={()=>{onChange(s.name);setShowSug(false);setSuggestions([]);}} style={{ width:'100%', padding:'10px 14px', background:'transparent', border:'none', borderBottom:i<suggestions.length-1?`1px solid ${t.border}`:'none', textAlign:'left', cursor:'pointer', display:'flex', justifyContent:'space-between', alignItems:'center', WebkitTapHighlightColor:'transparent' }} onMouseEnter={e=>e.currentTarget.style.background=t.surface2} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
              <span style={{ fontSize:14, color:t.text, fontFamily:"'Tiro Bangla', serif" }}>{s.name}</span>
              <span style={{ fontSize:10, fontFamily:"'Syne', sans-serif", fontWeight:700, padding:'2px 7px', borderRadius:6, background:s.score>0.8?t.red+'22':t.accent+'22', color:s.score>0.8?t.red:t.accent }}>{s.score>0.8?'প্রায় একই':'মিলছে'}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Sale Form Content ────────────────────────────────────────────────────────
const SaleFormContent = ({ t, cartForm, setCartForm, products, inventory, cart, setCart, cartTotal, addToCart, addToCartByBarcode, checkout, loading, isMobile, showToast }) => {
  const [barcodeInput,setBarcodeInput]=useState('');
  const [showCamera,setShowCamera]=useState(false);
  const barcodeRef=useRef(null);
  const barcodeInputRef=useRef('');
  useEffect(()=>{barcodeInputRef.current=barcodeInput;},[barcodeInput]);

  const productOptions=products.map(p=>{
    const stock=inventory.find(i=>i.id===p.id)?.stock||0; const isLow=stock<LOW_STOCK; const isOut=stock<=0;
    return{value:p.id,label:p.name,sub:`স্টক: ${stock.toFixed(1)}`,subColor:isOut?t.red:isLow?t.accent:t.green,subBg:isOut?t.red+'18':isLow?t.accent+'18':t.green+'18'};
  });

  const handleBarcodeScan=useCallback(()=>{ const val=barcodeInputRef.current.trim();if(!val)return;playBeep();addToCartByBarcode(val);setBarcodeInput('');setTimeout(()=>barcodeRef.current?.focus(),50); },[addToCartByBarcode]);
  const handleCameraScan=useCallback((code)=>{ addToCartByBarcode(code); },[addToCartByBarcode]);

  // selected product for custom price display
  const selectedProduct = products.find(x=>x.id===cartForm.productId);
  const customPriceVal = parseNum(cartForm.customPrice);
  const effectivePrice = selectedProduct ? (customPriceVal > 0 ? customPriceVal : selectedProduct.salePrice) : 0;
  const isPriceHigher = selectedProduct && customPriceVal > 0 && customPriceVal > selectedProduct.salePrice;
  const isPriceLower  = selectedProduct && customPriceVal > 0 && customPriceVal < selectedProduct.salePrice;

  return (
    <>
      {showCamera&&<CameraScanner onScan={handleCameraScan} onClose={()=>setShowCamera(false)} t={t}/>}
      <div style={{ marginBottom:8 }}>
        <label style={{ fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.text3, textTransform:'uppercase', letterSpacing:0.8, display:'block', marginBottom:5 }}>বারকোড স্ক্যান / টাইপ করুন</label>
        <div style={{ display:'flex', gap:8 }}>
          <div style={{ flex:1, position:'relative' }}>
            <Icon d={icons.barcode} size={15} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:t.green, pointerEvents:'none' }}/>
            <input ref={barcodeRef} value={barcodeInput} onChange={e=>setBarcodeInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();handleBarcodeScan();}}} placeholder="স্ক্যান করুন অথবা কোড লিখুন..." style={{ width:'100%', paddingLeft:34, paddingRight:12, paddingTop:10, paddingBottom:10, background:t.surface2, border:`1px solid ${t.border2}`, borderRadius:10, color:t.text, fontSize:14, outline:'none', fontFamily:"'JetBrains Mono', monospace" }} onFocus={e=>e.target.style.borderColor=t.green} onBlur={e=>e.target.style.borderColor=t.border2}/>
          </div>
          <button type="button" onClick={handleBarcodeScan} style={{ padding:'10px 14px', background:t.green+'22', border:`1px solid ${t.green}40`, borderRadius:10, cursor:'pointer', color:t.green, fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:12, whiteSpace:'nowrap' }}>OK</button>
          {isMobile&&(<button type="button" onClick={()=>setShowCamera(true)} style={{ padding:'10px 14px', background:'#0d1f0d', border:`2px solid ${t.green}60`, borderRadius:10, cursor:'pointer', color:t.green, display:'flex', alignItems:'center', gap:6, fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:12, whiteSpace:'nowrap', boxShadow:`0 0 12px ${t.green}30` }}><Icon d={icons.camera} size={16} stroke={t.green}/><span>ক্যামেরা</span></button>)}
        </div>
      </div>

      <form onSubmit={addToCart} style={{ display:'flex', flexDirection:'column', gap:12 }}>
        <SearchableProductSelect label="অথবা তালিকা থেকে বেছে নিন" value={cartForm.productId} onChange={val=>setCartForm({...cartForm,productId:val,customPrice:''})} options={productOptions} placeholder="পণ্য খুঁজুন বা বেছে নিন..." t={t}/>

        {/* ── Custom Price Field ── */}
        {selectedProduct && (
          <div style={{ background:t.surface2, border:`1px solid ${customPriceVal>0 ? (isPriceHigher?t.green:isPriceLower?t.accent:t.border2) : t.border2}`, borderRadius:10, padding:'10px 12px', transition:'border-color 0.2s' }}>
            <div style={{ fontSize:10, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.text3, textTransform:'uppercase', letterSpacing:0.8, marginBottom:7, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <span>বিক্রয় মূল্য (পরিবর্তনযোগ্য)</span>
              <span style={{ fontSize:10, fontFamily:"'JetBrains Mono', monospace", color:t.text3 }}>ডিফল্ট: ৳{selectedProduct.salePrice.toFixed(2)}</span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <div style={{ position:'relative', flex:1 }}>
                <span style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', fontSize:13, color:t.text3, fontFamily:"'Syne', sans-serif", fontWeight:700, pointerEvents:'none' }}>৳</span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder={`${selectedProduct.salePrice.toFixed(2)}`}
                  value={cartForm.customPrice}
                  onChange={e=>setCartForm({...cartForm,customPrice:toEnglishNum(e.target.value)})}
                  style={{ width:'100%', paddingLeft:26, paddingRight:customPriceVal>0?36:12, paddingTop:9, paddingBottom:9, background:t.surface, border:`1px solid ${customPriceVal>0?(isPriceHigher?t.green:isPriceLower?t.accent:t.border2):t.border2}`, borderRadius:8, color:t.text, fontSize:15, outline:'none', fontFamily:"'JetBrains Mono', monospace", fontWeight:700, transition:'border 0.2s' }}
                  onFocus={e=>{ e.target.style.borderColor=t.accent; e.target.style.boxShadow=`0 0 0 3px ${t.accent}28`; }}
                  onBlur={e=>{ e.target.style.borderColor=customPriceVal>0?(isPriceHigher?t.green:isPriceLower?t.accent:t.border2):t.border2; e.target.style.boxShadow='none'; }}
                />
                {customPriceVal>0&&(
                  <button type="button" onClick={()=>setCartForm({...cartForm,customPrice:''})} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:t.text3, cursor:'pointer', fontSize:16, lineHeight:1, padding:2 }}>×</button>
                )}
              </div>
              {/* price change badge */}
              {customPriceVal>0 && (
                <div style={{ flexShrink:0 }}>
                  {isPriceHigher && (
                    <div style={{ display:'flex', alignItems:'center', gap:4, background:t.green+'18', border:`1px solid ${t.green}40`, borderRadius:8, padding:'5px 10px' }}>
                      <span style={{ fontSize:13, lineHeight:1 }}>↑</span>
                      <span style={{ fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.green }}>বেশি</span>
                    </div>
                  )}
                  {isPriceLower && (
                    <div style={{ display:'flex', alignItems:'center', gap:4, background:t.accent+'18', border:`1px solid ${t.accent}40`, borderRadius:8, padding:'5px 10px' }}>
                      <span style={{ fontSize:13, lineHeight:1 }}>↓</span>
                      <span style={{ fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.accent }}>কম</span>
                    </div>
                  )}
                </div>
              )}
            </div>
            {customPriceVal>0&&(
              <div style={{ marginTop:6, fontSize:11, color:t.text3, fontFamily:"'Syne', sans-serif" }}>
                {isPriceHigher
                  ? <span style={{color:t.green}}>+৳{(customPriceVal-selectedProduct.salePrice).toFixed(2)} বেশিতে বিক্রি হবে</span>
                  : isPriceLower
                    ? <span style={{color:t.accent}}>-৳{(selectedProduct.salePrice-customPriceVal).toFixed(2)} কমে বিক্রি হবে</span>
                    : <span>ডিফল্ট মূল্যেই বিক্রি হবে</span>
                }
              </div>
            )}
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <Input label="পরিমাণ" style={{fontFamily:t.fontMono}} type="number" step="0.01" required placeholder="0" value={cartForm.qty} onChange={e=>setCartForm({...cartForm,qty:e.target.value})} t={t}/>
          <Input label="ছাড় (৳)" style={{fontFamily:t.fontMono}} type="number" step="0.01" placeholder="0.00" value={cartForm.discount} onChange={e=>setCartForm({...cartForm,discount:e.target.value})} t={t}/>
        </div>

        {cartForm.productId&&cartForm.qty>0&&(()=>{
          const p=products.find(x=>x.id===cartForm.productId);if(!p)return null;
          const basePrice=customPriceVal>0?customPriceVal:p.salePrice;
          const sub=basePrice*parseNum(cartForm.qty);const disc=parseNum(cartForm.discount);
          return(<div style={{ background:t.surface2, borderRadius:10, padding:'10px 14px', fontSize:12, display:'flex', flexDirection:'column', gap:4 }}>
            <div style={{ display:'flex', justifyContent:'space-between', color:t.text2 }}>
              <span>
                মূল্য
                {customPriceVal>0&&<span style={{ fontSize:10, fontFamily:"'Syne', sans-serif", color:t.text3, marginLeft:6 }}>(ডিফল্ট: ৳{p.salePrice.toFixed(2)})</span>}
              </span>
              <span style={{fontFamily:t.fontMono}}>৳{sub.toFixed(2)}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', color:t.accent }}><span>ছাড়</span><span style={{fontFamily:t.fontMono}}>-৳{disc.toFixed(2)}</span></div>
            <div style={{ display:'flex', justifyContent:'space-between', color:t.text, fontWeight:700, borderTop:`1px solid ${t.border}`, paddingTop:4, marginTop:2 }}><span>নেট</span><span style={{fontFamily:t.fontMono}}>৳{(sub-disc).toFixed(2)}</span></div>
          </div>);
        })()}
        <Btn type="submit" variant="green" sx={{justifyContent:'center'}} t={t}><Icon d={icons.plus} size={16} stroke="#fff"/> কার্টে যোগ করুন</Btn>
      </form>

      {cart.length>0&&(
        <div style={{ marginTop:16, borderTop:`1px solid ${t.border}`, paddingTop:14 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
            <span style={{ fontFamily:t.fontHead, fontWeight:700, fontSize:13, color:t.text2 }}>কার্ট <Badge color={t.green}>{cart.length}</Badge></span>
            <button onClick={()=>setCart([])} style={{ background:'none', border:'none', color:t.red, fontSize:11, cursor:'pointer', fontFamily:t.fontHead }}>সব মুছুন</button>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {cart.map((item,i)=>(
              <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:t.surface2, borderRadius:8, padding:'8px 12px' }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:12, fontWeight:600, color:t.text, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.productName}</div>
                  <div style={{ fontSize:11, color:t.text3, fontFamily:t.fontMono }}>
                    ×{item.qty} × ৳{item.finalUnitPrice.toFixed(2)}
                    {item.isCustomPrice&&<span style={{ marginLeft:5, fontSize:10, color:item.finalUnitPrice>item.originalPrice?t.green:t.accent, fontFamily:"'Syne', sans-serif", fontWeight:700 }}>({item.finalUnitPrice>item.originalPrice?'↑':'↓'})</span>}
                    {item.discount>0?` (-৳${item.discount})`:''}</div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:4, marginLeft:8 }}>
                  <button onClick={()=>setCart(prev=>prev.map((c,j)=>j===i&&c.qty>1?{...c,qty:c.qty-1}:c))} style={{ width:22,height:22,borderRadius:6,background:t.surface,border:`1px solid ${t.border}`,cursor:'pointer',color:t.text2,fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,flexShrink:0 }}>−</button>
                  <span style={{ fontFamily:t.fontMono, fontSize:13, fontWeight:700, color:t.text, minWidth:24, textAlign:'center' }}>{item.qty}</span>
                  <button onClick={()=>setCart(prev=>{
                    const stock=inventory.find(inv=>inv.id===item.productId)?.stock||0;
                    const totalInCart=prev.filter(c=>c.productId===item.productId).reduce((a,c)=>a+c.qty,0);
                    if(totalInCart>=stock){showToast(`${item.productName} — সর্বোচ্চ স্টক ${stock}`,'warning');return prev;}
                    return prev.map((c,j)=>j===i?{...c,qty:c.qty+1}:c);
                  })} style={{ width:22,height:22,borderRadius:6,background:t.surface,border:`1px solid ${t.border}`,cursor:'pointer',color:t.text2,fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,flexShrink:0 }}>+</button>
                  <span style={{ fontFamily:t.fontMono, fontSize:12, fontWeight:700, color:t.green, minWidth:44, textAlign:'right' }}>৳{(item.qty*item.finalUnitPrice).toFixed(0)}</span>
                  <button onClick={()=>setCart(cart.filter((_,j)=>j!==i))} style={{ background:'none', border:'none', color:t.red, cursor:'pointer', padding:2 }}><Icon d={icons.trash} size={13}/></button>
                </div>
              </div>
            ))}
          </div>
          <div style={{ background:t.surface2, borderRadius:10, padding:'10px 14px', display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:10 }}>
            <span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:14, color:t.text }}>মোট বিল</span>
            <span style={{ fontFamily:t.fontMono, fontSize:18, fontWeight:700, color:t.green }}>৳{cartTotal.toFixed(2)}</span>
          </div>
          <Btn onClick={checkout} variant="green" disabled={loading} sx={{ width:'100%', justifyContent:'center', padding:'12px', marginTop:8 }} t={t}><Icon d={icons.check} size={16} stroke="#fff"/> বিক্রয় সম্পন্ন করুন ({cart.length}টি)</Btn>
        </div>
      )}
    </>
  );
};

// ─── Purchase Form Content ────────────────────────────────────────────────────
const PurchaseFormContent = ({ t, pForm, setPForm, products, pCart, setPCart, pCartTotal, addToPCart, pCheckout, loading, showToast, isMobile }) => {
  const [barcodeInput,setBarcodeInput]=useState('');
  const [showCamera,setShowCamera]=useState(false);
  const barcodeRef=useRef(null);
  const barcodeInputRef=useRef('');
  const productOptions=products.map(p=>({value:p.id,label:p.name,sub:p.type}));
  useEffect(()=>{barcodeInputRef.current=barcodeInput;},[barcodeInput]);

  const resolveBarcode=useCallback((code)=>{ const val=(code||barcodeInputRef.current).trim();if(!val)return;const p=products.find(x=>String(x.barcode).trim()===val);if(p){playBeep();setPForm(prev=>({...prev,productId:p.id}));showToast(`✓ ${p.name} সিলেক্ট হয়েছে`,'success');}else{showToast(`"${val}" — কোনো পণ্যে নেই`,'warning');}setBarcodeInput('');setTimeout(()=>barcodeRef.current?.focus(),50); },[products,setPForm,showToast]);
  const handleCameraScan=useCallback((code)=>{ resolveBarcode(code);setShowCamera(false); },[resolveBarcode]);

  return (
    <>
      {showCamera&&<CameraScanner onScan={handleCameraScan} onClose={()=>setShowCamera(false)} t={t}/>}
      <div style={{ marginBottom:4 }}>
        <label style={{ fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.text3, textTransform:'uppercase', letterSpacing:0.8, display:'block', marginBottom:5 }}>বারকোড স্ক্যান / টাইপ করুন</label>
        <div style={{ display:'flex', gap:8 }}>
          <div style={{ flex:1, position:'relative' }}>
            <Icon d={icons.barcode} size={15} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:t.blue, pointerEvents:'none' }}/>
            <input ref={barcodeRef} value={barcodeInput} onChange={e=>setBarcodeInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();resolveBarcode(barcodeInput);}}} placeholder="স্ক্যান করুন অথবা কোড লিখুন..." style={{ width:'100%', paddingLeft:34, paddingRight:12, paddingTop:10, paddingBottom:10, background:t.surface2, border:`1px solid ${t.border2}`, borderRadius:10, color:t.text, fontSize:14, outline:'none', fontFamily:"'JetBrains Mono', monospace" }} onFocus={e=>e.target.style.borderColor=t.blue} onBlur={e=>e.target.style.borderColor=t.border2}/>
          </div>
          <button type="button" onClick={()=>resolveBarcode(barcodeInput)} style={{ padding:'10px 14px', background:t.blue+'22', border:`1px solid ${t.blue}40`, borderRadius:10, cursor:'pointer', color:t.blue, fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:12, whiteSpace:'nowrap' }}>OK</button>
          {isMobile&&(<button type="button" onClick={()=>setShowCamera(true)} style={{ padding:'10px 14px', background:'#0d1525', border:`2px solid ${t.blue}60`, borderRadius:10, cursor:'pointer', color:t.blue, display:'flex', alignItems:'center', gap:6, fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:12, whiteSpace:'nowrap', boxShadow:`0 0 12px ${t.blue}30` }}><Icon d={icons.camera} size={16} stroke={t.blue}/><span>ক্যামেরা</span></button>)}
        </div>
        {pForm.productId&&(()=>{ const p=products.find(x=>x.id===pForm.productId);return p?<div style={{ marginTop:5, fontSize:11, color:t.blue, fontFamily:"'Syne', sans-serif", fontWeight:700 }}>✓ {p.name} {p.barcode?`(${p.barcode})`:''}</div>:null; })()}
      </div>
      <form onSubmit={addToPCart} style={{ display:'flex', flexDirection:'column', gap:12 }}>
        <SearchableProductSelect label="অথবা তালিকা থেকে বেছে নিন" value={pForm.productId} onChange={val=>setPForm({...pForm,productId:val})} options={productOptions} placeholder="পণ্য খুঁজুন বা বেছে নিন..." t={t}/>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <Input label="পরিমাণ" style={{fontFamily:t.fontMono}} type="number" step="0.01" required placeholder="0" value={pForm.qty} onChange={e=>setPForm({...pForm,qty:e.target.value})} t={t}/>
          <Input label="একক মূল্য (৳)" style={{fontFamily:t.fontMono}} type="number" step="0.01" required placeholder="0.00" value={pForm.cost} onChange={e=>setPForm({...pForm,cost:e.target.value})} t={t}/>
        </div>
        {pForm.qty>0&&pForm.cost>0&&<div style={{ background:t.surface2, borderRadius:8, padding:'8px 12px', fontSize:12, display:'flex', justifyContent:'space-between', color:t.text2 }}><span>মোট</span><span style={{ fontFamily:t.fontMono, fontWeight:700, color:t.blue }}>৳{(parseNum(pForm.qty)*parseNum(pForm.cost)).toFixed(2)}</span></div>}
        <Btn type="submit" variant="blue" sx={{justifyContent:'center'}} t={t}><Icon d={icons.plus} size={16} stroke="#fff"/> তালিকায় যোগ</Btn>
      </form>
      {pCart.length>0&&(
        <div style={{ marginTop:14, borderTop:`1px solid ${t.border}`, paddingTop:12 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
            <span style={{ fontFamily:t.fontHead, fontWeight:700, fontSize:13, color:t.text2 }}>তালিকা <Badge color={t.blue}>{pCart.length}</Badge></span>
            <button onClick={()=>setPCart([])} style={{ background:'none',border:'none',color:t.red,fontSize:11,cursor:'pointer',fontFamily:t.fontHead }}>সব মুছুন</button>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {pCart.map((item,i)=>(
              <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:t.surface2, borderRadius:8, padding:'8px 12px' }}>
                <div style={{ flex:1, minWidth:0 }}><div style={{ fontSize:12, fontWeight:600, color:t.text, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.productName}</div><div style={{ fontSize:11, color:t.text3, fontFamily:t.fontMono }}>×{item.qty} × ৳{item.cost}</div></div>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}><span style={{ fontFamily:t.fontMono, fontSize:12, color:t.blue }}>৳{(item.qty*item.cost).toFixed(0)}</span><button onClick={()=>setPCart(pCart.filter((_,j)=>j!==i))} style={{ background:'none',border:'none',color:t.red,cursor:'pointer' }}><Icon d={icons.trash} size={13}/></button></div>
              </div>
            ))}
          </div>
          <div style={{ background:t.surface2, borderRadius:10, padding:'10px 14px', display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8 }}><span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.text }}>মোট খরচ</span><span style={{ fontFamily:t.fontMono, fontSize:16, fontWeight:700, color:t.blue }}>৳{pCartTotal.toFixed(2)}</span></div>
          <Btn onClick={pCheckout} variant="blue" disabled={loading} sx={{ width:'100%', justifyContent:'center', padding:'11px', marginTop:8 }} t={t}><Icon d={icons.check} size={16} stroke="#fff"/> ক্রয় সম্পন্ন করুন ({pCart.length}টি)</Btn>
        </div>
      )}
    </>
  );
};

// ─── Setup Barcode Field ──────────────────────────────────────────────────────
const SetupBarcodeField = ({ value, onChange, onScannedBarcode, products, t, isMobile }) => {
  const inputRef=useRef(null); const buf=useRef(''); const timer=useRef(null); const [showCamera,setShowCamera]=useState(false);
  const handleGlobalKey=useCallback((e)=>{ const tag=document.activeElement?.tagName?.toLowerCase(); const isOtherInput=(tag==='input'||tag==='textarea'||tag==='select')&&document.activeElement!==inputRef.current; if(isOtherInput)return; if(e.key==='Enter'){if(buf.current.length>=3){playBeep();onScannedBarcode(buf.current);}buf.current='';clearTimeout(timer.current);}else if(e.key.length===1){buf.current+=e.key;clearTimeout(timer.current);timer.current=setTimeout(()=>{if(buf.current.length>=3){playBeep();onScannedBarcode(buf.current);}buf.current='';},80);} },[onScannedBarcode]);
  useEffect(()=>{ window.addEventListener('keydown',handleGlobalKey); return()=>{window.removeEventListener('keydown',handleGlobalKey);clearTimeout(timer.current);}; },[handleGlobalKey]);
  const autoCode=useMemo(()=>'BC'+Date.now().toString().slice(-8),[]);
  const handleCameraScan=useCallback((code)=>{ onScannedBarcode(code);setShowCamera(false); },[onScannedBarcode]);
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
      {showCamera&&<CameraScanner onScan={handleCameraScan} onClose={()=>setShowCamera(false)} t={t}/>}
      <label style={{ fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.text3, textTransform:'uppercase', letterSpacing:0.8 }}>বারকোড</label>
      <div style={{ display:'flex', gap:8 }}>
        <div style={{ flex:1, position:'relative' }}>
          <Icon d={icons.barcode} size={15} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:t.accent, pointerEvents:'none' }}/>
          <input ref={inputRef} value={value} onChange={e=>onChange(e.target.value)} placeholder={`স্ক্যান করুন (ফাঁকা = auto: ${autoCode})`} style={{ width:'100%', paddingLeft:34, paddingRight:value?36:12, paddingTop:11, paddingBottom:11, background:t.surface2, border:`1px solid ${value?t.accent:t.border2}`, borderRadius:10, color:t.text, fontSize:13, outline:'none', fontFamily:"'JetBrains Mono', monospace" }} onFocus={e=>e.target.style.borderColor=t.accent} onBlur={e=>e.target.style.borderColor=value?t.accent:t.border2}/>
          {value&&<button type="button" onClick={()=>onChange('')} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:t.text3, fontSize:16, lineHeight:1 }}>×</button>}
        </div>
        {isMobile&&(<button type="button" onClick={()=>setShowCamera(true)} style={{ padding:'11px 14px', background:t.accent+'18', border:`2px solid ${t.accent}50`, borderRadius:10, cursor:'pointer', color:t.accent, display:'flex', alignItems:'center', gap:6, fontFamily:"'Syne', sans-serif", fontWeight:700, fontSize:12, whiteSpace:'nowrap', flexShrink:0 }}><Icon d={icons.camera} size={16} stroke={t.accent}/><span>ক্যামেরা</span></button>)}
      </div>
      <div style={{ fontSize:11, color:value?t.accent:t.text3, fontFamily:"'Syne', sans-serif" }}>
        {value?(()=>{ const dup=products.find(p=>p.barcode===value);return dup?<span style={{color:t.red}}>⚠ "{value}" আগেই {dup.name}-এ আছে!</span>:<span>✓ এই কোড ব্যবহার হবে</span>; })():'⚡ ফাঁকা রাখলে স্বয়ংক্রিয়ভাবে তৈরি হবে'}
      </div>
    </div>
  );
};

// ─── ADMIN LOGIN ──────────────────────────────────────────────────────────────
const AdminLogin = ({ onSuccess, onCancel, t }) => {
  const [pw,setPw]=useState(''); const [showPw,setShowPw]=useState(false); const [shake,setShake]=useState(false); const [attempts,setAttempts]=useState(0);
  const handleSubmit=(e)=>{ e.preventDefault(); if(pw===ADMIN_PASSWORD){onSuccess();}else{setShake(true);setAttempts(a=>a+1);setPw('');setTimeout(()=>setShake(false),400);} };
  return (
    <div style={{ position:'fixed', inset:0, background:t.modalBg, zIndex:800, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div className="slide-up" style={{ background:t.surface, border:`2px solid ${t.orange}40`, borderRadius:24, padding:32, maxWidth:360, width:'100%', textAlign:'center' }}>
        <div style={{ width:64, height:64, background:`linear-gradient(135deg, ${t.orange}30, ${t.orange}10)`, border:`2px solid ${t.orange}50`, borderRadius:18, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px', animation:'adminGlow 2s infinite' }}>
          <Icon d={icons.lock} size={28} stroke={t.orange}/>
        </div>
        <h2 style={{ fontFamily:t.fontHead, fontSize:20, fontWeight:800, color:t.text, marginBottom:6 }}>Admin Panel</h2>
        <p style={{ color:t.text3, fontSize:13, marginBottom:24 }}>পাসওয়ার্ড দিয়ে প্রবেশ করুন</p>
        {attempts>=3&&(<div style={{ background:t.red+'18', border:`1px solid ${t.red}40`, borderRadius:10, padding:'10px 14px', marginBottom:16, fontSize:12, color:t.red, fontFamily:t.fontHead, fontWeight:700 }}>⚠ {attempts} বার ভুল হয়েছে!</div>)}
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div className={shake?'shake':''} style={{ position:'relative' }}>
            <input type={showPw?'text':'password'} value={pw} onChange={e=>setPw(e.target.value)} placeholder="পাসওয়ার্ড..." autoFocus
              style={{ width:'100%', padding:'13px 44px 13px 16px', background:t.surface2, border:`1px solid ${shake?t.red:t.border2}`, borderRadius:12, color:t.text, fontSize:16, outline:'none', fontFamily:t.fontMono, letterSpacing:2, textAlign:'center', transition:'border 0.2s' }}/>
            <button type="button" onClick={()=>setShowPw(v=>!v)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:t.text3, cursor:'pointer', padding:4 }}>
              <Icon d={showPw?icons.eyeOff:icons.eye} size={16}/>
            </button>
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <Btn type="submit" variant="orange" sx={{ flex:1, justifyContent:'center', padding:'13px' }} t={t}><Icon d={icons.unlock} size={16} stroke="#fff"/> প্রবেশ করুন</Btn>
            <Btn onClick={onCancel} variant="ghost" sx={{ flex:1, justifyContent:'center' }} t={t}>বাতিল</Btn>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── EDIT MODAL ───────────────────────────────────────────────────────────────
const EditModal = ({ show, onClose, title, children, t }) => {
  if (!show) return null;
  return (
    <div style={{ position:'fixed', inset:0, background:t.modalBg, zIndex:850, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div className="slide-up" style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:20, padding:28, maxWidth:440, width:'100%', maxHeight:'90vh', overflowY:'auto' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, paddingBottom:14, borderBottom:`1px solid ${t.border}` }}>
          <span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:16, color:t.text }}>{title}</span>
          <button onClick={onClose} style={{ background:t.surface2, border:'none', borderRadius:8, padding:'6px 12px', color:t.text2, cursor:'pointer', fontSize:12, fontFamily:t.fontHead, fontWeight:700 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── DELETE CONFIRM ───────────────────────────────────────────────────────────
const DeleteConfirm = ({ show, onConfirm, onCancel, message, t }) => {
  if (!show) return null;
  return (
    <div style={{ position:'fixed', inset:0, background:t.modalBg, zIndex:900, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div className="slide-up" style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:20, padding:28, maxWidth:340, width:'100%', textAlign:'center' }}>
        <div style={{ width:52, height:52, background:t.red+'18', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px' }}><Icon d={icons.trash} size={26} stroke={t.red}/></div>
        <h3 style={{ fontFamily:t.fontHead, fontSize:16, fontWeight:800, marginBottom:8, color:t.text }}>নিশ্চিত করুন</h3>
        <p style={{ color:t.text3, fontSize:13, lineHeight:1.6, marginBottom:22 }}>{message}</p>
        <div style={{ display:'flex', gap:10 }}>
          <Btn onClick={onConfirm} variant="danger" sx={{ flex:1, justifyContent:'center' }} t={t}><Icon d={icons.trash} size={14} stroke="#fff"/> হ্যাঁ, ডিলিট করুন</Btn>
          <Btn onClick={onCancel} variant="ghost" sx={{ flex:1, justifyContent:'center' }} t={t}>বাতিল</Btn>
        </div>
      </div>
    </div>
  );
};

// ─── ADMIN PANEL ──────────────────────────────────────────────────────────────
const AdminPanel = ({ t, isMobile, products, sales, purchases, inventory, scriptUrl, backupUrl, showToast, setBackupStatus, refreshData, loading, setLoading }) => {
  const [adminTab,setAdminTab]=useState('sales');
  const [search,setSearch]=useState('');
  const [editTarget,setEditTarget]=useState(null);
  const [editForm,setEditForm]=useState({});
  const [deleteTarget,setDeleteTarget]=useState(null);

  const adminTabs=[
    {id:'sales',label:'বিক্রয়',icon:'trending',color:t.green},
    {id:'purchases',label:'ক্রয়',icon:'cart',color:t.blue},
    {id:'products',label:'পণ্য',icon:'box',color:t.accent},
  ];

  const postData=async(payload)=>{
    const primary=fetch(scriptUrl,{method:'POST',mode:'no-cors',body:JSON.stringify(payload)});
    if(backupUrl){
      setBackupStatus('writing');
      const backup=fetch(backupUrl,{method:'POST',mode:'no-cors',body:JSON.stringify(payload)}).then(()=>{setBackupStatus('ok');setTimeout(()=>setBackupStatus('idle'),4000);}).catch(()=>{setBackupStatus('error');setTimeout(()=>setBackupStatus('idle'),6000);});
      await Promise.all([primary,backup]);
    } else { await primary; }
  };

  const openEdit=(type,data,rowIndex)=>{
    setEditTarget({type,data,rowIndex});
    if(type==='sale'||type==='purchase') setEditForm({qty:data.qty,price:data.price});
    else if(type==='product') setEditForm({name:data.name,type:data.type,salePrice:data.salePrice});
  };

  const saveEdit=async()=>{
    if(!editTarget)return;
    setLoading(true);
    try {
      await postData({type:'edit',editType:editTarget.type,rowIndex:editTarget.rowIndex,data:editForm});
      showToast('সফলভাবে আপডেট হয়েছে ✓','success');
      setEditTarget(null); setTimeout(refreshData,1200);
    } catch{showToast('সমস্যা হয়েছে','error');}
    finally{setLoading(false);}
  };

  const confirmDelete=async()=>{
    if(!deleteTarget)return;
    setLoading(true);
    try {
      await postData({type:'delete',deleteType:deleteTarget.type,rowIndex:deleteTarget.rowIndex});
      showToast('ডিলিট সম্পন্ন হয়েছে','success');
      setDeleteTarget(null); setTimeout(refreshData,1200);
    } catch{showToast('সমস্যা হয়েছে','error');}
    finally{setLoading(false);}
  };

  const filteredSales=useMemo(()=>sales.map((s,i)=>({...s,_idx:i})).filter(s=>s.name.toLowerCase().includes(search.toLowerCase())).reverse(),[sales,search]);
  const filteredPurchases=useMemo(()=>purchases.map((p,i)=>({...p,_idx:i})).filter(p=>p.name.toLowerCase().includes(search.toLowerCase())).reverse(),[purchases,search]);
  const filteredProducts=useMemo(()=>products.map((p,i)=>({...p,_idx:i})).filter(p=>p.name.toLowerCase().includes(search.toLowerCase())),[products,search]);

  const rowStyle=(i)=>({display:'flex',alignItems:'center',gap:8,padding:isMobile?'10px 14px':'10px 16px',borderBottom:`1px solid ${t.border}`,background:i%2===0?'transparent':t.surface2+'40'});

  const actionBtns=(type,item,rowIndex)=>(
    <div style={{ display:'flex', gap:6, flexShrink:0 }}>
      <button onClick={()=>openEdit(type,item,rowIndex)} style={{ background:t.blue+'20', border:`1px solid ${t.blue}40`, borderRadius:7, padding:'5px 9px', cursor:'pointer', color:t.blue, display:'flex', alignItems:'center', gap:4, fontSize:11, fontFamily:t.fontHead, fontWeight:700, WebkitTapHighlightColor:'transparent' }}>
        <Icon d={icons.edit} size={12}/>{isMobile?'':'এডিট'}
      </button>
      <button onClick={()=>setDeleteTarget({type,data:item,rowIndex})} style={{ background:t.red+'20', border:`1px solid ${t.red}40`, borderRadius:7, padding:'5px 9px', cursor:'pointer', color:t.red, display:'flex', alignItems:'center', gap:4, fontSize:11, fontFamily:t.fontHead, fontWeight:700, WebkitTapHighlightColor:'transparent' }}>
        <Icon d={icons.trash} size={12}/>{isMobile?'':'ডিলিট'}
      </button>
    </div>
  );

  return (
    <div className="fade-in">
      <div style={{ background:`linear-gradient(135deg, ${t.orange}18, ${t.orange}08)`, border:`1px solid ${t.orange}40`, borderRadius:16, padding:isMobile?'14px 16px':'18px 24px', marginBottom:16, display:'flex', alignItems:'center', gap:14 }}>
        <div style={{ width:44, height:44, background:`linear-gradient(135deg, ${t.orange}40, ${t.orange}20)`, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, animation:'adminGlow 2s infinite' }}>
          <Icon d={icons.shield} size={22} stroke={t.orange}/>
        </div>
        <div>
          <div style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:isMobile?15:17, color:t.orange }}>Admin Control Panel</div>
          <div style={{ fontSize:12, color:t.text3, marginTop:2 }}>বিক্রয়, ক্রয় ও পণ্য এডিট এবং ডিলিট করুন</div>
        </div>
        <div style={{ marginLeft:'auto', textAlign:'right' }}>
          <div style={{ fontSize:10, fontFamily:t.fontHead, color:t.orange, fontWeight:700, textTransform:'uppercase' }}>সতর্কতা</div>
          <div style={{ fontSize:11, color:t.text3 }}>Google Sheet সরাসরি পরিবর্তন হবে</div>
        </div>
      </div>

      <div style={{ display:'flex', gap:6, marginBottom:14, background:t.surface, border:`1px solid ${t.border}`, borderRadius:12, padding:6 }}>
        {adminTabs.map(tab=>(
          <button key={tab.id} onClick={()=>setAdminTab(tab.id)} style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:isMobile?'9px 6px':'10px 14px', border:'none', cursor:'pointer', borderRadius:8, fontFamily:t.fontHead, fontWeight:700, fontSize:isMobile?12:13, background:adminTab===tab.id?tab.color+'25':'transparent', color:adminTab===tab.id?tab.color:t.text3, transition:'all 0.2s', WebkitTapHighlightColor:'transparent' }}>
            <Icon d={icons[tab.icon]} size={15} stroke={adminTab===tab.id?tab.color:t.text3}/>{tab.label}
          </button>
        ))}
      </div>

      <div style={{ position:'relative', marginBottom:14 }}>
        <Icon d={icons.search} size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:t.text3 }}/>
        <input type="text" placeholder="পণ্যের নাম দিয়ে খুঁজুন..." value={search} onChange={e=>setSearch(e.target.value)} style={{ width:'100%', paddingLeft:36, paddingRight:12, paddingTop:11, paddingBottom:11, background:t.surface, border:`1px solid ${t.border}`, borderRadius:10, color:t.text, fontSize:13, outline:'none', fontFamily:t.fontBody }}/>
      </div>

      {adminTab==='sales'&&(
        <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, overflow:'hidden' }}>
          <div style={{ padding:'12px 16px', borderBottom:`1px solid ${t.border}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.green, textTransform:'uppercase', letterSpacing:1 }}>বিক্রয় ({filteredSales.length})</span>
            <span style={{ fontSize:11, color:t.text3, fontFamily:t.fontHead }}>সাম্প্রতিক সবার আগে</span>
          </div>
          {filteredSales.length===0&&<div style={{ padding:40, textAlign:'center', color:t.text3 }}>কোনো বিক্রয় নেই</div>}
          {filteredSales.map((s,i)=>(
            <div key={s._idx} style={rowStyle(i)}>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:700, color:t.text, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.name}</div>
                <div style={{ fontSize:11, color:t.text3, fontFamily:t.fontMono, marginTop:2 }}><span style={{color:t.blue}}>×{s.qty}</span> · <span style={{color:t.green}}>৳{s.price.toFixed(2)}</span> · <span>{s.date?.split(',')[0]}</span></div>
              </div>
              <div style={{ flexShrink:0, textAlign:'right', marginRight:8 }}><div style={{ fontFamily:t.fontMono, fontSize:13, fontWeight:700, color:t.green }}>৳{(s.qty*s.price).toFixed(0)}</div></div>
              {actionBtns('sale',s,s._idx)}
            </div>
          ))}
        </div>
      )}

      {adminTab==='purchases'&&(
        <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, overflow:'hidden' }}>
          <div style={{ padding:'12px 16px', borderBottom:`1px solid ${t.border}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.blue, textTransform:'uppercase', letterSpacing:1 }}>ক্রয় ({filteredPurchases.length})</span>
            <span style={{ fontSize:11, color:t.text3, fontFamily:t.fontHead }}>সাম্প্রতিক সবার আগে</span>
          </div>
          {filteredPurchases.length===0&&<div style={{ padding:40, textAlign:'center', color:t.text3 }}>কোনো ক্রয় নেই</div>}
          {filteredPurchases.map((p,i)=>(
            <div key={p._idx} style={rowStyle(i)}>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:700, color:t.text, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.name}</div>
                <div style={{ fontSize:11, color:t.text3, fontFamily:t.fontMono, marginTop:2 }}><span style={{color:t.blue}}>×{p.qty}</span> · <span style={{color:t.accent}}>৳{p.price.toFixed(2)}/unit</span> · <span>{p.date?.split(',')[0]}</span></div>
              </div>
              <div style={{ flexShrink:0, textAlign:'right', marginRight:8 }}><div style={{ fontFamily:t.fontMono, fontSize:13, fontWeight:700, color:t.blue }}>৳{(p.qty*p.price).toFixed(0)}</div></div>
              {actionBtns('purchase',p,p._idx)}
            </div>
          ))}
        </div>
      )}

      {adminTab==='products'&&(
        <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, overflow:'hidden' }}>
          <div style={{ padding:'12px 16px', borderBottom:`1px solid ${t.border}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.accent, textTransform:'uppercase', letterSpacing:1 }}>পণ্য ({filteredProducts.length})</span>
            <span style={{ fontSize:11, color:t.red, fontFamily:t.fontHead, fontWeight:700 }}>⚠ ডিলিট করলে ইতিহাস নষ্ট হবে!</span>
          </div>
          {filteredProducts.length===0&&<div style={{ padding:40, textAlign:'center', color:t.text3 }}>কোনো পণ্য নেই</div>}
          {filteredProducts.map((p,i)=>{
            const inv=inventory.find(x=>x.id===p.id); const stock=inv?.stock||0; const isLow=stock<LOW_STOCK; const isOut=stock<=0;
            return(
              <div key={p._idx} style={rowStyle(i)}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13, fontWeight:700, color:t.text, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.name}</div>
                  <div style={{ fontSize:11, color:t.text3, fontFamily:t.fontMono, marginTop:2 }}>
                    <span style={{textTransform:'uppercase'}}>{p.type}</span> · <span style={{color:t.green}}>৳{p.salePrice.toFixed(2)}</span> · <span style={{color:isOut?t.red:isLow?t.accent:t.green}}>স্টক:{stock.toFixed(1)}</span>
                    {p.barcode&&<span style={{color:t.accent,marginLeft:6}}>[{p.barcode}]</span>}
                  </div>
                </div>
                {actionBtns('product',p,p._idx)}
              </div>
            );
          })}
        </div>
      )}

      <EditModal show={!!editTarget} onClose={()=>setEditTarget(null)} title={editTarget?.type==='sale'?'🟢 বিক্রয় এডিট':editTarget?.type==='purchase'?'🔵 ক্রয় এডিট':'📦 পণ্য এডিট'} t={t}>
        {editTarget&&(
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div style={{ background:t.surface2, borderRadius:10, padding:'10px 14px', fontSize:12 }}>
              <div style={{ color:t.text3, marginBottom:4, fontFamily:t.fontHead, fontWeight:700, fontSize:10, textTransform:'uppercase' }}>বর্তমান তথ্য</div>
              <div style={{ color:t.text, fontFamily:t.fontMono }}>
                {editTarget.type==='product'?<span>{editTarget.data.name} · {editTarget.data.type} · ৳{editTarget.data.salePrice}</span>:<span>{editTarget.data.name} · ×{editTarget.data.qty} · ৳{editTarget.data.price} · {editTarget.data.date?.split(',')[0]}</span>}
              </div>
            </div>
            {(editTarget.type==='sale'||editTarget.type==='purchase')&&(
              <>
                <Input label="পরিমাণ" type="number" step="0.01" value={editForm.qty} onChange={e=>setEditForm({...editForm,qty:e.target.value})} t={t} style={{fontFamily:t.fontMono}}/>
                <Input label={editTarget.type==='sale'?'বিক্রয় মূল্য (৳)':'ক্রয় মূল্য (৳)'} type="number" step="0.01" value={editForm.price} onChange={e=>setEditForm({...editForm,price:e.target.value})} t={t} style={{fontFamily:t.fontMono}}/>
                {editForm.qty&&editForm.price&&(<div style={{ background:editTarget.type==='sale'?t.green+'12':t.blue+'12', borderRadius:8, padding:'8px 12px', display:'flex', justifyContent:'space-between', fontSize:12 }}><span style={{color:t.text2}}>নতুন মোট</span><span style={{ fontFamily:t.fontMono, fontWeight:700, color:editTarget.type==='sale'?t.green:t.blue }}>৳{(parseNum(editForm.qty)*parseNum(editForm.price)).toFixed(2)}</span></div>)}
              </>
            )}
            {editTarget.type==='product'&&(
              <>
                <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
                  <label style={{ fontSize:11, fontFamily:"'Syne', sans-serif", fontWeight:700, color:t.text3, textTransform:'uppercase', letterSpacing:0.8 }}>পণ্যের নাম</label>
                  <input value={editForm.name} onChange={e=>setEditForm({...editForm,name:e.target.value})} style={{ width:'100%', padding:'11px 14px', background:t.surface2, border:`1px solid ${t.border2}`, borderRadius:10, color:t.text, fontSize:15, outline:'none', fontFamily:t.fontBody }}/>
                </div>
                <Select label="Unit Type" value={editForm.type} onChange={e=>setEditForm({...editForm,type:e.target.value})} t={t}>
                  <option value="UNIT">Unit / Piece</option><option value="KG">Kilogram (KG)</option><option value="LTR">Liter (LTR)</option><option value="BOX">Box</option><option value="PCS">Pcs</option><option value="DOZEN">Dozen</option>
                </Select>
                <Input label="বিক্রয় মূল্য (৳)" type="number" step="0.01" value={editForm.salePrice} onChange={e=>setEditForm({...editForm,salePrice:e.target.value})} t={t} style={{fontFamily:t.fontMono}}/>
              </>
            )}
            <div style={{ display:'flex', gap:10, marginTop:4 }}>
              <Btn onClick={saveEdit} variant="primary" disabled={loading} sx={{ flex:1, justifyContent:'center', padding:'12px' }} t={t}><Icon d={icons.save} size={16} stroke="#fff"/> সেভ করুন</Btn>
              <Btn onClick={()=>setEditTarget(null)} variant="ghost" sx={{ flex:1, justifyContent:'center' }} t={t}>বাতিল</Btn>
            </div>
            <div style={{ background:t.orange+'12', border:`1px solid ${t.orange}30`, borderRadius:8, padding:'9px 12px', fontSize:11, color:t.orange, display:'flex', alignItems:'flex-start', gap:7 }}>
              <Icon d={icons.alert} size={14} stroke={t.orange} style={{ flexShrink:0, marginTop:1 }}/>
              <span>সেভ করলে Google Sheet সরাসরি আপডেট হবে এবং স্টক ও হিসাব পরিবর্তন হবে।</span>
            </div>
          </div>
        )}
      </EditModal>

      <DeleteConfirm show={!!deleteTarget} onConfirm={confirmDelete} onCancel={()=>setDeleteTarget(null)}
        message={deleteTarget?.type==='product'?`"${deleteTarget?.data?.name}" পণ্যটি ডিলিট করলে সমস্ত ইতিহাস ক্ষতিগ্রস্ত হতে পারে। নিশ্চিত?`:`"${deleteTarget?.data?.name}" এর এই ${deleteTarget?.type==='sale'?'বিক্রয়':'ক্রয়'} রেকর্ডটি ডিলিট করবেন? স্টক হিসাব পরিবর্তন হবে।`}
        t={t}/>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [darkMode,setDarkMode]=useState(true);
  const t=darkMode?DARK:LIGHT;
  const isMobile=useIsMobile();

  const [scriptUrl,setScriptUrl]=useState(()=>{try{return localStorage.getItem('store_script_url')||'';}catch{return'';}});
  const [backupUrl,setBackupUrl]=useState(()=>{try{return localStorage.getItem('store_backup_url')||'';}catch{return'';}});
  const [inputUrl,setInputUrl]=useState('');
  const [inputBackupUrl,setInputBackupUrl]=useState('');
  const [backupStatus,setBackupStatus]=useState('idle');
  const [backupSectionOpen,setBackupSectionOpen]=useState(()=>{try{return!localStorage.getItem('store_backup_url');}catch{return true;}});
  const [settingsBackupInput,setSettingsBackupInput]=useState('');
  const [showRemoveBackupConfirm,setShowRemoveBackupConfirm]=useState(false);

  const [activeTab,setActiveTab]=useState('dashboard');
  const [products,setProducts]=useState([]);
  const [purchases,setPurchases]=useState([]);
  const [sales,setSales]=useState([]);
  const [loading,setLoading]=useState(false);
  const [toast,setToast]=useState({show:false,message:'',type:'info'});
  const [search,setSearch]=useState('');
  const [stockFilter,setStockFilter]=useState('all');
  const [stockSort,setStockSort]=useState('default');
  const [selectedMonth,setSelectedMonth]=useState('');
  const [showLogout,setShowLogout]=useState(false);
  const [showSaleForm,setShowSaleForm]=useState(false);
  const [showPurchaseForm,setShowPurchaseForm]=useState(false);
  const [cart,setCart]=useState([]);
  // ── cartForm now includes customPrice ──
  const [cartForm,setCartForm]=useState({productId:'',qty:'',discount:'0',customPrice:''});
  const [pCart,setPCart]=useState([]);
  const [pForm,setPForm]=useState({productId:'',qty:'',cost:''});
  const [prodForm,setProdForm]=useState({name:'',type:'UNIT',price:'',barcode:''});

  const [showAdminLogin,setShowAdminLogin]=useState(false);
  const [adminAuthenticated,setAdminAuthenticated]=useState(false);
const [statsMode, setStatsMode] = useState('monthly');
  const showToast=(message,type='info')=>{ setToast({show:true,message,type}); setTimeout(()=>setToast(t=>({...t,show:false})),3000); };

  useEffect(()=>{if(scriptUrl)refreshData();},[scriptUrl]);

  const refreshData=async()=>{
    setLoading(true);
    try {
      const res=await fetch(scriptUrl+'?t='+Date.now());
      const data=await res.json();
      setProducts(data.products.map(p=>({id:p[0],name:p[1],type:p[2],salePrice:parseFloat(p[3]),barcode:p[4]!=null?String(p[4]).trim():''})));
      setPurchases(data.purchases.map(p=>({date:p[0],name:p[1],qty:parseFloat(p[2]),price:parseFloat(p[3]),pid:p[5]})));
      setSales(data.sales.map(s=>({date:s[0],name:s[1],qty:parseFloat(s[2]),price:parseFloat(s[3]),pid:s[5]})));
      showToast('ডেটা আপডেট হয়েছে ✓','success');
    } catch{showToast('সংযোগে সমস্যা হয়েছে','error');}
    finally{setLoading(false);}
  };

  const postData=async(payload)=>{
    const primaryWrite=fetch(scriptUrl,{method:'POST',mode:'no-cors',body:JSON.stringify(payload)});
    if(backupUrl){
      setBackupStatus('writing');
      const backupWrite=fetch(backupUrl,{method:'POST',mode:'no-cors',body:JSON.stringify(payload)}).then(()=>{setBackupStatus('ok');setTimeout(()=>setBackupStatus('idle'),4000);}).catch(()=>{setBackupStatus('error');showToast('⚠ Backup শিটে লেখা যায়নি!','warning');setTimeout(()=>setBackupStatus('idle'),6000);});
      await Promise.all([primaryWrite,backupWrite]);
    } else{await primaryWrite;}
  };

  const handleConnect=(e)=>{
    e.preventDefault();
    if(!inputUrl.startsWith('http'))return showToast('সঠিক Primary URL দিন','error');
    try{localStorage.setItem('store_script_url',inputUrl);if(inputBackupUrl){localStorage.setItem('store_backup_url',inputBackupUrl);}else{localStorage.removeItem('store_backup_url');}}catch{}
    setScriptUrl(inputUrl);setBackupUrl(inputBackupUrl);
  };

  const handleDisconnect=()=>{
    try{localStorage.removeItem('store_script_url');localStorage.removeItem('store_backup_url');}catch{}
    setScriptUrl('');setBackupUrl('');setProducts([]);setPurchases([]);setSales([]);setAdminAuthenticated(false);setShowLogout(false);
  };

  const saveBackupUrl=()=>{
    if(settingsBackupInput&&!settingsBackupInput.startsWith('http'))return showToast('সঠিক URL দিন','error');
    try{if(settingsBackupInput)localStorage.setItem('store_backup_url',settingsBackupInput);else localStorage.removeItem('store_backup_url');}catch{}
    setBackupUrl(settingsBackupInput);if(settingsBackupInput)setBackupSectionOpen(false);
    showToast(settingsBackupInput?'Backup Sheet সংযুক্ত! 🛡':'Backup সরানো হয়েছে',settingsBackupInput?'success':'info');
  };

  const confirmRemoveBackup=()=>{
    try{localStorage.removeItem('store_backup_url');}catch{}
    setBackupUrl('');setSettingsBackupInput('');setShowRemoveBackupConfirm(false);setBackupSectionOpen(true);
    showToast('Backup সরানো হয়েছে','info');
  };

  const inventory=useMemo(()=>{
    const inv={};
    products.forEach(p=>inv[p.id]={...p,stock:0,costTotal:0,costQty:0});
    purchases.forEach(p=>{if(inv[p.pid]){inv[p.pid].stock+=p.qty;inv[p.pid].costTotal+=p.qty*p.price;inv[p.pid].costQty+=p.qty;}});
    sales.forEach(s=>{if(inv[s.pid])inv[s.pid].stock-=s.qty;});
    return Object.values(inv);
  },[products,purchases,sales]);


  const parseDate=(str)=>{const bnMap={'০':'0','১':'1','২':'2','৩':'3','৪':'4','৫':'5','৬':'6','৭':'7','৮':'8','৯':'9'};const en=String(str).replace(/[০-৯]/g,d=>bnMap[d]);const m=en.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(!m)return null;return new Date(parseInt(m[3]),parseInt(m[2])-1,parseInt(m[1]));};
  const monthKey=(str)=>{const d=parseDate(str);if(!d||isNaN(d))return null;return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;};

  
  const stats = useMemo(() => {
      const today = new Date();
  const todayKey = `${today.getDate()}/${today.getMonth()+1}/${today.getFullYear()}`;
  const thisMonthKey = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}`;

  const filterSales = statsMode === 'daily'
    ? sales.filter(s => { const d = parseDate(s.date); return d && d.toDateString() === today.toDateString(); })
    : statsMode === 'monthly'
    ? sales.filter(s => monthKey(s.date) === thisMonthKey)
    : sales;

  const filterPurchases = statsMode === 'daily'
    ? purchases.filter(p => { const d = parseDate(p.date); return d && d.toDateString() === today.toDateString(); })
    : statsMode === 'monthly'
    ? purchases.filter(p => monthKey(p.date) === thisMonthKey)
    : purchases;

  let stockVal = 0, lowStock = 0, totalRev = 0, totalCost = 0, totalProfit = 0;
  inventory.forEach(item => {
    const avg = item.costQty > 0 ? item.costTotal / item.costQty : 0;
    stockVal += item.stock * avg;
    if (item.stock < LOW_STOCK) lowStock++;
  });
  filterSales.forEach(s => totalRev += s.qty * s.price);
  filterPurchases.forEach(p => totalCost += p.qty * p.price);
  filterSales.forEach(s => {
    const item = inventory.find(i => i.id === s.pid);
    if (item && item.costQty > 0) totalProfit += (s.price - item.costTotal / item.costQty) * s.qty;
  });
  return { stockVal, lowStock, totalRev, totalCost, totalProfit };
}, [inventory, sales, purchases, statsMode, monthKey]);

  const monthlyReport=useMemo(()=>{
    const map={};
    sales.forEach(s=>{const k=monthKey(s.date);if(!k)return;if(!map[k])map[k]={rev:0,cogs:0,purchaseCost:0,sc:0,pc:0};map[k].rev+=s.qty*s.price;map[k].sc++;const item=inventory.find(i=>i.id===s.pid);if(item&&item.costQty>0)map[k].cogs+=(item.costTotal/item.costQty)*s.qty;});
    purchases.forEach(p=>{const k=monthKey(p.date);if(!k)return;if(!map[k])map[k]={rev:0,cogs:0,purchaseCost:0,sc:0,pc:0};map[k].purchaseCost+=p.qty*p.price;map[k].pc++;});
    return Object.keys(map).sort((a,b)=>b.localeCompare(a)).map(k=>{const[yr,mo]=k.split('-');const label=new Date(+yr,+mo-1,1).toLocaleString('bn-BD',{month:'long',year:'numeric'});return{key:k,label,...map[k],profit:map[k].rev-map[k].cogs};});
  },[sales,purchases,inventory]);

  const cartTotal=cart.reduce((a,c)=>a+c.qty*c.finalUnitPrice,0);

  // ── Updated addToCart: uses customPrice if set ──
  const addToCart=(e)=>{
    e.preventDefault();
    const p=products.find(x=>x.id===cartForm.productId);if(!p)return;
    const qty=parseNum(cartForm.qty);const disc=parseNum(cartForm.discount);
    const stock=inventory.find(i=>i.id===p.id)?.stock||0;
    const inCart=cart.filter(c=>c.productId===p.id).reduce((a,c)=>a+c.qty,0);
    if(qty+inCart>stock)return showToast('স্টক কম আছে!','warning');
    const customPriceVal=parseNum(cartForm.customPrice);
    const basePrice=customPriceVal>0?customPriceVal:p.salePrice;
    const finalUnitPrice=((basePrice*qty)-disc)/qty;
    const isCustomPrice=customPriceVal>0&&customPriceVal!==p.salePrice;
    setCart(prev=>[...prev,{productId:p.id,productName:p.name,salePrice:p.salePrice,originalPrice:p.salePrice,qty,discount:disc,finalUnitPrice,isCustomPrice}]);
    setCartForm({productId:'',qty:'',discount:'0',customPrice:''});
    showToast(`${p.name} কার্টে যোগ হয়েছে`,'info');
  };

  const addToCartByBarcode=useCallback((barcode)=>{
    const code=String(barcode).trim();
    const p=products.find(x=>String(x.barcode).trim()===code);
    if(!p){showToast(`বারকোড "${code}" কোনো পণ্যে নেই`,'warning');return;}
    const stock=inventory.find(i=>i.id===p.id)?.stock||0;
    setCart(prev=>{
      const existingIdx=prev.findIndex(c=>c.productId===p.id);
      const inCartQty=existingIdx!==-1?prev[existingIdx].qty:0;
      if(inCartQty>=stock){showToast(`${p.name} — স্টক কম আছে!`,'warning');return prev;}
      if(existingIdx!==-1){showToast(`${p.name} ×${inCartQty+1}`,'success');return prev.map((c,i)=>i===existingIdx?{...c,qty:c.qty+1}:c);}
      else{showToast(`${p.name} কার্টে যোগ হয়েছে ✓`,'success');return[...prev,{productId:p.id,productName:p.name,salePrice:p.salePrice,originalPrice:p.salePrice,qty:1,discount:0,finalUnitPrice:p.salePrice,isCustomPrice:false}];}
    });
  },[products,inventory,showToast]);

  const checkout=async()=>{
    if(!cart.length)return;setLoading(true);
    try{for(const item of cart){await postData({type:'sale',productId:item.productId,productName:item.productName,qty:item.qty,price:item.finalUnitPrice});}showToast(`${cart.length}টি পণ্য বিক্রি সম্পন্ন!`,'success');setCart([]);setShowSaleForm(false);setTimeout(refreshData,1200);}
    catch{showToast('সমস্যা হয়েছে','error');}finally{setLoading(false);}
  };

  const pCartTotal=pCart.reduce((a,c)=>a+c.qty*c.cost,0);
  const addToPCart=(e)=>{e.preventDefault();const p=products.find(x=>x.id===pForm.productId);if(!p)return;setPCart(prev=>[...prev,{productId:p.id,productName:p.name,qty:parseNum(pForm.qty),cost:parseNum(pForm.cost)}]);setPForm({productId:'',qty:'',cost:''});showToast(`${p.name} তালিকায় যোগ`,'info');};

  const pCheckout=async()=>{
    if(!pCart.length)return;setLoading(true);
    try{for(const item of pCart){await postData({type:'purchase',productId:item.productId,productName:item.productName,qty:item.qty,price:item.cost});}showToast(`${pCart.length}টি পণ্য ক্রয় সম্পন্ন!`,'success');setPCart([]);setShowPurchaseForm(false);setTimeout(refreshData,1200);}
    catch{showToast('সমস্যা হয়েছে','error');}finally{setLoading(false);}
  };

  const addProduct=async(e)=>{
    if(e&&e.preventDefault)e.preventDefault();
    const trimmedName=prodForm.name.trim();
    const isDuplicate=products.some(p=>p.name.trim().toLowerCase()===trimmedName.toLowerCase());
    if(isDuplicate){showToast(`"${trimmedName}" নামে পণ্য আগেই আছে!`,'warning');return;}
    let barcode=prodForm.barcode?prodForm.barcode.trim():'';
    if(!barcode){const existingBarcodes=new Set(products.map(p=>p.barcode).filter(Boolean));do{barcode='BC'+Date.now().toString().slice(-8)+Math.floor(Math.random()*10);}while(existingBarcodes.has(barcode));}
    else{const dupBarcode=products.some(p=>p.barcode===barcode);if(dupBarcode){showToast(`বারকোড "${barcode}" আগেই ব্যবহৃত!`,'warning');return;}}
    setLoading(true);
    try{await postData({type:'product',id:'P'+Date.now().toString().slice(-6),name:trimmedName,unitType:prodForm.type,salePrice:parseNum(prodForm.price),barcode});showToast(`${trimmedName} (${barcode}) যোগ হয়েছে!`,'success');setProdForm({name:'',type:'UNIT',price:'',barcode:''});setTimeout(refreshData,1200);}
    catch{showToast('সমস্যা হয়েছে','error');}finally{setLoading(false);}
  };

  const getProfitInfo=(s)=>{const item=inventory.find(i=>i.id===s.pid);if(!item||item.costQty===0)return null;return(s.price-item.costTotal/item.costQty)*s.qty;};

  const filteredInventory=useMemo(()=>{
    let list=inventory.filter(i=>i.name.toLowerCase().includes(search.toLowerCase()));
    if(stockFilter==='out')list=list.filter(i=>i.stock<=0);
    else if(stockFilter==='low')list=list.filter(i=>i.stock>0&&i.stock<LOW_STOCK);
    else if(stockFilter==='in')list=list.filter(i=>i.stock>=LOW_STOCK);
    if(stockSort==='smart'){list=[...list].sort((a,b)=>{const rank=x=>x.stock<=0?2:x.stock<LOW_STOCK?1:0;return rank(a)-rank(b);});}
    return list;
  },[inventory,search,stockFilter,stockSort]);

  const filterCounts=useMemo(()=>{const base=inventory.filter(i=>i.name.toLowerCase().includes(search.toLowerCase()));return{all:base.length,in:base.filter(i=>i.stock>=LOW_STOCK).length,low:base.filter(i=>i.stock>0&&i.stock<LOW_STOCK).length,out:base.filter(i=>i.stock<=0).length};},[inventory,search]);

  const handleAdminTabClick=()=>{ if(adminAuthenticated){setActiveTab('admin');}else{setShowAdminLogin(true);} };

  // ── CONNECTION SCREEN ──
  if(!scriptUrl) return (
    <>
      <GlobalStyle t={t}/><Toast toast={toast}/>
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20, background:t.bg, position:'relative' }}>
        <div style={{ position:'absolute', top:16, right:16 }}><ThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} t={t}/></div>
        <div style={{ maxWidth:460, width:'100%', background:t.surface, border:`1px solid ${t.border}`, borderRadius:24, padding:isMobile?24:40 }}>
          <div style={{ textAlign:'center', marginBottom:28 }}>
            <div style={{ width:60, height:60, background:t.accent, borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px', boxShadow:`0 8px 24px ${t.accent}40` }}><Icon d={icons.layers} size={28} stroke="#fff"/></div>
            <h1 style={{ fontFamily:t.fontHead, fontSize:isMobile?22:26, fontWeight:800, color:t.text, marginBottom:8 }}>STORE MANAGER</h1>
            <p style={{ color:t.text3, fontSize:13, lineHeight:1.6 }}>Google Apps Script URL দিয়ে আপনার দোকানের ডেটা সংযুক্ত করুন।</p>
          </div>
          <form onSubmit={handleConnect} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div><Input label="Primary Script URL" type="url" required placeholder="https://script.google.com/macros/s/..." value={inputUrl} onChange={e=>setInputUrl(e.target.value)} t={t}/><div style={{ fontSize:11, color:t.green, marginTop:5, fontFamily:t.fontHead, display:'flex', alignItems:'center', gap:5 }}><Icon d={icons.database} size={11} stroke={t.green}/> মূল Google Sheet URL</div></div>
            <div style={{ background:t.surface2, border:`1px solid ${t.border}`, borderRadius:12, padding:'14px 16px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}><div style={{ width:24, height:24, background:t.purple+'30', borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><Icon d={icons.shield} size={13} stroke={t.purple}/></div><div><div style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:12, color:t.text }}>Backup Sheet (Optional)</div><div style={{ fontSize:10, color:t.text3 }}>না দিলেও চলবে</div></div></div>
              <Input label="Backup Script URL" type="url" placeholder="https://script.google.com/macros/s/... (optional)" value={inputBackupUrl} onChange={e=>setInputBackupUrl(e.target.value)} t={t}/>
            </div>
            <Btn type="submit" variant="primary" sx={{ justifyContent:'center', padding:'13px', fontSize:15 }} t={t}><Icon d={icons.link} size={18} stroke="#fff"/> সংযুক্ত করুন</Btn>
          </form>
        </div>
      </div>
    </>
  );

  const tabs=[
    {id:'dashboard',icon:'chart',label:'Dashboard',shortLabel:'Home'},
    {id:'sales',icon:'trending',label:'বিক্রয়',shortLabel:'বিক্রয়'},
    {id:'purchases',icon:'cart',label:'ক্রয়',shortLabel:'ক্রয়'},
    {id:'inventory',icon:'box',label:'স্টক',shortLabel:'স্টক'},
    {id:'monthly',icon:'layers',label:'রিপোর্ট',shortLabel:'Report'},
    {id:'setup',icon:'settings',label:'Setup',shortLabel:'Setup'},
  ];

  return (
    <>
      <GlobalStyle t={t}/><Toast toast={toast}/>

      {showAdminLogin&&<AdminLogin t={t} onSuccess={()=>{setAdminAuthenticated(true);setShowAdminLogin(false);setActiveTab('admin');showToast('Admin Panel-এ স্বাগতম! 🔓','success');}} onCancel={()=>setShowAdminLogin(false)}/>}

      {isMobile&&(
        <>
          <MobileFormModal show={showSaleForm} onClose={()=>setShowSaleForm(false)} title="নতুন বিক্রয়" icon="tag" iconColor={t.green} t={t}>
            <SaleFormContent showToast={showToast} t={t} cartForm={cartForm} setCartForm={setCartForm} products={products} inventory={inventory} cart={cart} setCart={setCart} cartTotal={cartTotal} addToCart={addToCart} addToCartByBarcode={addToCartByBarcode} checkout={checkout} loading={loading} isMobile={isMobile}/>
          </MobileFormModal>
          <MobileFormModal show={showPurchaseForm} onClose={()=>setShowPurchaseForm(false)} title="পণ্য ক্রয়" icon="cart" iconColor={t.blue} t={t}>
            <PurchaseFormContent t={t} pForm={pForm} setPForm={setPForm} products={products} pCart={pCart} setPCart={setPCart} pCartTotal={pCartTotal} addToPCart={addToPCart} pCheckout={pCheckout} loading={loading} showToast={showToast} isMobile={isMobile}/>
          </MobileFormModal>
        </>
      )}

      {showLogout&&(
        <div style={{ position:'fixed', inset:0, background:t.modalBg, zIndex:900, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
          <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:20, padding:28, maxWidth:340, width:'100%', textAlign:'center' }}>
            <Icon d={icons.alert} size={34} stroke={t.red} style={{ margin:'0 auto 12px', display:'block' }}/>
            <h3 style={{ fontFamily:t.fontHead, fontSize:17, fontWeight:800, marginBottom:8, color:t.text }}>Disconnect?</h3>
            <p style={{ color:t.text3, fontSize:13, marginBottom:22 }}>Connection URL মুছে যাবে।</p>
            <div style={{ display:'flex', gap:10 }}><Btn onClick={handleDisconnect} variant="danger" sx={{ flex:1, justifyContent:'center' }} t={t}>হ্যাঁ</Btn><Btn onClick={()=>setShowLogout(false)} variant="ghost" sx={{ flex:1, justifyContent:'center' }} t={t}>বাতিল</Btn></div>
          </div>
        </div>
      )}

      {showRemoveBackupConfirm&&(
        <div style={{ position:'fixed', inset:0, background:t.modalBg, zIndex:900, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
          <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:20, padding:28, maxWidth:340, width:'100%', textAlign:'center', animation:'slideUp 0.2s ease' }}>
            <div style={{ width:52, height:52, background:t.red+'18', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px' }}><Icon d={icons.shield} size={26} stroke={t.red}/></div>
            <h3 style={{ fontFamily:t.fontHead, fontSize:16, fontWeight:800, marginBottom:8, color:t.text }}>Backup সরাবেন?</h3>
            <div style={{ background:t.red+'12', border:`1px solid ${t.red}30`, borderRadius:10, padding:'10px 14px', marginBottom:20 }}><div style={{ fontSize:11, fontFamily:t.fontMono, color:t.purple, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{backupUrl}</div></div>
            <div style={{ display:'flex', gap:10 }}><Btn onClick={confirmRemoveBackup} variant="danger" sx={{ flex:1, justifyContent:'center' }} t={t}><Icon d={icons.trash} size={14} stroke="#fff"/> হ্যাঁ</Btn><Btn onClick={()=>setShowRemoveBackupConfirm(false)} variant="ghost" sx={{ flex:1, justifyContent:'center' }} t={t}>বাতিল</Btn></div>
          </div>
        </div>
      )}

      <div style={{ minHeight:'100vh', background:t.bg, transition:'background 0.3s', paddingBottom:isMobile?70:0 }}>
        <header style={{ background:t.surface, borderBottom:`1px solid ${t.border}`, position:'sticky', top:0, zIndex:100 }}>
          <div style={{ maxWidth:1200, margin:'0 auto', padding:`0 ${isMobile?12:16}px`, height:isMobile?52:56, display:'flex', alignItems:'center', justifyContent:'space-between', gap:10 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:isMobile?30:36, height:isMobile?30:36, background:t.accent, borderRadius:9, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><Icon d={icons.store} size={isMobile?15:18} stroke="#fff"/></div>
              <div>
                <div style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:isMobile?13:15, lineHeight:1, color:t.text }}>{STORE_NAME}</div>
                <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:2 }}>
                  <div style={{ width:5, height:5, borderRadius:'50%', background:loading?t.accent:t.green }}/>
                  <span style={{ fontSize:9, fontFamily:t.fontHead, color:t.text3, textTransform:'uppercase', letterSpacing:0.8 }}>{loading?'Syncing...':'Live'}</span>
                  {backupUrl&&<BackupStatus backupUrl={backupUrl} backupStatus={backupStatus} t={t}/>}
                </div>
              </div>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <ThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} t={t}/>
              {!isMobile&&(<button onClick={refreshData} disabled={loading} style={{ background:'none', border:`1px solid ${t.border}`, borderRadius:8, padding:'6px 12px', color:t.text2, cursor:'pointer', display:'flex', alignItems:'center', gap:6, fontSize:12, fontFamily:t.fontHead }}><Icon d={icons.refresh} size={14}/> Refresh</button>)}
              {adminAuthenticated&&!isMobile&&(<div style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 10px', background:t.orange+'20', border:`1px solid ${t.orange}40`, borderRadius:20 }}><Icon d={icons.shield} size={12} stroke={t.orange}/><span style={{ fontSize:10, fontFamily:t.fontHead, fontWeight:700, color:t.orange }}>Admin Mode</span></div>)}
              <button onClick={()=>setShowLogout(true)} style={{ background:'none', border:'none', color:t.text3, cursor:'pointer', padding:'6px 8px', borderRadius:8, display:'flex', alignItems:'center', WebkitTapHighlightColor:'transparent' }}><Icon d={icons.logout} size={16}/></button>
            </div>
          </div>
        </header>

        {!isMobile&&(
          <div style={{ background:t.surface, borderBottom:`1px solid ${t.border}` }}>
            <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 16px', display:'flex', gap:4 }}>
              {tabs.map(tab=>(
                <button key={tab.id} onClick={()=>setActiveTab(tab.id)} style={{ background:'none', border:'none', padding:'12px 16px', cursor:'pointer', display:'flex', alignItems:'center', gap:7, fontSize:13, fontFamily:t.fontHead, fontWeight:700, whiteSpace:'nowrap', color:activeTab===tab.id?t.accent:t.text3, borderBottom:activeTab===tab.id?`2px solid ${t.accent}`:'2px solid transparent', transition:'color 0.2s', marginBottom:-1 }}>
                  <Icon d={icons[tab.icon]} size={15}/>{tab.label}
                  {tab.id==='inventory'&&stats.lowStock>0&&<Badge color={t.accent}>{stats.lowStock}</Badge>}
                </button>
              ))}
              <button onClick={handleAdminTabClick} style={{ background:'none', border:'none', padding:'12px 16px', cursor:'pointer', display:'flex', alignItems:'center', gap:7, fontSize:13, fontFamily:t.fontHead, fontWeight:700, whiteSpace:'nowrap', marginBottom:-1, color:activeTab==='admin'?t.orange:t.text3+'60', borderBottom:activeTab==='admin'?`2px solid ${t.orange}`:'2px solid transparent', transition:'color 0.2s', opacity:adminAuthenticated?1:0.45 }}>
                <Icon d={icons.shield} size={15} stroke={activeTab==='admin'?t.orange:t.text3}/>
                Admin{adminAuthenticated&&<span style={{ fontSize:9, padding:'2px 5px', background:t.orange+'25', color:t.orange, borderRadius:6, fontFamily:t.fontMono }}>ON</span>}
              </button>
            </div>
          </div>
        )}

        {isMobile&&(
          <nav style={{ position:'fixed', bottom:0, left:0, right:0, zIndex:200, background:t.surface, borderTop:`1px solid ${t.border}`, display:'flex', height:62, paddingBottom:'env(safe-area-inset-bottom)' }}>
            {tabs.map(tab=>(
              <button key={tab.id} onClick={()=>setActiveTab(tab.id)} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:3, background:'none', border:'none', cursor:'pointer', padding:'6px 2px', color:activeTab===tab.id?t.accent:t.text3, WebkitTapHighlightColor:'transparent', position:'relative' }}>
                <Icon d={icons[tab.icon]} size={20} stroke={activeTab===tab.id?t.accent:t.text3}/>
                <span style={{ fontSize:9, fontFamily:t.fontHead, fontWeight:700 }}>{tab.shortLabel}</span>
                {tab.id==='inventory'&&stats.lowStock>0&&(<span style={{ position:'absolute', top:4, right:'15%', background:t.red, color:'#fff', borderRadius:8, fontSize:9, fontWeight:700, padding:'1px 5px', fontFamily:t.fontMono }}>{stats.lowStock}</span>)}
              </button>
            ))}
            <button onClick={handleAdminTabClick} style={{ width:44, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:3, background:activeTab==='admin'?t.orange+'18':'none', border:'none', cursor:'pointer', padding:'6px 4px', color:activeTab==='admin'?t.orange:t.text3+'50', WebkitTapHighlightColor:'transparent' }}>
              <Icon d={icons.shield} size={18} stroke={activeTab==='admin'?t.orange:t.text3+'50'}/>
              <span style={{ fontSize:8, fontFamily:t.fontHead, fontWeight:700 }}>Admin</span>
            </button>
          </nav>
        )}

        <main style={{ maxWidth:1200, margin:'0 auto', padding:isMobile?'14px 12px':'24px 16px' }}>

          {activeTab==='dashboard'&&(
            <div className="fade-in">


 {/* ── Stats Toggle ── */}
    <div style={{ display:'flex', gap:6, background:t.surface, border:`1px solid ${t.border}`, borderRadius:12, padding:5, marginBottom:isMobile?10:16, maxWidth:320 }}>
      {[
        { id:'monthly', label:'মাসিক' },
        { id:'daily',   label:'দৈনিক' },
        { id:'all',     label:'সর্বমোট' },
      ].map(m => (
        <button key={m.id} onClick={() => setStatsMode(m.id)}
          style={{ flex:1, padding:'8px 0', border:statsMode===m.id?`1px solid ${t.border2}`:'none', borderRadius:8, background:statsMode===m.id?t.surface2:'transparent', color:statsMode===m.id?t.text:t.text3, fontSize:12, fontFamily:t.fontHead, fontWeight:statsMode===m.id?700:400, cursor:'pointer', transition:'all 0.15s', WebkitTapHighlightColor:'transparent' }}>
          {m.label}
        </button>
      ))}
    </div>
    {/* ── sub label ── */}
    <div style={{ fontSize:11, color:t.text3, fontFamily:t.fontHead, marginBottom:isMobile?8:14, marginTop:-6 }}>
      {statsMode==='monthly'?'চলতি মাসের হিসাব':statsMode==='daily'?'আজকের হিসাব':'সব সময়ের মোট হিসাব'}
    </div>


              <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr 1fr':'repeat(auto-fit, minmax(200px,1fr))', gap:isMobile?10:16, marginBottom:isMobile?14:24 }}>
                <StatCard label="মোট বিক্রয়" value={`৳${stats.totalRev.toLocaleString('en',{minimumFractionDigits:0})}`} color={t.green} icon="trending" accent t={t}/>
                <StatCard label="মোট ক্রয়" value={`৳${stats.totalCost.toLocaleString('en',{minimumFractionDigits:0})}`} color={t.blue} icon="cart" t={t}/>
                <StatCard label="নেট লাভ" value={`৳${stats.totalProfit.toFixed(0)}`} color={stats.totalProfit>=0?t.green:t.red} icon="money" accent={stats.totalProfit>=0} t={t}/>
                <StatCard label="স্টক মূল্য" value={`৳${stats.stockVal.toFixed(0)}`} color={t.accent} icon="box" t={t}/>
                {!isMobile&&<StatCard label="Low Stock" value={stats.lowStock} color={stats.lowStock>0?t.accent:t.text2} icon="alert" sub={`${LOW_STOCK} এর নিচে`} t={t}/>}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'1fr 1fr', gap:isMobile?10:16 }}>
                <Panel title="সাম্প্রতিক বিক্রয়" icon="trending" iconColor={t.green} t={t}>
                  <div style={{ maxHeight:isMobile?280:300, overflowY:'auto' }}>
                    {sales.slice(-8).reverse().map((s,i)=>{const profit=getProfitInfo(s);return(<div key={i} style={{ padding:'11px 16px', borderBottom:`1px solid ${t.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}><div style={{ minWidth:0, flex:1 }}><div style={{ fontSize:13, fontWeight:600, color:t.text, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.name}</div><div style={{ fontSize:11, color:t.text3, fontFamily:t.fontMono }}>×{s.qty} · {s.date.split(',')[0]}</div></div><div style={{ textAlign:'right', flexShrink:0, marginLeft:10 }}><div style={{ fontFamily:t.fontMono, fontSize:13, fontWeight:700, color:t.green }}>৳{(s.qty*s.price).toFixed(0)}</div>{profit!==null&&<div style={{ fontSize:11, color:profit>=0?t.green:t.red, fontFamily:t.fontMono }}>{profit>=0?'+':''}৳{profit.toFixed(0)}</div>}</div></div>);})}
                    {sales.length===0&&<div style={{ padding:32, textAlign:'center', color:t.text3, fontSize:13 }}>কোনো বিক্রয় নেই</div>}
                  </div>
                </Panel>
                <Panel title="Low Stock Alert" icon="alert" iconColor={t.red} t={t}>
                  <div style={{ maxHeight:isMobile?250:300, overflowY:'auto' }}>
                    {inventory.filter(i=>i.stock<LOW_STOCK).map((item,i)=>(<div key={i} style={{ padding:'11px 16px', borderBottom:`1px solid ${t.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}><div><div style={{ fontSize:13, fontWeight:600, color:t.text }}>{item.name}</div><div style={{ fontSize:11, color:t.text3, fontFamily:t.fontHead, textTransform:'uppercase' }}>{item.type}</div></div><div style={{ fontFamily:t.fontMono, fontSize:14, fontWeight:700, color:item.stock<=0?t.red:t.accent }}>{item.stock.toFixed(1)}</div></div>))}
                    {inventory.filter(i=>i.stock<LOW_STOCK).length===0&&<div style={{ padding:28, textAlign:'center', color:t.green, fontSize:13 }}>✓ সব পণ্যের স্টক ঠিক আছে</div>}
                  </div>
                </Panel>
              </div>
            </div>
          )}

          {activeTab==='sales'&&(
            <div className="fade-in">
              {isMobile?(
                <>
                  <button onClick={()=>setShowSaleForm(true)} style={{ position:'fixed', bottom:74, right:16, zIndex:150, width:52, height:52, borderRadius:'50%', background:t.green, border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:`0 4px 20px ${t.green}60`, WebkitTapHighlightColor:'transparent' }}>
                    <Icon d={icons.plus} size={24} stroke="#fff"/>
                    {cart.length>0&&<span style={{ position:'absolute', top:-4, right:-4, background:t.accent, color:'#fff', borderRadius:10, fontSize:10, fontWeight:700, padding:'1px 6px', fontFamily:t.fontMono }}>{cart.length}</span>}
                  </button>
                  <Panel title="সাম্প্রতিক বিক্রয়" icon="trending" iconColor={t.green} t={t}>
                    <div style={{ overflowX:'auto' }}>
                      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                        <thead><tr style={{ borderBottom:`1px solid ${t.border}`, background:t.surface2 }}>{['পণ্য','মোট','লাভ'].map(h=><th key={h} style={{ padding:'9px 12px', textAlign:h==='পণ্য'?'left':'right', fontFamily:t.fontHead, fontSize:10, color:t.text3, textTransform:'uppercase', fontWeight:700 }}>{h}</th>)}</tr></thead>
                        <tbody>{sales.slice(-30).reverse().map((s,i)=>{const profit=getProfitInfo(s);return(<tr key={i} style={{ borderBottom:`1px solid ${t.border}` }}><td style={{ padding:'9px 12px', color:t.text, fontWeight:600 }}><div style={{ fontSize:13 }}>{s.name}</div><div style={{ fontSize:13, color:t.text3, fontFamily:t.fontMono }}><span style={{color:t.blue}}>×{s.qty}</span> · {s.date.split(',')[0]}</div></td><td style={{ padding:'9px 12px', textAlign:'right', fontFamily:t.fontMono, fontWeight:700, color:t.green, fontSize:12 }}>৳{(s.qty*s.price).toFixed(0)}</td><td style={{ padding:'9px 12px', textAlign:'right' }}>{profit!==null?<span style={{ fontFamily:t.fontMono, fontSize:11, color:profit>=0?t.green:t.red, fontWeight:700 }}>{profit>=0?'+':''}৳{profit.toFixed(0)}</span>:'—'}</td></tr>);})}</tbody>
                      </table>
                      {sales.length===0&&<div style={{ padding:40, textAlign:'center', color:t.text3 }}>কোনো বিক্রয় নেই</div>}
                    </div>
                  </Panel>
                </>
              ):(
                <div style={{ display:'grid', gridTemplateColumns:'minmax(340px,420px) 1fr', gap:20 }}>
                  <div><div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, padding:20, position:'sticky', top:80 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16, paddingBottom:12, borderBottom:`1px solid ${t.border}` }}><Icon d={icons.tag} size={18} stroke={t.green}/><span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:15, color:t.text }}>নতুন বিক্রয়</span></div>
                    <SaleFormContent showToast={showToast} t={t} cartForm={cartForm} setCartForm={setCartForm} products={products} inventory={inventory} cart={cart} setCart={setCart} cartTotal={cartTotal} addToCart={addToCart} addToCartByBarcode={addToCartByBarcode} checkout={checkout} loading={loading} isMobile={false}/>
                  </div></div>
                  <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, overflow:'hidden' }}>
                    <div style={{ padding:'16px 20px', borderBottom:`1px solid ${t.border}`, fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.text2, textTransform:'uppercase', letterSpacing:1 }}>সাম্প্রতিক বিক্রয়</div>
                    <div style={{ overflowX:'auto' }}>
                      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                        <thead><tr style={{ borderBottom:`1px solid ${t.border}`, background:t.surface2 }}>{['তারিখ','পণ্য','পরিমাণ','মোট','লাভ'].map(h=><th key={h} style={{ padding:'10px 16px', textAlign:h==='তারিখ'||h==='পণ্য'?'left':'right', fontFamily:t.fontHead, fontSize:11, color:t.text3, textTransform:'uppercase', letterSpacing:0.8, fontWeight:700 }}>{h}</th>)}</tr></thead>
                        <tbody>{sales.slice(-20).reverse().map((s,i)=>{const profit=getProfitInfo(s);return(<tr key={i} style={{ borderBottom:`1px solid ${t.border}` }}><td style={{ padding:'10px 16px', color:t.text3, fontFamily:t.fontMono, fontSize:12 }}>{s.date.split(',')[0]}</td><td style={{ padding:'10px 16px', fontWeight:600, color:t.text }}>{s.name}</td><td style={{ padding:'10px 16px', textAlign:'right', color:t.text2, fontFamily:t.fontMono }}>×{s.qty}</td><td style={{ padding:'10px 16px', textAlign:'right', fontFamily:t.fontMono, fontWeight:700, color:t.green }}>৳{(s.qty*s.price).toFixed(2)}</td><td style={{ padding:'10px 16px', textAlign:'right' }}>{profit!==null?<span style={{ fontFamily:t.fontMono, fontSize:12, color:profit>=0?t.green:t.red, fontWeight:700 }}>{profit>=0?'+':''}৳{profit.toFixed(0)}</span>:'—'}</td></tr>);})}
                        </tbody>
                      </table>
                      {sales.length===0&&<div style={{ padding:48, textAlign:'center', color:t.text3 }}>কোনো বিক্রয় নেই</div>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab==='purchases'&&(
            <div className="fade-in">
              {isMobile?(
                <>
                  <button onClick={()=>setShowPurchaseForm(true)} style={{ position:'fixed', bottom:74, right:16, zIndex:150, width:52, height:52, borderRadius:'50%', background:t.blue, border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:`0 4px 20px ${t.blue}60`, WebkitTapHighlightColor:'transparent' }}>
                    <Icon d={icons.plus} size={24} stroke="#fff"/>
                    {pCart.length>0&&<span style={{ position:'absolute', top:-4, right:-4, background:t.accent, color:'#fff', borderRadius:10, fontSize:10, fontWeight:700, padding:'1px 6px', fontFamily:t.fontMono }}>{pCart.length}</span>}
                  </button>
                  <Panel title="সাম্প্রতিক ক্রয়" icon="cart" iconColor={t.blue} t={t}>
                    <div style={{ overflowX:'auto' }}>
                      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                        <thead><tr style={{ borderBottom:`1px solid ${t.border}`, background:t.surface2 }}>{['পণ্য','মোট'].map(h=><th key={h} style={{ padding:'9px 12px', textAlign:h==='পণ্য'?'left':'right', fontFamily:t.fontHead, fontSize:10, color:t.text3, textTransform:'uppercase', fontWeight:700 }}>{h}</th>)}</tr></thead>
                        <tbody>{purchases.slice(-30).reverse().map((p,i)=>(<tr key={i} style={{ borderBottom:`1px solid ${t.border}` }}><td style={{ padding:'9px 12px', color:t.text, fontWeight:600 }}><div style={{ fontSize:13 }}>{p.name}</div><div style={{ fontSize:13, color:t.text3, fontFamily:t.fontMono }}><span style={{color:t.blue}}>×{p.qty}</span> × <span style={{color:t.green}}>৳{p.price.toFixed(2)}</span> · {p.date.split(',')[0]}</div></td><td style={{ padding:'9px 12px', textAlign:'right', fontFamily:t.fontMono, fontWeight:700, color:t.blue, fontSize:12 }}>৳{(p.qty*p.price).toFixed(0)}</td></tr>))}</tbody>
                      </table>
                      {purchases.length===0&&<div style={{ padding:40, textAlign:'center', color:t.text3 }}>কোনো ক্রয় নেই</div>}
                    </div>
                  </Panel>
                </>
              ):(
                <div style={{ display:'grid', gridTemplateColumns:'minmax(320px,380px) 1fr', gap:20 }}>
                  <div><div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, padding:20, position:'sticky', top:80 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16, paddingBottom:12, borderBottom:`1px solid ${t.border}` }}><Icon d={icons.cart} size={18} stroke={t.blue}/><span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:15, color:t.text }}>পণ্য ক্রয়</span></div>
                    <PurchaseFormContent t={t} pForm={pForm} setPForm={setPForm} products={products} pCart={pCart} setPCart={setPCart} pCartTotal={pCartTotal} addToPCart={addToPCart} pCheckout={pCheckout} loading={loading} showToast={showToast} isMobile={false}/>
                  </div></div>
                  <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, overflow:'hidden' }}>
                    <div style={{ padding:'16px 20px', borderBottom:`1px solid ${t.border}`, fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.text2, textTransform:'uppercase', letterSpacing:1 }}>সাম্প্রতিক ক্রয়</div>
                    <div style={{ overflowX:'auto' }}>
                      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                        <thead><tr style={{ borderBottom:`1px solid ${t.border}`, background:t.surface2 }}>{['তারিখ','পণ্য','পরিমাণ','একক মূল্য','মোট'].map(h=><th key={h} style={{ padding:'10px 16px', textAlign:h==='তারিখ'||h==='পণ্য'?'left':'right', fontFamily:t.fontHead, fontSize:11, color:t.text3, textTransform:'uppercase', letterSpacing:0.8, fontWeight:700 }}>{h}</th>)}</tr></thead>
                        <tbody>{purchases.slice(-20).reverse().map((p,i)=>(<tr key={i} style={{ borderBottom:`1px solid ${t.border}` }}><td style={{ padding:'10px 16px', color:t.text3, fontFamily:t.fontMono, fontSize:12 }}>{p.date.split(',')[0]}</td><td style={{ padding:'10px 16px', fontWeight:600, color:t.text }}>{p.name}</td><td style={{ padding:'10px 16px', textAlign:'right', fontFamily:t.fontMono, color:t.text2 }}>{p.qty}</td><td style={{ padding:'10px 16px', textAlign:'right', fontFamily:t.fontMono, color:t.text }}>৳{p.price.toFixed(2)}</td><td style={{ padding:'10px 16px', textAlign:'right', fontFamily:t.fontMono, fontWeight:700, color:t.blue }}>৳{(p.qty*p.price).toFixed(2)}</td></tr>))}</tbody>
                      </table>
                      {purchases.length===0&&<div style={{ padding:48, textAlign:'center', color:t.text3 }}>কোনো ক্রয় নেই</div>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab==='inventory'&&(
            <div className="fade-in">
              <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, overflow:'hidden' }}>
                <div style={{ padding:isMobile?'12px 14px':'16px 20px', borderBottom:`1px solid ${t.border}` }}>
                  <div style={{ display:'flex', flexDirection:isMobile?'column':'row', justifyContent:'space-between', alignItems:isMobile?'stretch':'center', gap:10, marginBottom:10 }}>
                    <span style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.text2, textTransform:'uppercase', letterSpacing:1 }}>স্টক (<span style={{fontFamily:t.fontMono}}>{filteredInventory.length}</span> / <span style={{fontFamily:t.fontMono}}>{inventory.length}</span> টি পণ্য)</span>
                    <div style={{ position:'relative' }}><Icon d={icons.search} size={15} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:t.text3 }}/><input type="text" placeholder="পণ্য খুঁজুন..." value={search} onChange={e=>setSearch(e.target.value)} style={{ paddingLeft:32, paddingRight:12, paddingTop:9, paddingBottom:9, background:t.surface2, border:`1px solid ${t.border}`, borderRadius:8, color:t.text, fontSize:13, outline:'none', width:'100%' }}/></div>
                  </div>
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
                    {[{key:'all',label:'সব',count:filterCounts.all,color:t.text2,activeBg:t.surface2,activeBorder:t.border2},{key:'in',label:'✓ In Stock',count:filterCounts.in,color:t.green,activeBg:t.green+'18',activeBorder:t.green+'60'},{key:'low',label:'⚠ Low',count:filterCounts.low,color:t.accent,activeBg:t.accent+'18',activeBorder:t.accent+'60'},{key:'out',label:'✕ Out',count:filterCounts.out,color:t.red,activeBg:t.red+'18',activeBorder:t.red+'60'}].map(f=>{
                      const isActive=stockFilter===f.key;
                      return(<button key={f.key} onClick={()=>setStockFilter(f.key)} style={{ display:'flex', alignItems:'center', gap:5, background:isActive?f.activeBg:'transparent', border:`1px solid ${isActive?f.activeBorder:t.border}`, borderRadius:20, padding:'5px 12px', color:isActive?f.color:t.text3, fontSize:11, fontFamily:t.fontHead, fontWeight:700, cursor:'pointer', transition:'all 0.15s', WebkitTapHighlightColor:'transparent' }} onMouseEnter={e=>{if(!isActive)e.currentTarget.style.background=t.surface2;}} onMouseLeave={e=>{if(!isActive)e.currentTarget.style.background='transparent';}}>{f.label}<span style={{ fontSize:10, fontFamily:t.fontMono, fontWeight:700, background:isActive?f.color+'28':t.surface2, color:isActive?f.color:t.text3, padding:'1px 5px', borderRadius:8 }}>{f.count}</span></button>);
                    })}
                    <button onClick={()=>setStockSort(s=>s==='smart'?'default':'smart')} style={{ display:'flex', alignItems:'center', gap:5, background:stockSort==='smart'?t.blue+'18':'transparent', border:`1px solid ${stockSort==='smart'?t.blue+'60':t.border}`, borderRadius:20, padding:'5px 12px', color:stockSort==='smart'?t.blue:t.text3, fontSize:11, fontFamily:t.fontHead, fontWeight:700, cursor:'pointer', transition:'all 0.15s', marginLeft:'auto', WebkitTapHighlightColor:'transparent' }} onMouseEnter={e=>{if(stockSort!=='smart')e.currentTarget.style.background=t.surface2;}} onMouseLeave={e=>{if(stockSort!=='smart')e.currentTarget.style.background='transparent';}}><Icon d={icons.sortasc} size={12}/>{stockSort==='smart'?'Smart Sort ✓':'Smart Sort'}</button>
                  </div>
                </div>
                {isMobile?(
                  <div>
                    {filteredInventory.map(item=>{const avg=item.costQty>0?item.costTotal/item.costQty:0;const isLow=item.stock<LOW_STOCK;const isOut=item.stock<=0;return(<div key={item.id} style={{ padding:'12px 14px', borderBottom:`1px solid ${t.border}`, background:isOut?t.red+'0a':isLow?t.accent+'0a':'' }}><div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}><div><div style={{ fontSize:14, fontWeight:700, color:t.text }}>{item.name}</div><div style={{ fontSize:10, fontFamily:t.fontHead, color:t.text3, textTransform:'uppercase', marginTop:2 }}>{item.type}{item.barcode&&<span style={{ marginLeft:6, color:t.accent }}>[{item.barcode}]</span>}</div></div><span style={{ fontSize:10, fontFamily:t.fontHead, fontWeight:700, padding:'3px 8px', borderRadius:6, background:isOut?t.red+'22':isLow?t.accent+'22':t.green+'22', color:isOut?t.red:isLow?t.accent:t.green }}>{isOut?'Out':isLow?'Low':'In Stock'}</span></div><div style={{ display:'flex', gap:16 }}><div><div style={{ fontSize:10, color:t.text3, marginBottom:1 }}>স্টক</div><div style={{ fontFamily:t.fontMono, fontWeight:700, fontSize:15, color:isOut?t.red:isLow?t.accent:t.text }}>{item.stock.toFixed(1)}</div></div><div><div style={{ fontSize:10, color:t.text3, marginBottom:1 }}>Avg Cost</div><div style={{ fontFamily:t.fontMono, fontSize:13, color:t.text2 }}>৳{avg.toFixed(2)}</div></div><div><div style={{ fontSize:10, color:t.text3, marginBottom:1 }}>বিক্রয় মূল্য</div><div style={{ fontFamily:t.fontMono, fontWeight:700, fontSize:13, color:t.green }}>৳{item.salePrice.toFixed(2)}</div></div></div></div>);})}
                    {filteredInventory.length===0&&<div style={{ padding:48, textAlign:'center', color:t.text3 }}>কোনো পণ্য পাওয়া যায়নি</div>}
                  </div>
                ):(
                  <div style={{ overflowX:'auto' }}>
                    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                      <thead><tr style={{ borderBottom:`1px solid ${t.border}`, background:t.surface2 }}>{['পণ্য','Unit','Barcode','Avg. Cost','স্টক','বিক্রয় মূল্য','Status'].map((h,i)=>(<th key={h} style={{ padding:'10px 16px', textAlign:i<3?'left':'right', fontFamily:t.fontHead, fontSize:11, color:t.text3, textTransform:'uppercase', letterSpacing:0.8, fontWeight:700 }}>{h}</th>))}</tr></thead>
                      <tbody>
                        {filteredInventory.map(item=>{const avg=item.costQty>0?item.costTotal/item.costQty:0;const isLow=item.stock<LOW_STOCK;const isOut=item.stock<=0;return(<tr key={item.id} style={{ borderBottom:`1px solid ${t.border}`, background:isOut?t.red+'0a':isLow?t.accent+'0a':'' }}><td style={{ padding:'12px 16px', fontWeight:600, color:t.text }}>{item.name}</td><td style={{ padding:'12px 16px', fontFamily:t.fontHead, fontSize:11, color:t.text3, textTransform:'uppercase' }}>{item.type}</td><td style={{ padding:'12px 16px', fontFamily:t.fontMono, fontSize:11, color:item.barcode?t.accent:t.text3+'50' }}>{item.barcode||'—'}</td><td style={{ padding:'12px 16px', textAlign:'right', fontFamily:t.fontMono, color:t.text2 }}>৳{avg.toFixed(2)}</td><td style={{ padding:'12px 16px', textAlign:'right', fontFamily:t.fontMono, fontWeight:700, color:isOut?t.red:isLow?t.accent:t.text }}>{item.stock.toFixed(2)}</td><td style={{ padding:'12px 16px', textAlign:'right', fontFamily:t.fontMono, color:t.green, fontWeight:700 }}>৳{item.salePrice.toFixed(2)}</td><td style={{ padding:'12px 16px', textAlign:'right' }}><span style={{ fontSize:11, fontFamily:t.fontHead, fontWeight:700, padding:'3px 8px', borderRadius:6, background:isOut?t.red+'22':isLow?t.accent+'22':t.green+'22', color:isOut?t.red:isLow?t.accent:t.green }}>{isOut?'Stock Out':isLow?'Low Stock':'In Stock'}</span></td></tr>);})}
                      </tbody>
                    </table>
                    {filteredInventory.length===0&&<div style={{ padding:48, textAlign:'center', color:t.text3 }}>কোনো পণ্য পাওয়া যায়নি</div>}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab==='monthly'&&(
            <div className="fade-in" style={{ display:'flex', flexDirection:'column', gap:isMobile?12:20 }}>
              <div style={{ display:'grid', gridTemplateColumns:isMobile?'1fr':'repeat(auto-fit, minmax(180px,1fr))', gap:isMobile?10:14 }}>
                <StatCard label="সর্বমোট বিক্রয়" value={`৳${monthlyReport.reduce((a,m)=>a+m.rev,0).toFixed(0)}`} color={t.green} icon="trending" accent t={t}/>
                <StatCard label="সর্বমোট ক্রয়" value={`৳${monthlyReport.reduce((a,m)=>a+m.purchaseCost,0).toFixed(0)}`} color={t.blue} icon="cart" t={t}/>
                <StatCard label="সর্বমোট লাভ" value={`৳${monthlyReport.reduce((a,m)=>a+m.profit,0).toFixed(0)}`} color={monthlyReport.reduce((a,m)=>a+m.profit,0)>=0?t.green:t.red} icon="money" accent t={t}/>
              </div>
              <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, overflow:'hidden' }}>
                <div style={{ padding:'14px 16px', borderBottom:`1px solid ${t.border}`, fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.text2, textTransform:'uppercase', letterSpacing:1 }}>মাসিক হিসাব ({monthlyReport.length} মাস)</div>
                {monthlyReport.length===0&&<div style={{ padding:48, textAlign:'center', color:t.text3 }}>কোনো ডেটা নেই</div>}
                {monthlyReport.map(m=>(
                  <div key={m.key}>
                    <div onClick={()=>setSelectedMonth(selectedMonth===m.key?'':m.key)} style={{ padding:isMobile?'13px 14px':'16px 20px', borderBottom:`1px solid ${t.border}`, display:'flex', alignItems:'center', cursor:'pointer', background:selectedMonth===m.key?t.surface2:'', transition:'background 0.2s' }}>
                      <div style={{ flex:1, minWidth:0 }}><div style={{ fontFamily:t.fontHead, fontWeight:700, fontSize:14, color:t.text, marginBottom:2 }}>{m.label}</div><div style={{ fontSize:11, color:t.text3, fontFamily:t.fontHead }}>{m.sc} বিক্রয় · {m.pc} ক্রয়</div></div>
                      <div style={{ display:'flex', gap:isMobile?12:28, alignItems:'center', flexShrink:0 }}>
                        {!isMobile&&(<><div style={{ textAlign:'right' }}><div style={{ fontSize:11, color:t.text3, fontFamily:t.fontHead, marginBottom:2 }}>বিক্রয়</div><div style={{ fontFamily:t.fontMono, fontSize:13, fontWeight:700, color:t.green }}>৳{m.rev.toFixed(0)}</div></div><div style={{ textAlign:'right' }}><div style={{ fontSize:11, color:t.text3, fontFamily:t.fontHead, marginBottom:2 }}>COGS</div><div style={{ fontFamily:t.fontMono, fontSize:13, fontWeight:700, color:t.blue }}>৳{m.cogs.toFixed(0)}</div></div></>)}
                        <div style={{ textAlign:'right', minWidth:isMobile?70:90 }}><div style={{ fontSize:11, color:t.text3, fontFamily:t.fontHead, marginBottom:2 }}>নেট লাভ</div><div style={{ fontFamily:t.fontMono, fontSize:isMobile?13:15, fontWeight:800, color:m.profit>=0?t.green:t.red }}>{m.profit>=0?'+':''}৳{m.profit.toFixed(0)}</div></div>
                        <Icon d={icons.chevdown} size={16} stroke={t.text3} style={{ transform:selectedMonth===m.key?'rotate(180deg)':'', transition:'0.2s' }}/>
                      </div>
                    </div>
                    {selectedMonth===m.key&&(
                      <div style={{ background:t.blue+'08', borderBottom:`1px solid ${t.border}`, padding:isMobile?'10px 14px 16px':'12px 20px 20px' }}>
                        <div style={{ fontSize:11, fontFamily:t.fontHead, fontWeight:700, color:t.blue, textTransform:'uppercase', letterSpacing:1, marginBottom:10 }}>{m.label} — বিস্তারিত বিক্রয়</div>
                        <div style={{ overflowX:'auto' }}>
                          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:isMobile?11:12 }}>
                            <thead><tr style={{ borderBottom:`1px solid ${t.border}` }}>{(isMobile?['পণ্য','মোট','লাভ']:['তারিখ','পণ্য','পরিমাণ','মোট','লাভ']).map(h=><th key={h} style={{ padding:'6px 8px', textAlign:h==='তারিখ'||h==='পণ্য'?'left':'right', fontFamily:t.fontHead, fontSize:10, color:t.text3, textTransform:'uppercase' }}>{h}</th>)}</tr></thead>
                            <tbody>{sales.filter(s=>{const d=parseDate(s.date);if(!d||isNaN(d))return false;return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`===m.key;}).map((s,i)=>{const profit=getProfitInfo(s);return(<tr key={i} style={{ borderBottom:`1px solid ${t.border}` }}>{!isMobile&&<td style={{ padding:'7px 8px', color:t.text3, fontFamily:t.fontMono }}>{s.date.split(',')[0]}</td>}<td style={{ padding:'7px 8px', fontWeight:600, color:t.text }}>{s.name}{isMobile&&<div style={{ fontSize:10, color:t.text3, fontFamily:t.fontMono }}>×{s.qty} · {s.date.split(',')[0]}</div>}</td>{!isMobile&&<td style={{ padding:'7px 8px', textAlign:'right', fontFamily:t.fontMono, color:t.text2 }}>×{s.qty}</td>}<td style={{ padding:'7px 8px', textAlign:'right', fontFamily:t.fontMono, fontWeight:700, color:t.green }}>৳{(s.qty*s.price).toFixed(isMobile?0:2)}</td><td style={{ padding:'7px 8px', textAlign:'right' }}>{profit!==null?<span style={{ fontFamily:t.fontMono, color:profit>=0?t.green:t.red, fontWeight:700 }}>{profit>=0?'+':''}৳{profit.toFixed(0)}</span>:'—'}</td></tr>);})}</tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab==='setup'&&(
            <div className="fade-in" style={{ maxWidth:isMobile?'100%':600, margin:'0 auto' }}>
              {isMobile&&(
                <div style={{ background:'linear-gradient(135deg, #0d1f0d, #0d1525)', border:`1px solid ${t.green}40`, borderRadius:14, padding:'14px 16px', marginBottom:14, display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:40, height:40, background:t.green+'20', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><Icon d={icons.camera} size={20} stroke={t.green}/></div>
                  <div><div style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.green, marginBottom:3 }}>📷 ক্যামেরা স্ক্যানার চালু আছে</div><div style={{ fontSize:11, color:t.text3, lineHeight:1.5 }}>বিক্রয়, ক্রয় ও পণ্য যোগের সময় "ক্যামেরা" বাটন ব্যবহার করুন।</div></div>
                </div>
              )}
              <div style={{ background:t.surface, border:`2px solid ${backupUrl?t.purple+'60':t.border}`, borderRadius:16, marginBottom:14, overflow:'hidden' }}>
                <button onClick={()=>setBackupSectionOpen(v=>!v)} style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between', padding:isMobile?'14px 16px':'16px 20px', background:'none', border:'none', cursor:'pointer', borderBottom:backupSectionOpen?`1px solid ${t.border}`:'none', WebkitTapHighlightColor:'transparent' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}><div style={{ width:36, height:36, background:backupUrl?t.purple+'25':t.surface2, border:`1px solid ${backupUrl?t.purple+'50':t.border}`, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><Icon d={icons.shield} size={18} stroke={backupUrl?t.purple:t.text3}/></div><div style={{ textAlign:'left' }}><div style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:14, color:t.text, display:'flex', alignItems:'center', gap:8 }}>Backup Sheet{backupUrl?<span style={{ fontSize:10, fontFamily:t.fontHead, fontWeight:700, padding:'2px 8px', borderRadius:10, background:t.purple+'20', color:t.purple }}>🛡 সক্রিয়</span>:<span style={{ fontSize:10, padding:'2px 8px', borderRadius:10, background:t.surface2, color:t.text3 }}>বন্ধ</span>}</div>{!backupSectionOpen&&<div style={{ fontSize:11, color:backupUrl?t.purple:t.text3, marginTop:2 }}>{backupUrl||'দ্বিতীয় Google Sheet যোগ করুন'}</div>}</div></div>
                  <Icon d={backupSectionOpen?icons.chevup:icons.chevdown} size={16} stroke={t.text3}/>
                </button>
                {backupSectionOpen&&(
                  <div style={{ padding:isMobile?'14px 16px 18px':'18px 20px 22px', display:'flex', flexDirection:'column', gap:14 }}>
                    {backupUrl&&<div style={{ background:t.surface2, borderRadius:10, padding:'10px 14px', display:'flex', alignItems:'center', gap:10 }}><Icon d={icons.check} size={14} stroke={t.green} style={{ flexShrink:0 }}/><div style={{ flex:1, minWidth:0 }}><div style={{ fontSize:10, fontFamily:t.fontHead, color:t.text3, textTransform:'uppercase', marginBottom:2 }}>বর্তমান Backup URL</div><div style={{ fontSize:11, fontFamily:t.fontMono, color:t.purple, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{backupUrl}</div></div></div>}
                    <Input label={backupUrl?"নতুন Backup URL":"Backup Script URL"} type="url" placeholder="https://script.google.com/macros/s/..." value={settingsBackupInput} onChange={e=>setSettingsBackupInput(e.target.value)} t={t}/>
                    <div style={{ display:'flex', gap:8 }}><Btn onClick={saveBackupUrl} variant="primary" sx={{ flex:1, justifyContent:'center' }} t={t}><Icon d={icons.shield} size={15} stroke="#fff"/>{backupUrl?'আপডেট করুন':'যোগ করুন'}</Btn>{backupUrl&&<Btn onClick={()=>setShowRemoveBackupConfirm(true)} variant="ghost" t={t}><Icon d={icons.trash} size={14} stroke={t.red}/><span style={{ color:t.red }}>সরান</span></Btn>}</div>
                    <div style={{ paddingTop:12, borderTop:`1px solid ${t.border}` }}><div style={{ fontSize:10, fontFamily:t.fontHead, color:t.text3, textTransform:'uppercase', marginBottom:6 }}>Primary Sheet</div><div style={{ fontSize:11, fontFamily:t.fontMono, color:t.green, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', background:t.surface2, padding:'8px 12px', borderRadius:8 }}>{scriptUrl}</div></div>
                  </div>
                )}
              </div>
              <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, padding:isMobile?18:28, marginBottom:14 }}>
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20, paddingBottom:16, borderBottom:`1px solid ${t.border}` }}><div style={{ width:38, height:38, background:t.accent, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><Icon d={icons.box} size={18} stroke="#fff"/></div><div><div style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:15, color:t.text }}>নতুন পণ্য যোগ করুন</div><div style={{ fontSize:12, color:t.text3 }}>Product catalog-এ পণ্য সংযুক্ত করুন</div></div></div>
                <form onSubmit={addProduct} style={{ display:'flex', flexDirection:'column', gap:14 }}>
                  <SetupBarcodeField value={prodForm.barcode} onChange={val=>setProdForm({...prodForm,barcode:val})} onScannedBarcode={(code)=>{const existing=products.find(p=>p.barcode===code);if(existing){showToast(`"${code}" → ${existing.name} (আগেই আছে)`,'warning');}else{setProdForm(prev=>({...prev,barcode:code}));showToast(`বারকোড "${code}" সেট হয়েছে`,'success');}}} products={products} t={t} isMobile={isMobile}/>
                  <ProductNameInput value={prodForm.name} onChange={val=>setProdForm({...prodForm,name:val})} products={products} t={t}/>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    <Select label="Unit Type" value={prodForm.type} onChange={e=>setProdForm({...prodForm,type:e.target.value})} t={t}><option value="UNIT">Unit / Piece</option><option value="KG">Kilogram (KG)</option><option value="LTR">Liter (LTR)</option><option value="BOX">Box</option><option value="PCS">Pcs</option><option value="DOZEN">Dozen</option></Select>
                    <Input label="বিক্রয় মূল্য (৳)" style={{fontFamily:t.fontMono}} type="number" step="0.01" required placeholder="0.00" value={prodForm.price} onChange={e=>setProdForm({...prodForm,price:e.target.value})} t={t}/>
                  </div>
                  <Btn type="submit" disabled={loading} sx={{ justifyContent:'center', padding:'13px', fontSize:15 }} t={t}><Icon d={icons.plus} size={18} stroke="#fff"/> Catalog-এ যোগ করুন</Btn>
                </form>
                <div style={{ marginTop:20, paddingTop:18, borderTop:`1px solid ${t.border}`, display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10 }}>
                  {[['মোট পণ্য',products.length,t.accent],['বিক্রয়',sales.length,t.green],['ক্রয়',purchases.length,t.blue]].map(([label,val,color])=>(<div key={label} style={{ background:t.surface2, borderRadius:10, padding:'12px' }}><div style={{ fontSize:10, fontFamily:t.fontHead, color:t.text3, textTransform:'uppercase', marginBottom:4 }}>{label}</div><div style={{ fontFamily:t.fontMono, fontSize:20, fontWeight:700, color }}>{val}</div></div>))}
                </div>
              </div>
              {isMobile&&<button onClick={refreshData} disabled={loading} style={{ width:'100%', marginBottom:12, background:t.surface, border:`1px solid ${t.border}`, borderRadius:12, padding:'13px', color:t.text2, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, fontSize:14, fontFamily:t.fontHead, fontWeight:700 }}><Icon d={icons.refresh} size={16}/> ডেটা রিফ্রেশ করুন</button>}
              <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, overflow:'hidden' }}>
                <div style={{ padding:'13px 16px', borderBottom:`1px solid ${t.border}`, fontFamily:t.fontHead, fontWeight:800, fontSize:13, color:t.text2, textTransform:'uppercase', letterSpacing:1 }}>সব পণ্য</div>
                {products.map(p=>(<div key={p.id} style={{ padding:'12px 16px', borderBottom:`1px solid ${t.border}`, display:'flex', justifyContent:'space-between', alignItems:'center', gap:10 }}><div style={{ flex:1, minWidth:0 }}><div style={{ fontSize:13, fontWeight:600, color:t.text }}>{p.name}</div><div style={{ display:'flex', alignItems:'center', gap:8, marginTop:2, flexWrap:'wrap' }}><span style={{ fontSize:10, fontFamily:t.fontHead, color:t.text3, textTransform:'uppercase' }}>{p.type}</span>{p.barcode?<span style={{ fontSize:10, fontFamily:t.fontMono, color:t.accent, background:t.accent+'15', padding:'1px 6px', borderRadius:5 }}>{p.barcode}</span>:<span style={{ fontSize:10, fontFamily:t.fontHead, color:t.red+'80', fontStyle:'italic' }}>barcode নেই</span>}</div></div><div style={{ fontFamily:t.fontMono, fontSize:14, fontWeight:700, color:t.green, flexShrink:0 }}>৳{p.salePrice.toFixed(2)}</div></div>))}
                {products.length===0&&<div style={{ padding:28, textAlign:'center', color:t.text3 }}>কোনো পণ্য নেই</div>}
              </div>
            </div>
          )}

          {activeTab==='admin'&&adminAuthenticated&&(
            <AdminPanel t={t} isMobile={isMobile} products={products} sales={sales} purchases={purchases} inventory={inventory} scriptUrl={scriptUrl} backupUrl={backupUrl} showToast={showToast} setBackupStatus={setBackupStatus} refreshData={refreshData} loading={loading} setLoading={setLoading}/>
          )}
          {activeTab==='admin'&&!adminAuthenticated&&(
            <div className="fade-in" style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:60, gap:16 }}>
              <div style={{ width:64, height:64, background:t.orange+'20', borderRadius:18, display:'flex', alignItems:'center', justifyContent:'center' }}><Icon d={icons.lock} size={32} stroke={t.orange}/></div>
              <div style={{ fontFamily:t.fontHead, fontWeight:800, fontSize:18, color:t.text }}>Admin Panel</div>
              <div style={{ color:t.text3, fontSize:13, textAlign:'center' }}>এই পেজে প্রবেশ করতে পাসওয়ার্ড লাগবে</div>
              <Btn onClick={()=>setShowAdminLogin(true)} variant="orange" t={t}><Icon d={icons.unlock} size={16} stroke="#fff"/> পাসওয়ার্ড দিন</Btn>
            </div>
          )}

        </main>
      </div>
    </>
  );
}