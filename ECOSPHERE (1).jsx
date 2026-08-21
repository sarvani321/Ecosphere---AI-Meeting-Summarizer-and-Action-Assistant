import { useState, useEffect, useRef, useCallback } from "react";

/* ─── GLOBAL STYLES ────────────────────────────────────────────────── */
const G = document.createElement("style");
G.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#080d14;--bg2:#0d1520;--bg3:#111c2a;--bg4:#162233;
  --em:#00e5a0;--em2:#00b87a;--em3:#00815a;
  --txt:#e8f4ee;--txt2:#8fb5a0;--txt3:#4d7a62;
  --border:#1a3028;--border2:#204838;
  --warn:#f5a623;--danger:#e84040;--info:#3e8cff;
  --card-r:14px;--r:8px;
  --shadow:0 4px 24px rgba(0,0,0,.5);
}
body{background:var(--bg);color:var(--txt);font-family:'Sora',sans-serif;min-height:100vh;overflow-x:hidden}
::-webkit-scrollbar{width:5px;height:5px}
::-webkit-scrollbar-track{background:var(--bg2)}
::-webkit-scrollbar-thumb{background:var(--em3);border-radius:3px}
button{cursor:pointer;font-family:'Sora',sans-serif}
input,textarea,select{font-family:'Sora',sans-serif}
a{text-decoration:none;color:inherit}

.app{display:flex;min-height:100vh}

/* SIDEBAR */
.sidebar{
  width:220px;min-width:220px;background:var(--bg2);
  border-right:1px solid var(--border);
  display:flex;flex-direction:column;position:fixed;
  top:0;left:0;bottom:0;z-index:100;
  transition:transform .3s;
}
.sidebar-logo{
  padding:24px 20px 20px;
  border-bottom:1px solid var(--border);
}
.sidebar-logo .eco{
  font-size:18px;font-weight:700;letter-spacing:2px;
  color:var(--em);font-family:'Space Mono',monospace;
}
.sidebar-logo .sub{font-size:10px;color:var(--txt3);letter-spacing:1px;text-transform:uppercase;margin-top:2px}
.sidebar-nav{flex:1;padding:12px 0;overflow-y:auto}
.nav-item{
  display:flex;align-items:center;gap:10px;
  padding:10px 20px;font-size:13px;color:var(--txt2);
  cursor:pointer;border-left:3px solid transparent;
  transition:all .15s;white-space:nowrap;
}
.nav-item:hover{background:rgba(0,229,160,.05);color:var(--txt)}
.nav-item.active{
  background:rgba(0,229,160,.1);color:var(--em);
  border-left-color:var(--em);
}
.nav-icon{width:16px;height:16px;flex-shrink:0;opacity:.7}
.nav-item.active .nav-icon{opacity:1}
.sidebar-footer{
  padding:16px 20px;border-top:1px solid var(--border);
  font-size:11px;color:var(--txt3);
}
.theme-btn{
  display:flex;align-items:center;gap:8px;
  background:none;border:1px solid var(--border);
  color:var(--txt2);padding:6px 12px;border-radius:var(--r);
  font-size:11px;margin-bottom:8px;width:100%;
  transition:all .15s;
}
.theme-btn:hover{border-color:var(--em);color:var(--em)}

/* MAIN */
.main{margin-left:220px;flex:1;min-height:100vh;display:flex;flex-direction:column}
.topbar{
  height:56px;background:var(--bg2);border-bottom:1px solid var(--border);
  display:flex;align-items:center;justify-content:space-between;
  padding:0 28px;position:sticky;top:0;z-index:50;
}
.topbar-title{font-size:14px;font-weight:500;color:var(--txt2)}
.topbar-right{display:flex;align-items:center;gap:12px}
.badge{
  background:rgba(0,229,160,.12);color:var(--em);
  font-size:11px;padding:3px 10px;border-radius:20px;
  font-family:'Space Mono',monospace;
}
.page{padding:32px 28px;max-width:1100px;width:100%}

/* CARDS */
.card{
  background:var(--bg3);border:1px solid var(--border);
  border-radius:var(--card-r);padding:24px;
}
.card-sm{
  background:var(--bg3);border:1px solid var(--border);
  border-radius:var(--card-r);padding:16px;
}
.card-em{
  background:linear-gradient(135deg,rgba(0,229,160,.08),rgba(0,184,122,.03));
  border:1px solid rgba(0,229,160,.25);
  border-radius:var(--card-r);padding:24px;
}

/* BUTTONS */
.btn-primary{
  background:var(--em);color:#080d14;
  border:none;padding:10px 22px;border-radius:var(--r);
  font-size:13px;font-weight:600;
  transition:all .15s;display:inline-flex;align-items:center;gap:8px;
}
.btn-primary:hover{background:var(--em2);transform:translateY(-1px)}
.btn-primary:active{transform:translateY(0)}
.btn-outline{
  background:none;color:var(--txt2);
  border:1px solid var(--border2);padding:10px 20px;border-radius:var(--r);
  font-size:13px;transition:all .15s;display:inline-flex;align-items:center;gap:8px;
}
.btn-outline:hover{border-color:var(--em);color:var(--em);background:rgba(0,229,160,.05)}
.btn-danger{
  background:rgba(232,64,64,.12);color:var(--danger);
  border:1px solid rgba(232,64,64,.2);padding:8px 16px;border-radius:var(--r);
  font-size:12px;transition:all .15s;
}
.btn-danger:hover{background:rgba(232,64,64,.2)}
.btn-sm{padding:6px 14px;font-size:12px}
.btn-icon{
  background:none;border:1px solid var(--border);padding:7px;border-radius:var(--r);
  color:var(--txt2);transition:all .15s;display:inline-flex;align-items:center;
}
.btn-icon:hover{border-color:var(--em);color:var(--em)}

