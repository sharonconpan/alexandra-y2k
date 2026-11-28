import { useEffect, useRef, useState, FormEvent, ReactNode } from "react";
import { ArrowUp, Calendar, MapPin, Shirt, Gift, Share2, Volume2, VolumeX, Play, Pause, Crown } from "lucide-react";
import { config as c } from "./config";
import { saveRsvp, rsvpConfigured } from "./rsvp";

const Butterfly = ({ className = "" }) => (
  <svg className={"bf " + className} viewBox="0 0 100 80" aria-hidden>
    <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#FF35C8" /><stop offset="1" stopColor="#176BFF" /></linearGradient></defs>
    <path d="M50 40C40 10 10 0 8 20c-2 15 15 25 42 20-25 5-30 25-20 35 8 6 18-10 20-35zM50 40c10-30 40-40 42-20 2 15-15 25-42 20 25 5 30 25 20 35-8 6-18-10-20-35z" fill="url(#bg)" stroke="#fff" strokeWidth="1.5" />
    <path d="M50 25v40" stroke="#fff" strokeWidth="2" />
  </svg>
);
const Cd = ({ className = "" }) => <div className={"cd " + className} aria-hidden />;

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.15 });
    ref.current && io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${on ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

function Photo({ src, ratio, rot = 0, label }: { src: string; ratio: string; rot?: number; label: string }) {
  const [bad, setBad] = useState(false);
  return (
    <figure className="polaroid" style={{ transform: `rotate(${rot}deg)` }}>
      <div className="frame" style={{ aspectRatio: ratio }}>
        {bad ? <div className="ph"><span>✦</span>{label}<small>{src.split("/").slice(-2).join("/")}</small></div>
          : <img src={src} alt="" loading="lazy" onError={() => setBad(true)} />}
      </div>
    </figure>
  );
}

function useCountdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (c.eventYear == null) return null;
  const p = (n: number) => String(n).padStart(2, "0");
  const target = new Date(`${c.eventYear}-${p(c.month)}-${p(c.day)}T${p(c.hour)}:${p(c.minute)}:00${c.tz}`).getTime();
  const d = target - now;
  if (d <= 0) return { done: true, d: 0, h: 0, m: 0, s: 0 };
  return { done: false, d: Math.floor(d / 864e5), h: Math.floor(d / 36e5) % 24, m: Math.floor(d / 6e4) % 60, s: Math.floor(d / 1e3) % 60 };
}

function Player() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [prog, setProg] = useState(0);
  const a = useRef<HTMLAudioElement>(null);
  if (!c.tracks.length) return <div className="mp3"><div className="screen">Aún no hay canciones configuradas.<br /><small>Añade archivos en public/music y edita config.ts → tracks</small></div></div>;
  const t = c.tracks[i];
  const toggle = () => { const el = a.current!; playing ? el.pause() : el.play(); };
  return (
    <div className="mp3">
      <audio ref={a} src={t.src} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setI((i + 1) % c.tracks.length)}
        onTimeUpdate={() => setProg(a.current!.duration ? a.current!.currentTime / a.current!.duration : 0)} />
      <div className="screen"><Cd className="cd-sm spin" /><b>{t.title}</b><small>{t.artist}</small></div>
      <div className="bar"><i style={{ width: `${prog * 100}%` }} /></div>
      <button className="neon round" aria-label={playing ? "Pausar" : "Reproducir"} onClick={toggle}>{playing ? <Pause /> : <Play />}</button>
      <ol>{c.tracks.map((x, k) => <li key={k} className={k === i ? "on" : ""}><button onClick={() => { setI(k); setTimeout(() => a.current?.play(), 50); }}>{x.title} — {x.artist}</button></li>)}</ol>
    </div>
  );
}

