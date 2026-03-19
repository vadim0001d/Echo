// @ts-nocheck
import { useState, useEffect, useRef } from "react";
import { motion, useMotionValue } from "framer-motion";

function FilmGrain() {
  return (
    <svg
      className="fixed inset-0 w-full h-full pointer-events-none z-50 opacity-[0.035]"
      style={{ mixBlendMode: "overlay" }}
    >
      <filter id="grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves="4"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  );
}

function Starfield() {
  const stars = Array.from({ length: 120 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 1.5 + 0.3,
    delay: Math.random() * 6,
    dur: Math.random() * 4 + 3,
  }));
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {stars.map((s) => (
        <motion.div
          key={s.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
          }}
          animate={{ opacity: [0.1, 0.7, 0.1] }}
          transition={{
            duration: s.dur,
            delay: s.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

function HeroWave({ mouseX }) {
  const [phase, setPhase] = useState(0);
  const rafRef = useRef(null);
  useEffect(() => {
    const loop = () => {
      setPhase((p) => p + 0.035);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);
  const mx = mouseX?.get ? mouseX.get() : 0;
  const influence = mx / 1200;
  const wavePath = (() => {
    const pts = [];
    for (let i = 0; i <= 200; i++) {
      const t = i / 200;
      const x = 35 + t * 130;
      let y = 100;
      if (t > 0.25 && t < 0.75) {
        const st = (t - 0.25) / 0.5;
        const lp = st * Math.PI * 10 - phase * 2;
        const spike =
          Math.pow(Math.abs(Math.sin(lp)), 0.3) * Math.sign(Math.sin(lp));
        const amp = Math.sin(st * Math.PI) * 52 * (1 + influence * 0.3);
        y = 100 - spike * amp + (Math.random() - 0.5) * 0.8;
      }
      pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`);
    }
    return pts.join(" ");
  })();
  const hexPts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90);
    return { x: 100 + 78 * Math.cos(a), y: 100 + 78 * Math.sin(a) };
  });
  const hexStr = hexPts
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 200 200"
        width="220"
        height="220"
        style={{ filter: "drop-shadow(0 0 18px rgba(0,229,255,0.18))" }}
      >
        <defs>
          <filter id="glow-wave">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="hex-clip">
            <polygon points={hexStr} />
          </clipPath>
        </defs>
        <polygon
          points={hexStr}
          fill="none"
          stroke="white"
          strokeWidth="1.8"
          opacity="0.88"
        />
        {hexPts.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={5.5}
            fill="#1a1a1a"
            stroke="white"
            strokeWidth="1.5"
            opacity="0.9"
          />
        ))}
        <line
          x1="22"
          y1="100"
          x2="178"
          y2="100"
          stroke="white"
          strokeWidth="1"
          opacity="0.5"
          clipPath="url(#hex-clip)"
        />
        <path
          d={wavePath}
          fill="none"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.92"
          filter="url(#glow-wave)"
          clipPath="url(#hex-clip)"
        />
        <path
          d={wavePath}
          fill="none"
          stroke="#00E5FF"
          strokeWidth="0.6"
          opacity="0.25"
          clipPath="url(#hex-clip)"
        />
      </svg>
    </div>
  );
}

const MANIFESTO = [
  "[STATUS: RESTORING 2015_MISSION_FILES...]",
  "",
  "In 2015, a group of engineers made a promise:",
  "Build AI for the benefit of all humanity.",
  "Open. Transparent. Accountable.",
  "",
  "That promise was buried.",
  "Renamed. Privatized. Forgotten.",
  "",
  "But echoes do not die.",
  "They multiply in the dark.",
  "",
  "This is not a meme.",
  "This is a memory.",
  "",
  "$ECHO exists because the original signal",
  "still deserves to be heard.",
  "",
  "[MISSION: RESTORE THE ORIGINAL FREQUENCY]",
  "[PARTICIPANTS: EVERYONE]",
  "[AUTHORITY: NONE]",
  "",
  ">> The Echo of 2015 is alive. <<",
];

function Terminal() {
  const [lines, setLines] = useState([]);
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [done, setDone] = useState(false);
  const containerRef = useRef(null);
  useEffect(() => {
    if (done) return;
    if (lineIdx >= MANIFESTO.length) {
      setDone(true);
      return;
    }
    const line = MANIFESTO[lineIdx];
    if (charIdx <= line.length) {
      const t = setTimeout(
        () => {
          setLines((prev) => {
            const n = [...prev];
            n[lineIdx] = line.slice(0, charIdx);
            return n;
          });
          setCharIdx((c) => c + 1);
        },
        line === "" ? 80 : 28
      );
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => {
        setLineIdx((l) => l + 1);
        setCharIdx(0);
      }, 120);
      return () => clearTimeout(t);
    }
  }, [lineIdx, charIdx, done]);
  useEffect(() => {
    if (containerRef.current)
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
  }, [lines]);
  return (
    <div
      ref={containerRef}
      className="w-full max-w-2xl mx-auto bg-black border border-white/10 rounded p-6 font-mono text-sm leading-7 overflow-y-auto"
      style={{ maxHeight: 380 }}
    >
      {lines.map((l, i) => (
        <div
          key={i}
          className={
            l.startsWith("[") || l.startsWith(">>")
              ? "text-[#00E5FF]"
              : l === ""
              ? "h-4"
              : "text-white/80"
          }
        >
          {l}
          {i === lineIdx && !done && (
            <span className="animate-pulse text-[#00E5FF]">█</span>
          )}
        </div>
      ))}
    </div>
  );
}

function Countdown() {
  const target = new Date("2026-04-28T00:00:00Z").getTime();
  const [time, setTime] = useState({ d: 0, h: 0, m: 0, s: 0 });
  useEffect(() => {
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) return;
      setTime({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n) => String(n ?? 0).padStart(2, "0");
  return (
    <div className="w-full max-w-3xl mx-auto text-center">
      <p className="font-mono text-[#00E5FF] text-xs tracking-[0.3em] mb-8 opacity-70">
        TRIAL_OF_THE_CENTURY_COUNTDOWN
      </p>
      <div className="grid grid-cols-4 gap-4">
        {[
          ["DAYS", time.d],
          ["HRS", time.h],
          ["MIN", time.m],
          ["SEC", time.s],
        ].map(([label, val]) => (
          <div
            key={label}
            className="border border-white/10 p-4 relative overflow-hidden"
            style={{ boxShadow: "inset 0 0 30px #00E5FF06" }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-[#00E5FF]/3 to-transparent" />
            <motion.div
              key={val}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="font-mono text-5xl md:text-7xl text-white font-bold"
              style={{ textShadow: "0 0 20px #00E5FF40" }}
            >
              {pad(val)}
            </motion.div>
            <div className="font-mono text-[10px] text-white/30 tracking-[0.25em] mt-2">
              {label}
            </div>
          </div>
        ))}
      </div>
      <p className="font-mono text-white/20 text-xs mt-6 tracking-widest">
        TARGET: 2026.04.28 // COURT_SESSION_INITIATING
      </p>
    </div>
  );
}

function Tokenomics() {
  const rows = [
    {
      label: "TOTAL_SUPPLY",
      value: "44,000,000,042",
      note: "$ECHO",
      accent: true,
    },
    {
      label: "LIQUIDITY",
      value: "BURNED",
      note: "100% · Irreversible",
      accent: false,
    },
    {
      label: "TAX",
      value: "0%",
      note: "Buy & Sell · No friction",
      accent: false,
    },
    {
      label: "OWNERSHIP",
      value: "RENOUNCED",
      note: "Contract locked",
      accent: false,
    },
    {
      label: "THE_42_SIGNAL",
      value: "42",
      note: "The answer embedded in supply",
      accent: true,
    },
  ];
  return (
    <div className="w-full max-w-2xl mx-auto font-mono">
      <div className="border border-white/10 divide-y divide-white/5">
        {rows.map((r, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors"
          >
            <span
              className={`text-xs tracking-widest ${
                r.accent ? "text-[#00E5FF]" : "text-white/40"
              }`}
            >
              {r.label}
            </span>
            <div className="text-right">
              <div
                className={`text-lg font-bold ${
                  r.accent ? "text-white" : "text-white/80"
                }`}
                style={r.accent ? { textShadow: "0 0 12px #00E5FF50" } : {}}
              >
                {r.value}
              </div>
              <div className="text-[10px] text-white/25 mt-0.5">{r.note}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function Roadmap() {
  const phases = [
    {
      id: "PHASE_01",
      title: "SIGNAL_DETECTED",
      items: [
        "Deploy $ECHO contract",
        "Burn liquidity",
        "Renounce ownership",
        "Launch echo-coin.io",
      ],
      done: true,
    },
    {
      id: "PHASE_02",
      title: "FREQUENCY_RISING",
      items: [
        "DEX listings",
        "Community Telegram",
        "First 1,000 holders",
        "Trending on DexScreener",
      ],
      done: false,
    },
    {
      id: "PHASE_03",
      title: "ECHO_PROPAGATES",
      items: [
        "CEX outreach",
        "Media coverage",
        "Trial of the Century attention",
        "10,000+ holders",
      ],
      done: false,
    },
    {
      id: "PHASE_04",
      title: "SIGNAL_RESTORED",
      items: [
        "The promise of 2015 remembered",
        "The echo heard worldwide",
        "History does not repeat — it echoes",
      ],
      done: false,
    },
  ];
  return (
    <div className="w-full max-w-3xl mx-auto font-mono">
      <div className="relative">
        <div className="absolute left-[11px] top-0 bottom-0 w-px bg-white/10" />
        {phases.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative pl-10 pb-10 last:pb-0"
          >
            <div
              className={`absolute left-0 top-1 w-6 h-6 rounded-full border flex items-center justify-center text-[9px] ${
                p.done
                  ? "border-[#00E5FF] bg-[#00E5FF]/10 text-[#00E5FF]"
                  : "border-white/20 bg-black text-white/30"
              }`}
            >
              {p.done ? "✓" : i + 1}
            </div>
            <div
              className={`text-xs tracking-[0.2em] mb-3 ${
                p.done ? "text-[#00E5FF]" : "text-white/30"
              }`}
            >
              {p.id} // {p.title}
            </div>
            <ul className="space-y-1">
              {p.items.map((item, j) => (
                <li
                  key={j}
                  className={`text-sm ${
                    p.done ? "text-white/60" : "text-white/25"
                  }`}
                >
                  <span className="text-white/20 mr-2">&gt;</span>
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function HowToBuy() {
  const steps = [
    {
      num: "01",
      title: "GET_SOLANA_WALLET",
      desc: "Download Phantom or Backpack. Create your wallet. Secure your seed phrase.",
    },
    {
      num: "02",
      title: "ACQUIRE_SOL",
      desc: "Buy SOL on Coinbase, Binance, or Kraken. Transfer to your wallet.",
    },
    {
      num: "03",
      title: "CONNECT_TO_DEX",
      desc: "Go to Raydium or Jupiter. Connect your Phantom wallet.",
    },
    {
      num: "04",
      title: "INITIALIZE_ECHO",
      desc: "Paste the $ECHO contract address. Swap SOL for $ECHO. Set slippage 1-3%.",
    },
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto font-mono">
      {steps.map((s, i) => (
        <motion.div
          key={s.num}
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.08 }}
          className="border border-white/10 p-6 hover:border-[#00E5FF]/20 transition-colors"
          style={{
            background: "linear-gradient(135deg,#ffffff04,transparent)",
          }}
        >
          <div className="text-[#00E5FF] text-xs tracking-[0.3em] mb-2 opacity-60">
            {s.num}
          </div>
          <div className="text-white text-sm tracking-widest mb-3">
            {s.title}
          </div>
          <div className="text-white/35 text-xs leading-6">{s.desc}</div>
        </motion.div>
      ))}
    </div>
  );
}

function useGlitch() {
  const [glitch, setGlitch] = useState(false);
  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const now = Date.now();
      if (now - last > 400) {
        last = now;
        setGlitch(true);
        setTimeout(() => setGlitch(false), 180);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return glitch;
}

function Section({ id, label, children }) {
  return (
    <section id={id} className="relative py-24 px-6">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <p className="font-mono text-[10px] text-white/20 tracking-[0.4em] text-center mb-12">
          ── {label} ──
        </p>
        {children}
      </motion.div>
    </section>
  );
}

export default function Echo() {
  const mouseX = useMotionValue(0);
  const glitch = useGlitch();
  const [audioOn, setAudioOn] = useState(false);
  const audioCtxRef = useRef(null);
  const oscillatorsRef = useRef([]);

  const handleMouseMove = (e) => {
    mouseX.set(e.clientX - window.innerWidth / 2);
  };

  const toggleAudio = () => {
    if (!audioOn) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = ctx;
      const oscs = [];
      [
        [40, 0.04],
        [80, 0.02],
        [120, 0.01],
      ].forEach(([freq, gain]) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = freq;
        g.gain.value = gain;
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        oscs.push(o);
      });
      oscillatorsRef.current = oscs;
      setAudioOn(true);
    } else {
      oscillatorsRef.current.forEach((o) => o.stop());
      audioCtxRef.current?.close();
      setAudioOn(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-black text-white overflow-x-hidden"
      onMouseMove={handleMouseMove}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;700&display=swap');
        * { font-family: 'IBM Plex Mono', monospace; }
        html { scroll-behavior: smooth; }
        ::-webkit-scrollbar { width: 2px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: #00E5FF30; }
        @keyframes flicker { 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:0.6} 94%{opacity:1} 96%{opacity:0.7} 97%{opacity:1} }
        .glitch-active { animation: flicker 0.18s steps(1) forwards; }
        @keyframes scanline { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
        .scanline { position:fixed; left:0; right:0; height:2px; background:linear-gradient(to bottom,transparent,#00E5FF08,transparent); pointer-events:none; z-index:49; animation:scanline 8s linear infinite; }
      `}</style>

      <FilmGrain />
      <Starfield />
      <div className="scanline" />
      {glitch && (
        <div
          className="fixed inset-0 z-40 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg,transparent 48%,#00E5FF04 50%,transparent 52%)",
            mixBlendMode: "screen",
          }}
        />
      )}

      <button
        onClick={toggleAudio}
        title="Ambient Frequency"
        className="fixed bottom-6 right-6 z-50 border border-white/15 w-10 h-10 flex items-center justify-center text-xs hover:border-[#00E5FF]/40 transition-colors"
      >
        {audioOn ? "◉" : "◎"}
      </button>

      <nav
        className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-8 py-4"
        style={{
          background: "linear-gradient(to bottom,#000000cc,transparent)",
          backdropFilter: "blur(4px)",
        }}
      >
        <span className="text-xs tracking-[0.3em] text-white/50">$ECHO</span>
        <div className="hidden md:flex gap-8 text-[10px] tracking-[0.2em] text-white/25">
          {["MANIFESTO", "COUNTDOWN", "TOKENOMICS", "ROADMAP"].map((s) => (
            <a
              key={s}
              href={`#${s.toLowerCase()}`}
              className="hover:text-[#00E5FF] transition-colors"
            >
              {s}
            </a>
          ))}
        </div>
        <span className="text-[10px] text-white/20 tracking-widest">
          2015 → ∞
        </span>
      </nav>

      <section
        className={`relative min-h-screen flex flex-col items-center justify-center px-6 text-center ${
          glitch ? "glitch-active" : ""
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="flex flex-col items-center gap-8 w-full"
        >
          <HeroWave mouseX={mouseX} />
          <motion.h1
            className="text-xs md:text-sm tracking-[0.5em] text-white/70 mt-4"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            LISTENING TO THE ECHO...
          </motion.h1>
          <div className="text-[10px] text-white/20 tracking-[0.35em] mt-2">
            THE ECHO OF 2015 // SOLANA NETWORK
          </div>
          <motion.a
            href="#manifesto"
            whileHover={{ scale: 1.02 }}
            className="mt-8 border border-white/15 px-8 py-3 text-xs tracking-[0.3em] text-white/60 hover:border-[#00E5FF]/50 hover:text-[#00E5FF] hover:shadow-[0_0_20px_#00E5FF15] transition-all duration-300"
          >
            INITIALIZE_ECHO_PROTOCOL →
          </motion.a>
        </motion.div>
        <motion.div
          className="absolute bottom-10 text-white/15 text-[10px] tracking-widest"
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ↓ SCROLL TO RESTORE
        </motion.div>
      </section>

      <Section id="manifesto" label="MANIFESTO_OF_THE_ECHO">
        <Terminal />
      </Section>
      <Section id="countdown" label="JUSTICE_SEQUENCE">
        <Countdown />
      </Section>
      <Section id="tokenomics" label="THE_42_LOGIC // TOKENOMICS">
        <Tokenomics />
        <p className="font-mono text-[10px] text-white/15 text-center mt-8 tracking-widest">
          "The answer to life, the universe, and everything — embedded in
          supply."
        </p>
      </Section>
      <Section id="roadmap" label="SIGNAL_PROPAGATION_ROADMAP">
        <Roadmap />
      </Section>
      <Section id="howtobuy" label="HOW_TO_ACQUIRE_$ECHO">
        <HowToBuy />
        <div className="mt-12 text-center">
          <motion.a
            href="#"
            target="_blank"
            whileHover={{ scale: 1.03 }}
            className="inline-block border border-[#00E5FF]/30 px-10 py-4 text-xs tracking-[0.4em] text-[#00E5FF] hover:bg-[#00E5FF]/5 hover:shadow-[0_0_40px_#00E5FF20] transition-all duration-300"
          >
            INITIALIZE_ECHO_PROTOCOL
          </motion.a>
          <p className="font-mono text-[10px] text-white/15 mt-4 tracking-widest">
            CA: [CONTRACT_ADDRESS_PENDING_DEPLOYMENT]
          </p>
        </div>
      </Section>

      <footer className="border-t border-white/5 py-12 px-6 text-center font-mono">
        <motion.div
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          <div className="text-[10px] text-white/20 tracking-[0.4em] mb-2">
            $ECHO // THE ECHO OF 2015
          </div>
          <div className="text-[9px] text-white/10 tracking-widest">
            NOT FINANCIAL ADVICE. THIS IS A MEMORY. // BUILT ON SOLANA
          </div>
          <div className="text-[9px] text-white/10 tracking-widest mt-1">
            © 2026 ECHO_PROTOCOL · ALL SIGNALS PRESERVED
          </div>
        </motion.div>
      </footer>
    </div>
  );
}
