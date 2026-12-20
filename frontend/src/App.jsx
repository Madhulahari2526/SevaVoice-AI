import React, { useEffect, useRef, useState } from 'react';

const API = 'http://127.0.0.1:8000';
const LANGUAGES = [
  { label: 'English', code: 'en-IN' },
  { label: 'తెలుగు', code: 'te-IN' },
  { label: 'हिन्दी', code: 'hi-IN' },
];

export default function App() {
  const [language, setLanguage] = useState('en-IN');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([{
    role: 'assistant',
    text: 'Hello! I am SevaVoice AI. I can help you navigate a student scholarship application using the approved information pack. What do you need help with?'
  }]);
  const [details, setDetails] = useState({
    name: '', course: '', year: '', scholarship_name: '', state: '', documents_available: []
  });
  const [caseFile, setCaseFile] = useState(null);
  const [status, setStatus] = useState('Checking backend…');
  const recognition = useRef(null);

  useEffect(() => {
    fetch(`${API}/health`).then(r => r.json())
      .then(d => setStatus(`Connected · ${d.knowledge_documents_loaded} knowledge chunks loaded`))
      .catch(() => setStatus('Backend not connected. Start FastAPI on port 8000.'));
  }, []);

  const speak = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    window.speechSynthesis.speak(utterance);
  };

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your message.');
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = language;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (event) => setMessage(event.results[0][0].transcript);
    recognition.current = rec;
    rec.start();
  };

  const send = async (e) => {
    e?.preventDefault();
    if (!message.trim() || busy) return;
    const userText = message.trim();
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setMessage('');
    setBusy(true);
    try {
      const response = await fetch(`${API}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, language })
      });
      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: data.answer,
        sources: data.sources,
        supported: data.supported
      }]);
      speak(data.answer.slice(0, 900));
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: 'I cannot reach the backend. Please check that the FastAPI server is running.'
      }]);
    } finally {
      setBusy(false);
    }
  };

  const update = (key, value) => setDetails(prev => ({ ...prev, [key]: value }));

  const generateCase = async () => {
    setBusy(true);
    try {
      const r = await fetch(`${API}/case-file`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          details,
          conversation_summary: messages.map(m => m.text).join('\n')
        })
      });
      if (!r.ok) throw new Error('Case request failed');
      setCaseFile(await r.json());
    } catch {
      alert('Could not generate case file. Is the backend running?');
    } finally {
      setBusy(false);
    }
  };

  const downloadCase = () => {
    if (!caseFile) return;
    const blob = new Blob([JSON.stringify(caseFile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${caseFile.case_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return <div className="app">
    <header className="topbar">
      <div className="brand">
        <div className="logo">S</div>
        <div><strong>SevaVoice AI</strong><small>Your voice. Your language. Your service.</small></div>
      </div>
      <select value={language} onChange={e => setLanguage(e.target.value)} aria-label="Conversation language">
        {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
      </select>
    </header>

    <main className="layout">
      <section className="hero">
        <span className="eyebrow">AI FOR EVERY CITIZEN</span>
        <h1>Scholarship guidance,<br/><em>made simpler.</em></h1>
        <p>Speak naturally. Understand the pathway. Prepare your documents with guidance grounded in approved information.</p>
        <div className="status"><span className="dot"/>{status}</div>
      </section>

      <section className="workspace">
        <div className="chat panel">
          <div className="panel-title">
            <div><h2>Voice assistant</h2><p>Ask in your selected language</p></div>
            <span className="live">● READY</span>
          </div>
          <div className="messages">
            {messages.map((m, i) => <div key={i} className={`message ${m.role}`}>
              <div className="bubble">
                <small>{m.role === 'user' ? 'YOU' : 'SEVAVOICE AI'}</small>
                <p>{m.text}</p>
                {m.sources?.length > 0 && <div className="sources">
                  <strong>Evidence from approved pack</strong>
                  {m.sources.map((s,j)=><div key={j}>• {s.file}{s.page ? ` · page ${s.page}` : ''}<blockquote>{s.snippet}</blockquote></div>)}
                </div>}
              </div>
            </div>)}
            {busy && <div className="typing">Working on your request…</div>}
          </div>
          <form className="composer" onSubmit={send}>
            <button type="button" className={`mic ${listening?'recording':''}`} onClick={startVoice} title="Speak"><span>🎙</span></button>
            <input value={message} onChange={e=>setMessage(e.target.value)} placeholder="Type or use the microphone…" />
            <button className="send" disabled={busy || !message.trim()}>Send</button>
          </form>
          <p className="hint">Speech recognition depends on browser and device support. You can always type instead.</p>
        </div>

        <aside className="panel details">
          <div className="panel-title">
            <div><h2>Student details</h2><p>Only provide what is needed</p></div>
            <span className="icon">▤</span>
          </div>
          <label>Name (optional)<input value={details.name} onChange={e=>update('name',e.target.value)} placeholder="Your name"/></label>
          <label>Course<input value={details.course} onChange={e=>update('course',e.target.value)} placeholder="e.g. B.Tech"/></label>
          <label>Year of study<input value={details.year} onChange={e=>update('year',e.target.value)} placeholder="e.g. Second year"/></label>
          <label>Scholarship name (if known)<input value={details.scholarship_name} onChange={e=>update('scholarship_name',e.target.value)} placeholder="Optional"/></label>
          <label>State<input value={details.state} onChange={e=>update('state',e.target.value)} placeholder="State / UT"/></label>
          <button className="primary full" onClick={generateCase} disabled={busy}>Generate readiness case file</button>
          {caseFile && <div className="case-preview">
            <h3>Case file created</h3>
            <p><b>Case:</b> {caseFile.case_id}</p>
            <p><b>Missing information:</b> {caseFile.missing_information.join(', ') || 'None in the fields collected'}</p>
            <p>{caseFile.authority_notice}</p>
            <button className="secondary full" onClick={downloadCase}>Download case file (JSON)</button>
          </div>}
        </aside>
      </section>
      <footer>SevaVoice AI · Prototype only · Not an official government service or eligibility decision.</footer>
    </main>
  </div>;
}