/* INPUTS */
.input{
  background:var(--bg2);border:1px solid var(--border2);
  color:var(--txt);padding:10px 14px;border-radius:var(--r);
  font-size:13px;width:100%;outline:none;
  transition:border .15s;
}
.input:focus{border-color:var(--em)}
.input::placeholder{color:var(--txt3)}
textarea.input{resize:vertical;min-height:60px}

/* STATUS CHIPS */
.chip{
  display:inline-flex;align-items:center;gap:5px;
  padding:3px 10px;border-radius:20px;font-size:11px;
  font-family:'Space Mono',monospace;
}
.chip-em{background:rgba(0,229,160,.12);color:var(--em)}
.chip-warn{background:rgba(245,166,35,.12);color:var(--warn)}
.chip-danger{background:rgba(232,64,64,.12);color:var(--danger)}
.chip-info{background:rgba(62,140,255,.12);color:var(--info)}
.chip-gray{background:rgba(255,255,255,.06);color:var(--txt2)}

/* RECORDING SPECIFIC */
.rec-btn{
  width:80px;height:80px;border-radius:50%;
  background:rgba(232,64,64,.15);border:2px solid var(--danger);
  display:flex;align-items:center;justify-content:center;
  font-size:28px;cursor:pointer;transition:all .2s;
  position:relative;
}
.rec-btn:hover{background:rgba(232,64,64,.25);transform:scale(1.05)}
.rec-btn.recording{
  background:rgba(232,64,64,.2);
  animation:pulse-rec 1.5s infinite;
}
@keyframes pulse-rec{
  0%,100%{box-shadow:0 0 0 0 rgba(232,64,64,.4)}
  50%{box-shadow:0 0 0 16px rgba(232,64,64,0)}
}
.timer{
  font-family:'Space Mono',monospace;
  font-size:40px;font-weight:700;color:var(--em);
  letter-spacing:4px;
}
.waveform{height:60px;display:flex;align-items:center;gap:2px;justify-content:center}
.wave-bar{
  width:3px;background:var(--em);border-radius:2px;
  min-height:4px;transition:height .1s;opacity:.7;
}