function Rsvp() {
  const [st, setSt] = useState<"idle" | "sending" | "ok" | "demo" | "err">("idle");
  const [err, setErr] = useState("");
  const done = localStorage.getItem("rsvp-done") === "1";
  useEffect(() => { if (done) setSt("ok"); }, [done]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (st === "sending") return;
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") || "").trim();
    const guests = Number(f.get("guests") || 0);
    if (name.split(/\s+/).length < 2 || name.length < 4) return setErr("Escribe tu nombre y apellido.");
    if (!(guests >= 0 && guests <= 5)) return setErr("Acompañantes: entre 0 y 5.");
    setErr("");
    if (!rsvpConfigured) return setSt("demo");
    setSt("sending");
    try {
      await saveRsvp({ name, attending: f.get("attending") === "yes", guests, message: String(f.get("message") || "").slice(0, 300) });
      localStorage.setItem("rsvp-done", "1"); setSt("ok");
    } catch { setSt("err"); }
  }
  if (st === "ok") return <div className="card ok"><h3>You're on the list!</h3><p>Nos vemos en la fiesta.</p><Butterfly className="bf-sm" /></div>;
  if (st === "demo") return <div className="card ok"><h3>Modo demostración</h3><p>El formulario es válido, pero <b>tu respuesta NO se guardó</b>: falta configurar Supabase.</p><button className="neon" onClick={() => setSt("idle")}>Volver</button></div>;
  return (
    <form className="card form" onSubmit={submit} noValidate>
      {!rsvpConfigured && <p className="demo">⚠ Modo demostración: las respuestas no se guardan.</p>}
      <label>Nombre y apellido<input name="name" autoComplete="name" required maxLength={80} /></label>
      <fieldset><legend>¿Vienes?</legend>
        <label className="chip"><input type="radio" name="attending" value="yes" defaultChecked />SÍ</label>
        <label className="chip"><input type="radio" name="attending" value="no" />NO</label></fieldset>
      <label>Acompañantes<input name="guests" type="number" inputMode="numeric" min={0} max={5} defaultValue={0} /></label>
      <label>Mensaje para Alexandra (opcional)<textarea name="message" rows={3} maxLength={300} /></label>
      {err && <p className="error" role="alert">{err}</p>}
      {st === "err" && <p className="error" role="alert">No se pudo guardar. Inténtalo de nuevo.</p>}
      <button className="neon big" disabled={st === "sending"}>{st === "sending" ? "SENDING…" : "CONFIRM MY SPOT"}</button>
    </form>
  );
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [prog, setProg] = useState(0);
  const [top, setTop] = useState(false);
  const [mute, setMute] = useState(true);
  const bg = useRef<HTMLAudioElement>(null);
  const cd = useCountdown();
  const cur = useRef<HTMLDivElement>(null);

  useEffect(() => { document.body.style.overflow = entered ? "" : "hidden"; }, [entered]);
  useEffect(() => {
    const on = () => { const h = document.documentElement; setProg(h.scrollTop / (h.scrollHeight - h.clientHeight || 1)); setTop(h.scrollTop > 600); document.documentElement.style.setProperty("--py", String(h.scrollTop)); };
    addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!matchMedia("(pointer:fine)").matches) return;
    const mv = (e: MouseEvent) => cur.current && (cur.current.style.transform = `translate(${e.clientX}px,${e.clientY}px)`);
    addEventListener("mousemove", mv); return () => removeEventListener("mousemove", mv);
  }, []);
  const toggleSound = () => { const el = bg.current; if (!el) return; if (el.paused) { el.play(); setMute(false); } else { el.pause(); setMute(true); } };
  const share = async () => {
    const d = { title: "ALEXANDRA — 22nd Birthday", text: "¡Estás invitado/a! Cumpleaños #22 — Edición Y2K", url: location.href };
    try { navigator.share ? await navigator.share(d) : (await navigator.clipboard.writeText(location.href), alert("Enlace copiado")); } catch { /* cancelado */ }
  };
  const maps = c.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.place.replace("•", ","))}`;
  const num = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      <div className="bgfx" aria-hidden />
      <div className="progress" style={{ transform: `scaleX(${prog})` }} />
      <div className="cursor" ref={cur} aria-hidden />
      {c.tracks[0] && <audio ref={bg} src={c.tracks[0].src} loop />}

      {!entered && (
        <section className="intro">
          <Butterfly className="bf-big float" /><Cd className="cd-a" />
          <p className="eyebrow">YOU'RE INVITED</p>
          <h1 className="chrome">{c.name}</h1>
          <p className="eyebrow">{c.age}ND BIRTHDAY</p>
          <button className="neon big" onClick={() => setEntered(true)}>ENTER THE EXPERIENCE</button>
        </section>
      )}

      {entered && (
        <div className="fade-in">
          <header className="topbar">
            <span className="vip"><Crown size={14} /> VIP</span>
            <span>
              {c.tracks[0] && <button className="icon" aria-label="Sonido" onClick={toggleSound}>{mute ? <VolumeX /> : <Volume2 />}</button>}
              <button className="icon" aria-label="Compartir" onClick={share}><Share2 /></button>
            </span>
          </header>
          <main id="top">
            <section className="hero">
              <Butterfly className="bf-big float" /><Cd className="cd-a" /><Cd className="cd-b" />
              <h1 className="chrome">{c.name}</h1>
              <p className="sub">¡Cumpleaños #{c.age} — Edición Y2K!</p>
              <p className="eyebrow">scroll ↓</p>
            </section>

            <section><Reveal><h2 className="chrome h2">COUNTDOWN</h2></Reveal>
              {cd === null ? <p className="note">Falta configurar <code>eventYear</code> en src/config.ts</p>
                : cd.done ? <Reveal><div className="card ok"><h3>¡Es hoy!</h3><p>Let's make this night unforgettable ✦</p></div></Reveal>
                : <Reveal className="count">{([["DÍAS", cd.d], ["HORAS", cd.h], ["MIN", cd.m], ["SEG", cd.s]] as const).map(([l, v]) => <div key={l} className="card"><b>{num(v)}</b><small>{l}</small></div>)}</Reveal>}
            </section>

            <section><Reveal><h2 className="chrome h2">EVENT DETAILS</h2></Reveal>
              <Reveal><div className="card glow"><Calendar /><div><small>FECHA Y HORA</small><p>{c.dateText}</p></div></div></Reveal>
              <Reveal delay={80}><div className="card glow"><MapPin /><div><small>LUGAR</small><p>{c.place}</p><a className="neon" href={maps} target="_blank" rel="noopener noreferrer">ABRIR EN GOOGLE MAPS</a></div></div></Reveal>
              <Reveal delay={120}><div className="card glow"><Shirt /><div><small>DRESS CODE</small><p>2000's / Y2K</p><em>{c.dress}</em></div></div></Reveal>
              <Reveal delay={160}><div className="card glow"><Gift /><div><small>ACCESO VIP</small><p>{c.vip}</p></div></div></Reveal>
            </section>

            <section><Reveal><h2 className="chrome h2">THE BIRTHDAY GIRL</h2><p className="note">"{c.tagline}"</p></Reveal>
              <div className="masonry">{c.photos.map((p, k) => <Reveal key={k} delay={k * 60}><Photo {...p} label="TU FOTO AQUÍ" /></Reveal>)}</div>
            </section>

            <section><Reveal><h2 className="chrome h2">WHAT TO WEAR?</h2><p className="note">"Dress like it's 2000 again!"</p></Reveal>
              {c.lookbook.map((g) => (
                <Reveal key={g.title}><div className="look"><h3>{g.title}</h3>
                  <div className="tags">{g.tags.map((t) => <span key={t}>{t}</span>)}</div>
                  <div className="pin">{g.images.map((s, k) => <Photo key={s} src={s} ratio={k % 2 ? "4/5" : "3/4"} label={g.title} />)}</div></div></Reveal>
              ))}
            </section>

            <section><Reveal><h2 className="chrome h2">THE Y2K SOUNDTRACK</h2><Player /></Reveal></section>

            <section><Reveal><h2 className="chrome h2">ARE YOU COMING?</h2><p className="note">Tu nombre tiene que estar en la lista VIP.</p></Reveal><Reveal><Rsvp /></Reveal></section>

            <section className="hero end">
              <Butterfly className="bf-big float" /><Cd className="cd-a" />
              <h2 className="chrome h2">SEE YOU ON THE DANCE FLOOR!</h2><p className="sub">Let's make this night unforgettable.</p>
              <h1 className="chrome small">{c.name}</h1><p className="eyebrow">{c.age}ND BIRTHDAY</p>
              <a className="neon big" href="#top">VOLVER AL INICIO</a>
            </section>
          </main>
          {top && <a className="fab" href="#top" aria-label="Volver arriba"><ArrowUp /></a>}
        </div>
      )}
    </>
  );
}
