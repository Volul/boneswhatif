import { useCallback, useEffect, useRef, useState } from 'react';
import { renderFrame } from './engine/director';
import { SHOTS, DURATION, CHAPTERS, chapterTime } from './story';
import { sound } from './engine/audio';

const CW = 1600, CH = 900, SCALE = CW / 1920;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function App() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const T = useRef(0);
  const playing = useRef(false);
  const speed = useRef(1);
  const recorder = useRef<MediaRecorder | null>(null);
  const [started, setStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [uiT, setUiT] = useState(0);
  const [spd, setSpd] = useState(1);
  const [muted, setMuted] = useState(false);
  const [rec, setRec] = useState(false);
  const [ended, setEnded] = useState(false);
  const [full, setFull] = useState(false);

  const draw = useCallback(() => {
    const cv = cvRef.current; if (!cv) return;
    const g = cv.getContext('2d'); if (!g) return;
    renderFrame(g, SHOTS, Math.min(T.current, DURATION - 0.001), Math.floor(T.current * 24), SCALE);
  }, []);

  useEffect(() => {
    let raf = 0, last = performance.now(), lastUi = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (playing.current) {
        T.current += dt * speed.current;
        if (T.current >= DURATION) {
          T.current = DURATION; playing.current = false; setIsPlaying(false); setEnded(true); sound.stop();
          if (recorder.current) { recorder.current.stop(); recorder.current = null; setRec(false); }
        } else sound.tick(T.current, speed.current);
      }
      draw();
      if (now - lastUi > 120) { lastUi = now; setUiT(T.current); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const fs = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', fs);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('fullscreenchange', fs); };
  }, [draw]);

  const play = useCallback(() => {
    if (T.current >= DURATION - 0.05) T.current = 0;
    setEnded(false);
    playing.current = true; setIsPlaying(true);
    sound.start(T.current);
  }, []);
  const pause = useCallback(() => { playing.current = false; setIsPlaying(false); sound.stop(); }, []);
  const toggle = useCallback(() => (playing.current ? pause() : play()), [play, pause]);
  const seek = useCallback((t: number) => {
    T.current = Math.max(0, Math.min(DURATION - 0.01, t)); setUiT(T.current); setEnded(false);
    if (playing.current) sound.seek(T.current);
  }, []);
  const begin = async () => {
    try { await Promise.race([Promise.all(['700 40px Fredoka', '900 30px Nunito', 'italic 900 40px "Playfair Display"'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]); } catch { /* ignore */ }
    setStarted(true); T.current = 0; play();
  };
  const fullscreen = () => { if (document.fullscreenElement) document.exitFullscreen(); else wrapRef.current?.requestFullscreen(); };
  const record = () => {
    const cv = cvRef.current; if (!cv || rec) return;
    sound.init();
    const stream = cv.captureStream(24);
    sound.dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    const mr = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus') ? 'video/webm;codecs=vp9,opus' : 'video/webm', videoBitsPerSecond: 8_000_000 });
    const chunks: Blob[] = [];
    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mr.onstop = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })); a.download = 'what-if-your-bones-were-10x-stronger.webm'; a.click(); };
    recorder.current = mr; mr.start(1000); setRec(true);
    speed.current = 1; setSpd(1); T.current = 0; setStarted(true); play();
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!started) return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      else if (e.code === 'ArrowRight') seek(T.current + 5);
      else if (e.code === 'ArrowLeft') seek(T.current - 5);
      else if (e.key === 'f') fullscreen();
      else if (e.key === 'm') { setMuted((m) => { sound.setMuted(!m); return !m; }); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [started, toggle, seek]);

  const cur = SHOTS.find((s) => uiT >= s.start && uiT < s.end);
  const btn = 'rounded-lg px-3 py-1.5 text-sm font-semibold text-white/90 bg-white/10 hover:bg-white/20 transition active:scale-95';

  return (
    <div className="min-h-screen w-full bg-[#07060d] text-white flex flex-col items-center justify-center p-3 sm:p-6 font-sans">
      <div ref={wrapRef} className={`w-full max-w-[1280px] ${full ? 'max-w-none h-screen flex flex-col justify-center bg-black' : ''}`}>
        <div className="relative w-full aspect-video overflow-hidden rounded-xl bg-black shadow-[0_20px_80px_rgba(120,80,255,0.25)] ring-1 ring-white/10" onClick={() => started && toggle()}>
          <canvas ref={cvRef} width={CW} height={CH} className="absolute inset-0 w-full h-full" />
          {!started && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center bg-[radial-gradient(ellipse_at_center,rgba(40,24,80,0.7),rgba(5,4,12,0.96))] px-6" onClick={(e) => e.stopPropagation()}>
              <p className="tracking-[0.35em] text-xs sm:text-sm text-amber-200/80 mb-3 uppercase">A 2D animated film · 16:9 · 10:00</p>
              <h1 className="text-3xl sm:text-6xl font-bold leading-tight" style={{ fontFamily: "'Fredoka',sans-serif" }}>
                What if your bones were <span className="text-amber-300 drop-shadow-[0_0_24px_rgba(255,170,40,0.7)]">10× stronger?</span>
              </h1>
              <p className="mt-4 max-w-xl text-white/60 text-sm sm:text-base">Stick-figure cinema in the aiTrends 2D style. No voiceover, no captions: just pictures, music and sound effects.</p>
              <div className="flex gap-3 mt-7 flex-wrap justify-center">
                <button onClick={begin} className="rounded-full bg-amber-400 text-black font-bold px-8 py-3 text-lg hover:bg-amber-300 transition active:scale-95 shadow-[0_0_40px_rgba(255,190,60,0.5)]">▶ Play film</button>
                <button onClick={() => { setStarted(true); seek(0); }} className="rounded-full bg-white/10 px-6 py-3 text-lg hover:bg-white/20 transition">Browse frames</button>
              </div>
            </div>
          )}
          {started && !isPlaying && !ended && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-20 h-20 rounded-full bg-black/55 flex items-center justify-center text-4xl backdrop-blur">▶</div>
            </div>
          )}
          {ended && (
            <div className="absolute inset-0 flex items-center justify-center">
              <button onClick={(e) => { e.stopPropagation(); T.current = 0; play(); }} className="rounded-full bg-amber-400 text-black font-bold px-8 py-3 text-lg shadow-[0_0_40px_rgba(255,190,60,0.5)]">↺ Watch again</button>
            </div>
          )}
          {rec && <div className="absolute top-3 right-3 flex items-center gap-2 rounded-full bg-red-600/90 px-3 py-1 text-xs font-bold"><span className="w-2 h-2 rounded-full bg-white animate-pulse" />RECORDING</div>}
        </div>

        {started && (
          <div className={`mt-3 select-none ${full ? 'px-4 pb-3' : ''}`}>
            <div className="relative">
              <input type="range" min={0} max={DURATION} step={0.1} value={uiT} onChange={(e) => seek(parseFloat(e.target.value))} className="w-full accent-amber-400 h-2 cursor-pointer" />
            </div>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <button className={btn} onClick={toggle}>{isPlaying ? '❚❚ Pause' : '▶ Play'}</button>
              <button className={btn} onClick={() => seek(uiT - 10)}>−10s</button>
              <button className={btn} onClick={() => seek(uiT + 10)}>+10s</button>
              <span className="font-mono text-sm text-white/70 px-2">{fmt(uiT)} / {fmt(DURATION)}</span>
              <span className="hidden md:inline text-xs text-white/35">shot {cur ? cur.idx + 1 : 0}/{SHOTS.length}</span>
              <div className="flex-1" />
              <select value={spd} onChange={(e) => { const v = parseFloat(e.target.value); speed.current = v; setSpd(v); }} className="rounded-lg bg-white/10 px-2 py-1.5 text-sm">
                {[1, 2, 4].map((v) => <option key={v} value={v} className="text-black">{v}×</option>)}
              </select>
              <button className={btn} onClick={() => { const m = !muted; setMuted(m); sound.setMuted(m); sound.init(); }}>{muted ? '🔇 Muted' : '🔊 Sound'}</button>
              <button className={btn} onClick={record} title="Plays the film once at 1× and saves a 16:9 WebM">{rec ? '● Recording…' : '⏺ Export WebM'}</button>
              <button className={btn} onClick={fullscreen}>{full ? 'Exit' : '⛶ Fullscreen'}</button>
            </div>
            <div className="flex gap-1.5 mt-3 flex-wrap">
              {CHAPTERS.map((c) => {
                const t = chapterTime(c.id);
                const idx = CHAPTERS.findIndex((x) => x.id === c.id);
                const nxt = CHAPTERS[idx + 1] ? chapterTime(CHAPTERS[idx + 1].id) : DURATION;
                const on = uiT >= t && uiT < nxt;
                return (
                  <button key={c.id} onClick={() => seek(t)} className={`rounded-full px-3 py-1 text-xs transition ${on ? 'bg-amber-400 text-black font-bold' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}>
                    {fmt(t)} · {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