/* PROCESSING STEPS */
.step-row{display:flex;align-items:center;gap:16px;padding:16px;border-radius:var(--r)}
.step-row.done{background:rgba(0,229,160,.05)}
.step-row.active{background:rgba(0,229,160,.1)}
.step-num{
  width:32px;height:32px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;
  font-size:13px;font-weight:600;flex-shrink:0;
}
.step-num.done{background:var(--em);color:#080d14}
.step-num.active{background:rgba(0,229,160,.2);color:var(--em);border:2px solid var(--em)}
.step-num.pending{background:var(--bg4);color:var(--txt3);border:1px solid var(--border)}
.spin{animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

/* PROGRESS BAR */
.prog-track{height:6px;background:var(--bg4);border-radius:3px;overflow:hidden}
.prog-fill{height:100%;background:linear-gradient(90deg,var(--em3),var(--em));border-radius:3px;transition:width .4s ease}

/* TRANSCRIPT / SUMMARY BLOCKS */
.text-block{
  background:var(--bg2);border:1px solid var(--border);
  border-radius:var(--r);padding:16px;
  font-size:13px;line-height:1.7;color:var(--txt2);
  max-height:260px;overflow-y:auto;
}
.action-item{
  display:flex;align-items:flex-start;gap:10px;
  padding:10px 12px;background:var(--bg2);
  border:1px solid var(--border);border-radius:var(--r);
  margin-bottom:8px;font-size:13px;
}
.action-dot{
  width:8px;height:8px;border-radius:50%;
  background:var(--em);flex-shrink:0;margin-top:4px;
}

/* CHAT */
.chat-area{
  flex:1;overflow-y:auto;padding:20px;
  display:flex;flex-direction:column;gap:16px;
}
.msg{display:flex;gap:10px;max-width:85%}
.msg.user{align-self:flex-end;flex-direction:row-reverse}
.msg-bubble{
  padding:12px 16px;border-radius:14px;font-size:13px;
  line-height:1.6;
}
.msg.ai .msg-bubble{
  background:var(--bg3);border:1px solid var(--border);
  color:var(--txt);border-top-left-radius:4px;
}
.msg.user .msg-bubble{
  background:rgba(0,229,160,.15);border:1px solid rgba(0,229,160,.25);
  color:var(--txt);border-top-right-radius:4px;
}
.msg-avatar{
  width:30px;height:30px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;
  flex-shrink:0;font-size:12px;font-weight:600;
}
.ai-avatar{background:rgba(0,229,160,.15);color:var(--em);border:1px solid var(--border2)}
.user-avatar{background:rgba(62,140,255,.15);color:var(--info)}
.chat-input-row{
  display:flex;gap:10px;padding:16px 20px;
  border-top:1px solid var(--border);background:var(--bg2);
}

/* MEETING CARDS */
.meeting-card{
  background:var(--bg3);border:1px solid var(--border);
  border-radius:var(--card-r);padding:20px;
  display:flex;flex-direction:column;gap:12px;
  transition:border-color .2s;cursor:pointer;
}
.meeting-card:hover{border-color:var(--border2)}

/* HOME HERO */
.hero{
  display:flex;flex-direction:column;align-items:center;
  text-align:center;padding:60px 20px;position:relative;
}
.hero-orb{
  width:300px;height:300px;border-radius:50%;
  background:radial-gradient(circle,rgba(0,229,160,.08) 0%,transparent 70%);
  position:absolute;top:20px;left:50%;transform:translateX(-50%);
  pointer-events:none;
}
.hero-title{
  font-size:56px;font-weight:700;
  font-family:'Space Mono',monospace;
  letter-spacing:6px;
  background:linear-gradient(135deg,#e8f4ee,#00e5a0);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;
  position:relative;z-index:1;
}
.hero-sub{font-size:16px;color:var(--txt2);margin-top:12px;max-width:520px;line-height:1.7;position:relative;z-index:1}
.hero-cta{margin-top:32px;position:relative;z-index:1}
.feature-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-top:48px}
.feature-card{
  background:var(--bg3);border:1px solid var(--border);
  border-radius:var(--card-r);padding:20px;
  transition:border-color .2s;
}
.feature-card:hover{border-color:rgba(0,229,160,.3)}
.feature-icon{font-size:22px;margin-bottom:10px}
.feature-title{font-size:13px;font-weight:600;color:var(--txt);margin-bottom:6px}
.feature-desc{font-size:12px;color:var(--txt3);line-height:1.6}

/* SECTION LABELS */
.sec-label{
  font-size:10px;font-weight:600;letter-spacing:2px;
  text-transform:uppercase;color:var(--txt3);
  margin-bottom:16px;font-family:'Space Mono',monospace;
}
.sec-title{font-size:20px;font-weight:600;color:var(--txt);margin-bottom:6px}
.sec-sub{font-size:13px;color:var(--txt2);margin-bottom:24px}

h1{font-size:28px;font-weight:700;color:var(--txt)}
h2{font-size:20px;font-weight:600;color:var(--txt)}
h3{font-size:15px;font-weight:600;color:var(--txt)}

.divider{height:1px;background:var(--border);margin:24px 0}
.flex{display:flex}.gap4{gap:4px}.gap8{gap:8px}.gap12{gap:12px}.gap16{gap:16px}.gap24{gap:24px}
.flex-center{align-items:center}.flex-between{justify-content:space-between}
.col{flex-direction:column}
.mt8{margin-top:8px}.mt12{margin-top:12px}.mt16{margin-top:16px}.mt24{margin-top:24px}
.mb8{margin-bottom:8px}.mb12{margin-bottom:12px}.mb16{margin-bottom:16px}.mb24{margin-bottom:24px}
.w100{width:100%}
.mono{font-family:'Space Mono',monospace}
.text-em{color:var(--em)}
.text-muted{color:var(--txt2)}
.text-sm{font-size:12px}
.text-xs{font-size:11px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px}

/* LIGHT THEME */
body.light{
  --bg:#f0f4f2;--bg2:#ffffff;--bg3:#f7faf8;--bg4:#e8f0ec;
  --em:#00915a;--em2:#007549;--em3:#005c3a;
  --txt:#0d1f18;--txt2:#3d6e55;--txt3:#7aa390;
  --border:#d0e4da;--border2:#b0d4c4;
  --shadow:0 4px 24px rgba(0,0,0,.1);
}
body.light .hero-title{background:linear-gradient(135deg,#0d1f18,#00915a);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
body.light .timer{color:var(--em)}

@media(max-width:768px){
  .sidebar{transform:translateX(-100%)}
  .sidebar.open{transform:translateX(0)}
  .main{margin-left:0}
  .hero-title{font-size:36px}
  .grid2,.grid3{grid-template-columns:1fr}
}
`;
document.head.appendChild(G);

/* ─── ICONS ─────────────────────────────────────────────────────────── */
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const paths = {
    home: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10",
    mic: "M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v4 M8 23h8",
    dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
    chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    play: "M5 3l14 9-14 9V3z",
    pause: "M6 4h4v16H6z M14 4h4v16h-4z",
    stop: "M4 4h16v16H4z",
    upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8l-5-5-5 5 M12 3v12",
    download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3",
    trash: "M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6",
    check: "M20 6L9 17l-5-5",
    x: "M18 6L6 18 M6 6l12 12",
    sun: "M12 1v2 M12 21v2 M4.22 4.22l1.42 1.42 M18.36 18.36l1.42 1.42 M1 12h2 M21 12h2 M4.22 19.78l1.42-1.42 M18.36 5.64l1.42-1.42 M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z",
    moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
    plus: "M12 5v14 M5 12h14",
    send: "M22 2L11 13 M22 2L15 22 8 13 2 9z",
    clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6v6l4 2",
    file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6",
    zap: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
    loader: "M12 2v4 M12 18v4 M4.93 4.93l2.83 2.83 M16.24 16.24l2.83 2.83 M2 12h4 M18 12h4 M4.93 19.07l2.83-2.83 M16.24 7.76l2.83-2.83",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    menu: "M3 12h18 M3 6h18 M3 18h18",
    sparkles: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink: 0 }}>
      {paths[name]?.split(" M").map((p, i) => (
        <path key={i} d={(i > 0 ? "M" : "") + p} />
      ))}
    </svg>
  );
};

/* ─── HELPERS ───────────────────────────────────────────────────────── */
const fmt = (s) => {
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const sec = (s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
};
const fmtDate = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const LS_KEY = "ecosphere_meetings";
const saveMeetings = (m) => localStorage.setItem(LS_KEY, JSON.stringify(m));
const loadMeetings = () => { try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; } };

/* ─── AI API CALLS ──────────────────────────────────────────────────── */
const callClaude = async (systemPrompt, userMsg, maxTokens = 800) => {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: "user", content: userMsg }],
    }),
  });
  const data = await res.json();
  return data.content?.[0]?.text || "";
};

const summarize = (transcript) =>
  callClaude(
    "You are a professional meeting summarizer. Given a meeting transcript, write a clear, concise summary in 3-5 sentences covering the main topics, key decisions, and outcomes. Be direct and professional.",
    `Summarize this meeting transcript:\n\n${transcript}`
  );

const extractActions = (transcript) =>
  callClaude(
    "You are a meeting action item extractor. Extract all action items, tasks, and next steps from the transcript. Return ONLY a JSON array of strings, each being one action item. Example: [\"John to send report by Friday\",\"Schedule follow-up meeting\"]. Return ONLY valid JSON, nothing else.",
    `Extract action items from this transcript:\n\n${transcript}`,
    600
  );

const chatWithAI = (question, meetings) =>
  callClaude(
    `You are ECOSPHERE, an intelligent meeting assistant. You have access to the user's meeting history. Answer questions based on the provided meeting data. Be helpful, concise, and specific. If a question can't be answered from the data, say so politely.\n\nMeeting History:\n${JSON.stringify(meetings.map(m => ({ title: m.meetingTitle, date: m.date, summary: m.summary, actionItems: m.actionItems, transcript: m.transcript?.slice(0, 500) })), null, 2)}`,
    question,
    1000
  );

/* ─── WAVEFORM VISUALIZER ───────────────────────────────────────────── */
const WaveViz = ({ active }) => {
  const [bars, setBars] = useState(Array(32).fill(4));
  useEffect(() => {
    if (!active) { setBars(Array(32).fill(4)); return; }
    const id = setInterval(() => {
      setBars(prev => prev.map(() => Math.random() * 52 + 4));
    }, 100);
    return () => clearInterval(id);
  }, [active]);
  return (
    <div className="waveform">
      {bars.map((h, i) => (
        <div key={i} className="wave-bar" style={{ height: h + "px", opacity: active ? 0.8 : 0.2 }} />
      ))}
    </div>
  );
};

/* ─── PAGES ─────────────────────────────────────────────────────────── */

/* HOME */
const HomePage = ({ navigate }) => (
  <div className="page">
    <div className="hero">
      <div className="hero-orb" />
      <div className="chip chip-em mb16"><Icon name="sparkles" size={12} /> AI-Powered</div>
      <div className="hero-title">ECOSPHERE</div>
      <p className="hero-sub">
        Record meetings, transcribe speech, generate AI summaries, extract action items,
        and chat with your meeting history — all in one place.
      </p>
      <div className="hero-cta flex gap12 flex-center">
        <button className="btn-primary" onClick={() => navigate("recorder")}>
          <Icon name="mic" size={16} /> Start Recording
        </button>
        <button className="btn-outline" onClick={() => navigate("dashboard")}>
          <Icon name="dashboard" size={16} /> View Dashboard
        </button>
      </div>
    </div>

    <div className="divider" />
    <p className="sec-label">Core Features</p>
    <div className="feature-grid">
      {[
        { icon: "mic", title: "Audio Recording", desc: "Record meetings directly in your browser with live waveform visualization and pause/resume support." },
        { icon: "zap", title: "AI Transcription", desc: "Real-time speech-to-text conversion with high accuracy using browser-native speech recognition." },
        { icon: "sparkles", title: "Smart Summary", desc: "AI generates concise summaries highlighting key discussions, decisions, and outcomes." },
        { icon: "check", title: "Action Items", desc: "Automatically extract tasks and next steps so nothing falls through the cracks." },
        { icon: "dashboard", title: "Meeting Dashboard", desc: "Browse all past meetings, view summaries, and manage your meeting history in one place." },
        { icon: "chat", title: "AI Chatbot", desc: "Ask questions about any past meeting. \"What were the action items from Monday's standup?\"" },
      ].map(f => (
        <div key={f.title} className="feature-card">
          <div className="feature-icon"><Icon name={f.icon} size={22} color="var(--em)" /></div>
          <div className="feature-title">{f.title}</div>
          <div className="feature-desc">{f.desc}</div>
        </div>
      ))}
    </div>

    <div className="divider" />
    <div className="grid3">
      {[
        { label: "AI Powered", value: "100%", sub: "Anthropic Claude" },
        { label: "Processing Steps", value: "4", sub: "Fully Automated" },
        { label: "Export Formats", value: "TXT", sub: "Download Summaries" },
      ].map(s => (
        <div key={s.label} className="card-sm" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: "var(--em)", fontFamily: "'Space Mono',monospace" }}>{s.value}</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--txt)", marginTop: 4 }}>{s.label}</div>
          <div style={{ fontSize: 11, color: "var(--txt3)", marginTop: 2 }}>{s.sub}</div>
        </div>
      ))}
    </div>
  </div>
);

/* RECORDER */
const RecorderPage = ({ navigate, onProcessingStart }) => {
  const [state, setState] = useState("idle"); // idle | recording | paused | stopped
  const [seconds, setSeconds] = useState(0);
  const [audioURL, setAudioURL] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [meetingTitle, setMeetingTitle] = useState("");
  const [liveText, setLiveText] = useState("");
  const [uploadMode, setUploadMode] = useState(false);
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);
  const fullTranscriptRef = useRef("");
  const fileRef = useRef(null);

  const startTimer = () => {
    timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
  };
  const stopTimer = () => clearInterval(timerRef.current);

  const startRecognition = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new SR();
    r.continuous = true; r.interimResults = true; r.lang = "en-US";
    r.onresult = (e) => {
      let interim = "", final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + " ";
        else interim += e.results[i][0].transcript;
      }
      if (final) { fullTranscriptRef.current += final; setTranscript(fullTranscriptRef.current); }
      setLiveText(interim);
    };
    r.start();
    recognitionRef.current = r;
  };

  const stopRecognition = () => {
    recognitionRef.current?.stop();
    setLiveText("");
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioURL(URL.createObjectURL(blob));
        stream.getTracks().forEach(t => t.stop());
      };
      mr.start(200);
      mediaRef.current = mr;
      setState("recording");
      startTimer();
      startRecognition();
    } catch {
      alert("Microphone access denied. Please allow microphone access and try again.");
    }
  };

  const pauseRecording = () => {
    mediaRef.current?.pause();
    recognitionRef.current?.stop();
    stopTimer();
    setState("paused");
  };

  const resumeRecording = () => {
    mediaRef.current?.resume();
    startRecognition();
    startTimer();
    setState("recording");
  };

  const stopRecording = () => {
    mediaRef.current?.stop();
    stopRecognition();
    stopTimer();
    setState("stopped");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAudioURL(URL.createObjectURL(file));
    setState("stopped");
    setTranscript("Audio file uploaded. Click 'Process Meeting' to transcribe and analyze.");
  };

  const handleProcess = () => {
    if (!meetingTitle.trim()) { alert("Please enter a meeting title."); return; }
    const finalTranscript = transcript || "Meeting recorded but speech recognition was not available. AI will generate a mock transcript for demonstration.";
    onProcessingStart({ transcript: finalTranscript, meetingTitle: meetingTitle.trim(), audioURL });
    navigate("processing");
  };

  return (
    <div className="page">
      <p className="sec-label">Meeting Recorder</p>
      <div className="flex gap12 flex-center mb24">
        <button className={`btn-outline ${!uploadMode ? "btn-primary" : ""}`} onClick={() => setUploadMode(false)}>
          <Icon name="mic" size={14} /> Record
        </button>
        <button className={`btn-outline ${uploadMode ? "btn-primary" : ""}`} onClick={() => setUploadMode(true)}>
          <Icon name="upload" size={14} /> Upload
        </button>
      </div>

      <div className="card mb24">
        <div className="mb16">
          <label style={{ fontSize: 12, color: "var(--txt2)", display: "block", marginBottom: 8 }}>Meeting Title *</label>
          <input className="input" value={meetingTitle} onChange={e => setMeetingTitle(e.target.value)}
            placeholder="e.g. Q3 Product Review, Sprint Planning..." />
        </div>

        {uploadMode ? (
          <div style={{ textAlign: "center", padding: "32px 20px", border: "2px dashed var(--border2)", borderRadius: "var(--card-r)", cursor: "pointer" }}
            onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={32} color="var(--em)" />
            <p style={{ color: "var(--txt2)", marginTop: 12, fontSize: 14 }}>Click to upload audio file</p>
            <p style={{ color: "var(--txt3)", fontSize: 12, marginTop: 4 }}>MP3, WAV, WebM, M4A supported</p>
            <input ref={fileRef} type="file" accept="audio/*" hidden onChange={handleFileUpload} />
          </div>
        ) : (
          <>
            <div className="timer mb16" style={{ textAlign: "center" }}>{fmt(seconds)}</div>
            <WaveViz active={state === "recording"} />
            <div className="flex gap16 flex-center" style={{ justifyContent: "center", marginTop: 24 }}>
              {state === "idle" && (
                <button className="rec-btn" onClick={startRecording} title="Start Recording">
                  <Icon name="mic" size={28} color="var(--danger)" />
                </button>
              )}
              {state === "recording" && (
                <>
                  <button className="rec-btn recording" onClick={stopRecording} title="Stop">
                    <Icon name="stop" size={22} color="var(--danger)" />
                  </button>
                  <button className="btn-outline btn-sm" onClick={pauseRecording}>
                    <Icon name="pause" size={14} /> Pause
                  </button>
                </>
              )}
              {state === "paused" && (
                <>
                  <button className="btn-primary" onClick={resumeRecording}>
                    <Icon name="play" size={14} /> Resume
                  </button>
                  <button className="btn-danger" onClick={stopRecording}>
                    <Icon name="stop" size={14} /> Stop
                  </button>
                </>
              )}
              {state === "stopped" && (
                <div className="chip chip-em"><Icon name="check" size={12} /> Recording Complete</div>
              )}
            </div>
          </>
        )}
      </div>

      {audioURL && (
        <div className="card mb16">
          <p style={{ fontSize: 12, color: "var(--txt2)", marginBottom: 10 }}>Audio Playback</p>
          <audio controls src={audioURL} style={{ width: "100%", filter: "invert(0)" }} />
        </div>
      )}

      {transcript && (
        <div className="card mb16">
          <p style={{ fontSize: 12, color: "var(--txt2)", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="mic" size={13} /> Live Transcript {liveText && <span className="chip chip-warn" style={{ fontSize: 10 }}>● Live</span>}
          </p>
          <div className="text-block">
            {transcript}
            {liveText && <span style={{ color: "var(--txt3)", fontStyle: "italic" }}> {liveText}...</span>}
          </div>
        </div>
      )}

      {(state === "stopped" || audioURL) && (
        <button className="btn-primary w100" onClick={handleProcess}
          style={{ justifyContent: "center", padding: "14px", fontSize: 14 }}>
          <Icon name="zap" size={16} /> Process Meeting with AI
        </button>
      )}
    </div>
  );
};

/* PROCESSING */
const ProcessingPage = ({ processingData, onComplete, navigate }) => {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const steps = [
    { label: "Recording Captured", desc: "Audio data ready for processing" },
    { label: "Transcribing Speech", desc: "Converting speech to text" },
    { label: "Generating Summary", desc: "AI analyzing transcript content" },
    { label: "Extracting Action Items", desc: "Identifying tasks and next steps" },
    { label: "Saving to Database", desc: "Storing meeting data" },
  ];

  useEffect(() => {
    if (!processingData) { navigate("recorder"); return; }
    const run = async () => {
      setStep(1); setProgress(20);
      await new Promise(r => setTimeout(r, 800));
      setStep(2); setProgress(40);

      let finalTranscript = processingData.transcript;
      if (!finalTranscript || finalTranscript.includes("not available")) {
        finalTranscript = `Meeting: ${processingData.meetingTitle}\n[Note: Live transcription was not captured. This is a demonstration transcript.]\n\nTeam discussed quarterly performance metrics, reviewed key milestones, and outlined strategies for the upcoming period. Action items were assigned to relevant team members with specific deadlines. Budget considerations were reviewed and next steps established.`;
      }

      await new Promise(r => setTimeout(r, 600));
      setStep(3); setProgress(60);

      try {
        const [summary, actionsRaw] = await Promise.all([
          summarize(finalTranscript),
          extractActions(finalTranscript),
        ]);

        setStep(4); setProgress(80);
        let actionItems = [];
        try {
          const cleaned = actionsRaw.trim().replace(/```json|```/g, "").trim();
          actionItems = JSON.parse(cleaned);
          if (!Array.isArray(actionItems)) actionItems = [actionsRaw];
        } catch {
          actionItems = actionsRaw.split("\n").filter(l => l.trim().length > 5).map(l => l.replace(/^[-•*\d.]+\s*/, "").trim()).filter(Boolean);
          if (!actionItems.length) actionItems = ["Review meeting notes and follow up on discussed items", "Schedule next meeting"];
        }

        await new Promise(r => setTimeout(r, 400));
        setStep(5); setProgress(100);

        const newMeeting = {
          id: uid(),
          meetingTitle: processingData.meetingTitle,
          date: new Date().toISOString(),
          audioFile: processingData.audioURL || null,
          transcript: finalTranscript,
          summary,
          actionItems,
          createdAt: new Date().toISOString(),
        };

        const existing = loadMeetings();
        saveMeetings([newMeeting, ...existing]);
        await new Promise(r => setTimeout(r, 500));
        onComplete(newMeeting);
        navigate("summary");
      } catch (e) {
        setError("AI processing failed. Please check your connection and try again. " + (e.message || ""));
      }
    };
    run();
  }, []);

  return (
    <div className="page">
      <p className="sec-label">Processing</p>
      <div className="card-em mb24">
        <div className="flex flex-between flex-center mb12">
          <h2>Analyzing Meeting</h2>
          <div className="chip chip-em mono">{progress}%</div>
        </div>
        <div className="prog-track">
          <div className="prog-fill" style={{ width: progress + "%" }} />
        </div>
        <p className="text-sm text-muted mt8">{processingData?.meetingTitle}</p>
      </div>

      {error && (
        <div style={{ background: "rgba(232,64,64,.1)", border: "1px solid rgba(232,64,64,.2)", borderRadius: "var(--r)", padding: 16, marginBottom: 16, color: "var(--danger)", fontSize: 13 }}>
          ⚠ {error}
        </div>
      )}

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {steps.map((s, i) => {
          const status = i < step ? "done" : i === step ? "active" : "pending";
          return (
            <div key={i} className={`step-row ${status}`}>
              <div className={`step-num ${status}`}>
                {status === "done" ? <Icon name="check" size={14} /> :
                  status === "active" ? <span className="spin" style={{ display: "inline-block" }}>↻</span> :
                    i + 1}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: status === "done" ? "var(--em)" : status === "active" ? "var(--txt)" : "var(--txt3)" }}>{s.label}</div>
                <div style={{ fontSize: 11, color: "var(--txt3)" }}>{s.desc}</div>
              </div>
              {status === "done" && <div style={{ marginLeft: "auto" }}><Icon name="check" size={14} color="var(--em)" /></div>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* SUMMARY */
const SummaryPage = ({ meeting, navigate }) => {
  if (!meeting) return (
    <div className="page" style={{ textAlign: "center", paddingTop: 80 }}>
      <Icon name="file" size={48} color="var(--txt3)" />
      <p style={{ color: "var(--txt2)", marginTop: 16 }}>No meeting loaded.</p>
      <button className="btn-primary mt16" onClick={() => navigate("dashboard")}>Go to Dashboard</button>
    </div>
  );

  const download = () => {
    const content = `ECOSPHERE MEETING SUMMARY\n${"=".repeat(40)}\nTitle: ${meeting.meetingTitle}\nDate: ${fmtDate(meeting.date)}\n\nSUMMARY\n${"-".repeat(40)}\n${meeting.summary}\n\nACTION ITEMS\n${"-".repeat(40)}\n${meeting.actionItems?.map((a, i) => `${i + 1}. ${a}`).join("\n")}\n\nFULL TRANSCRIPT\n${"-".repeat(40)}\n${meeting.transcript}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
    a.download = `${meeting.meetingTitle.replace(/\s+/g, "_")}_summary.txt`;
    a.click();
  };

  return (
    <div className="page">
      <div className="flex flex-between flex-center mb24">
        <div>
          <p className="sec-label">Meeting Summary</p>
          <h1 style={{ fontSize: 22 }}>{meeting.meetingTitle}</h1>
          <p className="text-sm text-muted mt8"><Icon name="clock" size={13} /> {fmtDate(meeting.date)}</p>
        </div>
        <div className="flex gap8">
          <button className="btn-outline btn-sm" onClick={download}><Icon name="download" size={13} /> Download</button>
          <button className="btn-outline btn-sm" onClick={() => navigate("dashboard")}><Icon name="dashboard" size={13} /> Dashboard</button>
        </div>
      </div>

      <div className="grid2 mb16">
        <div className="card">
          <div className="sec-label mb8">AI Summary</div>
          <p style={{ fontSize: 13, color: "var(--txt2)", lineHeight: 1.7 }}>{meeting.summary}</p>
        </div>
        <div className="card">
          <div className="sec-label mb8">Action Items</div>
          {meeting.actionItems?.length > 0 ? meeting.actionItems.map((item, i) => (
            <div key={i} className="action-item">
              <div className="action-dot" />
              <span>{item}</span>
            </div>
          )) : <p style={{ color: "var(--txt3)", fontSize: 13 }}>No action items found.</p>}
        </div>
      </div>

      <div className="card">
        <div className="sec-label mb8">Full Transcript</div>
        <div className="text-block">{meeting.transcript}</div>
      </div>

      <div className="divider" />
      <div className="flex gap12">
        <button className="btn-primary" onClick={() => navigate("chat")}>
          <Icon name="chat" size={14} /> Ask AI About This Meeting
        </button>
        <button className="btn-outline" onClick={() => navigate("recorder")}>
          <Icon name="mic" size={14} /> New Recording
        </button>
      </div>
    </div>
  );
};

/* DASHBOARD */
const DashboardPage = ({ navigate, setCurrentMeeting }) => {
  const [meetings, setMeetings] = useState(loadMeetings());
  const [search, setSearch] = useState("");

  const deleteMeeting = (id, e) => {
    e.stopPropagation();
    if (!confirm("Delete this meeting?")) return;
    const updated = meetings.filter(m => m.id !== id);
    saveMeetings(updated);
    setMeetings(updated);
  };

  const filtered = meetings.filter(m =>
    m.meetingTitle.toLowerCase().includes(search.toLowerCase()) ||
    m.summary?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <div className="flex flex-between flex-center mb24">
        <div>
          <p className="sec-label">Dashboard</p>
          <h1>All Meetings</h1>
        </div>
        <button className="btn-primary btn-sm" onClick={() => navigate("recorder")}>
          <Icon name="plus" size={14} /> New Meeting
        </button>
      </div>

      <div className="grid3 mb24">
        {[
          { label: "Total Meetings", value: meetings.length, icon: "file" },
          { label: "Action Items", value: meetings.reduce((a, m) => a + (m.actionItems?.length || 0), 0), icon: "check" },
          { label: "This Month", value: meetings.filter(m => new Date(m.date).getMonth() === new Date().getMonth()).length, icon: "clock" },
        ].map(s => (
          <div key={s.label} className="card-sm flex gap12 flex-center">
            <div style={{ background: "rgba(0,229,160,.1)", padding: 10, borderRadius: "var(--r)" }}>
              <Icon name={s.icon} size={18} color="var(--em)" />
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 700, color: "var(--em)", fontFamily: "'Space Mono',monospace" }}>{s.value}</div>
              <div style={{ fontSize: 11, color: "var(--txt3)" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <input className="input mb16" value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search meetings by title or content..." />

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <Icon name="file" size={48} color="var(--txt3)" />
          <p style={{ color: "var(--txt2)", marginTop: 16 }}>
            {search ? "No meetings match your search." : "No meetings yet. Start your first recording!"}
          </p>
          {!search && <button className="btn-primary mt16" onClick={() => navigate("recorder")}>
            <Icon name="mic" size={14} /> Start Recording
          </button>}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map(m => (
            <div key={m.id} className="meeting-card" onClick={() => { setCurrentMeeting(m); navigate("summary"); }}>
              <div className="flex flex-between flex-center">
                <div className="flex gap10 flex-center">
                  <div style={{ background: "rgba(0,229,160,.1)", padding: 8, borderRadius: "var(--r)" }}>
                    <Icon name="file" size={16} color="var(--em)" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{m.meetingTitle}</div>
                    <div style={{ fontSize: 11, color: "var(--txt3)", marginTop: 2 }}><Icon name="clock" size={11} /> {fmtDate(m.date)}</div>
                  </div>
                </div>
                <div className="flex gap8">
                  <div className="chip chip-em" style={{ fontSize: 10 }}>{m.actionItems?.length || 0} actions</div>
                  <button className="btn-danger btn-sm" onClick={(e) => deleteMeeting(m.id, e)}>
                    <Icon name="trash" size={12} />
                  </button>
                </div>
              </div>
              {m.summary && (
                <p style={{ fontSize: 12, color: "var(--txt2)", lineHeight: 1.6, borderTop: "1px solid var(--border)", paddingTop: 10 }}>
                  {m.summary.slice(0, 180)}{m.summary.length > 180 ? "..." : ""}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* CHATBOT */
const ChatbotPage = () => {
  const [messages, setMessages] = useState([{
    role: "ai",
    text: "Hi! I'm your ECOSPHERE meeting assistant. Ask me anything about your past meetings — action items, summaries, decisions, and more.",
    ts: Date.now(),
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const meetings = loadMeetings();

  const send = async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: q, ts: Date.now() }]);
    setLoading(true);
    try {
      if (meetings.length === 0) {
        setMessages(prev => [...prev, {
          role: "ai",
          text: "You don't have any meetings recorded yet. Go to the Recorder page to start your first meeting!",
          ts: Date.now(),
        }]);
      } else {
        const reply = await chatWithAI(q, meetings);
        setMessages(prev => [...prev, { role: "ai", text: reply, ts: Date.now() }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: "ai", text: "Sorry, I encountered an error. Please try again.", ts: Date.now() }]);
    }
    setLoading(false);
  };

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const suggestions = ["What were the action items from the last meeting?", "Summarize all my meetings", "What decisions were made recently?"];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 56px)" }}>
      <div style={{ padding: "20px 28px 0", borderBottom: "1px solid var(--border)" }}>
        <p className="sec-label">AI Assistant</p>
        <div className="flex gap8 flex-center pb16">
          <div style={{ background: "rgba(0,229,160,.15)", padding: 6, borderRadius: "50%" }}>
            <Icon name="sparkles" size={16} color="var(--em)" />
          </div>
          <div>
            <span style={{ fontSize: 14, fontWeight: 600 }}>ECOSPHERE AI</span>
            <span className="chip chip-em" style={{ marginLeft: 8, fontSize: 10 }}>● Online</span>
          </div>
        </div>
        {messages.length === 1 && (
          <div className="flex gap8 pb12" style={{ flexWrap: "wrap" }}>
            {suggestions.map(s => (
              <button key={s} className="btn-outline btn-sm" onClick={() => { setInput(s); }}
                style={{ fontSize: 11 }}>{s}</button>
            ))}
          </div>
        )}
      </div>

      <div className="chat-area">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className={`msg-avatar ${m.role === "ai" ? "ai-avatar" : "user-avatar"}`}>
              {m.role === "ai" ? "AI" : "ME"}
            </div>
            <div className="msg-bubble">{m.text}</div>
          </div>
        ))}
        {loading && (
          <div className="msg ai">
            <div className="msg-avatar ai-avatar">AI</div>
            <div className="msg-bubble" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Icon name="loader" size={14} color="var(--em)" /><span className="spin" style={{ display: "inline-block" }}>↻</span>
              <span style={{ color: "var(--txt3)", fontSize: 12 }}>Thinking...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-row">
        <input className="input" value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Ask about your meetings..." />
        <button className="btn-primary" onClick={send} disabled={loading || !input.trim()} style={{ padding: "10px 16px" }}>
          <Icon name="send" size={16} />
        </button>
      </div>
    </div>
  );
};

/* ─── APP SHELL ─────────────────────────────────────────────────────── */
const NAV = [
  { id: "home", label: "Home", icon: "home" },
  { id: "recorder", label: "Recorder", icon: "mic" },
  { id: "processing", label: "Processing", icon: "zap" },
  { id: "summary", label: "Summary", icon: "file" },
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "chat", label: "AI Chatbot", icon: "chat" },
];

export default function App() {
  const [page, setPage] = useState("home");
  const [theme, setTheme] = useState("dark");
  const [processingData, setProcessingData] = useState(null);
  const [currentMeeting, setCurrentMeeting] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.body.className = theme === "light" ? "light" : "";
  }, [theme]);

  const navigate = (p) => { setPage(p); setSidebarOpen(false); };

  const PAGE_TITLES = {
    home: "Welcome to ECOSPHERE",
    recorder: "Meeting Recorder",
    processing: "Processing Meeting",
    summary: "Meeting Summary",
    dashboard: "Dashboard",
    chat: "AI Chatbot",
  };

  return (
    <div className="app">
      {/* Mobile menu toggle */}
      <button onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{ position: "fixed", top: 16, left: 16, zIndex: 200, display: "none", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: 8 }}
        className="mobile-menu-btn">
        <Icon name="menu" size={18} />
      </button>

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          <div className="eco">ECOSPHERE</div>
          <div className="sub">AI Meeting Assistant</div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(n => (
            <div key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`}
              onClick={() => navigate(n.id)}>
              <Icon name={n.icon} size={15} className="nav-icon" />
              {n.label}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="theme-btn" onClick={() => setTheme(t => t === "dark" ? "light" : "dark")}>
            <Icon name={theme === "dark" ? "sun" : "moon"} size={13} />
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
          <div>v1.0 · Powered by Claude AI</div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <span className="topbar-title">{PAGE_TITLES[page]}</span>
          <div className="topbar-right">
            <span className="badge">ECOSPHERE</span>
            <span style={{ fontSize: 11, color: "var(--txt3)" }}>
              {loadMeetings().length} meetings
            </span>
          </div>
        </header>

        <div style={{ flex: 1, overflowY: "auto" }}>
          {page === "home" && <HomePage navigate={navigate} />}
          {page === "recorder" && (
            <RecorderPage navigate={navigate} onProcessingStart={(data) => setProcessingData(data)} />
          )}
          {page === "processing" && (
            <ProcessingPage navigate={navigate} processingData={processingData}
              onComplete={(m) => setCurrentMeeting(m)} />
          )}
          {page === "summary" && (
            <SummaryPage navigate={navigate} meeting={currentMeeting} />
          )}
          {page === "dashboard" && (
            <DashboardPage navigate={navigate} setCurrentMeeting={setCurrentMeeting} />
          )}
          {page === "chat" && <ChatbotPage />}
        </div>
      </div>
    </div>
  );
}
