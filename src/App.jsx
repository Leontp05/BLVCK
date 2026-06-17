import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";

// ── Fonts ─────────────────────────────────────────────────────
const fontLink1 = document.createElement("link");
fontLink1.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap";
fontLink1.rel = "stylesheet";
document.head.appendChild(fontLink1);

const globalStyle = document.createElement("style");
globalStyle.textContent = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  html, body, #root { background: #0A0A0A; font-family: 'Space Grotesk', sans-serif; }
  ::-webkit-scrollbar { width: 3px; }
  ::-webkit-scrollbar-track { background: #0A0A0A; }
  ::-webkit-scrollbar-thumb { background: #C9A84C; border-radius: 2px; }
  ::selection { background: #C9A84C33; color: #C9A84C; }
`;
document.head.appendChild(globalStyle);

const GOLD = "#C9A84C";
const GOLD_LIGHT = "#E8C97A";
const DARK = "#0A0A0A";

// ── Custom Cursor ─────────────────────────────────────────────
function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const [hoverType, setHoverType] = useState("default");

  useEffect(() => {
    let rx = 0, ry = 0, animId;
    const track = (e) => {
      if (dotRef.current) { dotRef.current.style.left = e.clientX + "px"; dotRef.current.style.top = e.clientY + "px"; }
      rx += (e.clientX - rx) * 0.1; ry += (e.clientY - ry) * 0.1;
      if (ringRef.current) { ringRef.current.style.left = rx + "px"; ringRef.current.style.top = ry + "px"; }
      if (labelRef.current) { labelRef.current.style.left = rx + "px"; labelRef.current.style.top = ry + "px"; }
    };
    const onEnterProduct = () => setHoverType("product");
    const onEnterLink = () => setHoverType("link");
    const onLeave = () => setHoverType("default");

    document.querySelectorAll("[data-cursor='product']").forEach(el => { el.addEventListener("mouseenter", onEnterProduct); el.addEventListener("mouseleave", onLeave); });
    document.querySelectorAll("a, button").forEach(el => { el.addEventListener("mouseenter", onEnterLink); el.addEventListener("mouseleave", onLeave); });

    window.addEventListener("mousemove", track);
    document.body.style.cursor = "none";
    return () => { window.removeEventListener("mousemove", track); document.body.style.cursor = "auto"; cancelAnimationFrame(animId); };
  }, []);

  const isProduct = hoverType === "product";
  const isLink = hoverType === "link";

  return (
    <>
      <div ref={dotRef} style={{ position: "fixed", width: "6px", height: "6px", background: GOLD, borderRadius: "50%", pointerEvents: "none", zIndex: 99999, transform: "translate(-50%,-50%)", boxShadow: `0 0 10px ${GOLD}` }} />
      <div ref={ringRef} style={{ position: "fixed", width: isProduct ? "80px" : isLink ? "48px" : "28px", height: isProduct ? "80px" : isLink ? "48px" : "28px", border: `1.5px solid ${GOLD}${isProduct ? "ff" : "88"}`, borderRadius: "50%", pointerEvents: "none", zIndex: 99998, transform: "translate(-50%,-50%)", transition: "width 0.3s ease, height 0.3s ease, border-color 0.3s ease", background: isProduct ? `${GOLD}11` : "transparent" }} />
      {isProduct && (
        <div ref={labelRef} style={{ position: "fixed", pointerEvents: "none", zIndex: 99997, transform: "translate(-50%,-50%)", color: GOLD, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: "9px", textTransform: "uppercase", letterSpacing: "0.2em", textAlign: "center", lineHeight: 1 }}>VIEW</div>
      )}
    </>
  );
}

// ── Loading Screen ────────────────────────────────────────────
function LoadingScreen({ onDone }) {
  const letters = "BLVCK".split("");
  const [revealed, setRevealed] = useState([]);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    letters.forEach((_, i) => {
      setTimeout(() => {
        setRevealed(prev => [...prev, i]);
      }, 200 + i * 180);
    });
    setTimeout(() => setFading(true), 200 + letters.length * 180 + 400);
    setTimeout(() => onDone(), 200 + letters.length * 180 + 1000);
  }, []);

  return (
    <motion.div
      style={{ position: "fixed", inset: 0, background: DARK, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "24px" }}
      animate={{ opacity: fading ? 0 : 1 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
    >
      <div style={{ display: "flex", gap: "clamp(4px,1vw,12px)", overflow: "hidden" }}>
        {letters.map((l, i) => (
          <motion.span
            key={i}
            initial={{ y: 80, opacity: 0 }}
            animate={revealed.includes(i) ? { y: 0, opacity: 1 } : {}}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(56px,14vw,140px)", color: "white", lineHeight: 1, display: "block" }}
          >
            {l}
          </motion.span>
        ))}
      </div>
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: revealed.length === letters.length ? 1 : 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: "clamp(120px,20vw,200px)", height: "1px", background: `linear-gradient(90deg,transparent,${GOLD},transparent)`, transformOrigin: "left" }}
      />
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: revealed.length === letters.length ? 0.4 : 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.3em", color: "white" }}
      >
        Born in darkness
      </motion.p>
    </motion.div>
  );
}

// ── Full Screen Nav ───────────────────────────────────────────
function Navbar() {
  const [open, setOpen] = useState(false);
  const navItems = ["Collection","Lookbook","About","Testimonials","Contact"];

  return (
    <>
      {/* Fixed bar */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "clamp(16px,2.5vw,28px) clamp(20px,5vw,60px)" }}>
        <motion.span
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(18px,2.5vw,26px)", color: "white", letterSpacing: "0.08em", cursor: "none" }}
        >
          BLVCK
        </motion.span>
        <motion.button
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          onClick={() => setOpen(true)}
          style={{ background: "transparent", border: "none", cursor: "none", display: "flex", flexDirection: "column", gap: "5px", padding: "8px" }}
        >
          {[0,1,2].map(i => (
            <motion.div key={i} style={{ width: i === 1 ? "24px" : "32px", height: "1.5px", background: "white", transformOrigin: "left" }}
              whileHover={{ width: "32px", background: GOLD }}
              transition={{ duration: 0.2 }} />
          ))}
        </motion.button>
      </div>

      {/* Full screen overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "fixed", inset: 0, background: DARK, zIndex: 9000, display: "flex", flexDirection: "column", padding: "clamp(20px,5vw,60px)" }}
          >
            {/* Close */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "clamp(40px,8vh,80px)" }}>
              <span style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(18px,2.5vw,26px)", color: "white", letterSpacing: "0.08em" }}>BLVCK</span>
              <button onClick={() => setOpen(false)} style={{ background: "transparent", border: `1px solid rgba(255,255,255,0.2)`, borderRadius: "50%", width: "48px", height: "48px", color: "white", cursor: "none", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>✕</button>
            </div>

            {/* Nav items */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: "clamp(8px,2vh,20px)" }}>
              {navItems.map((item, i) => (
                <motion.a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  initial={{ opacity: 0, x: -40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setOpen(false)}
                  style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(36px,7vw,90px)", color: "white", textDecoration: "none", letterSpacing: "-0.02em", lineHeight: 1.1, cursor: "none", display: "inline-block" }}
                  onMouseEnter={e => { e.currentTarget.style.color = GOLD; e.currentTarget.style.fontStyle = "italic"; }}
                  onMouseLeave={e => { e.currentTarget.style.color = "white"; e.currentTarget.style.fontStyle = "normal"; }}
                >
                  {item}
                </motion.a>
              ))}
            </div>

            {/* Bottom row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "12px" }}>
              <p style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'Space Grotesk',sans-serif", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.2em" }}>© 2026 BLVCK</p>
              <div style={{ display: "flex", gap: "24px" }}>
                {["IG","TW","TK"].map(s => (
                  <a key={s} href="#" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Space Grotesk',sans-serif", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.2em", textDecoration: "none", cursor: "none" }}
                    onMouseEnter={e => e.currentTarget.style.color = GOLD}
                    onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.4)"}>{s}</a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ── Ticker ────────────────────────────────────────────────────
function Ticker() {
  const items = ["NEW DROP · FREE WORLDWIDE SHIPPING · LIMITED STOCK · RAGE · SILENCE · HUNGER · GHOST · BE FIRST. BE BLVCK. · "];
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div style={{ background: GOLD, overflow: "hidden", padding: "10px 0", position: "relative", zIndex: 50 }}>
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        style={{ display: "flex", whiteSpace: "nowrap" }}
      >
        {repeated.map((t, i) => (
          <span key={i} style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "clamp(0.6rem,1vw,0.75rem)", textTransform: "uppercase", letterSpacing: "0.2em", color: DARK, paddingRight: "48px" }}>{t}</span>
        ))}
      </motion.div>
    </div>
  );
}

// ── Hero Carousel ─────────────────────────────────────────────
const PRODUCTS = [
  { name: "RAGE", price: "$79", tag: "SS26", img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=900&fit=crop&crop=center" },
  { name: "SILENCE", price: "$64", tag: "SS26", img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&h=900&fit=crop&crop=center" },
  { name: "HUNGER", price: "$94", tag: "SS26", img: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600&h=900&fit=crop&crop=center" },
  { name: "GHOST", price: "$84", tag: "SS26", img: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&h=900&fit=crop&crop=center" },
];

function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
  const [taglineVisible, setTaglineVisible] = useState(false);

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", fn);
    setTimeout(() => setTaglineVisible(true), 600);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const navigate = (dir) => {
    if (animating) return;
    setAnimating(true);
    setActive(prev => dir === "next" ? (prev + 1) % 4 : (prev + 3) % 4);
    setTimeout(() => setAnimating(false), 650);
  };

  const center = active;
  const left = (active + 3) % 4;
  const right = (active + 1) % 4;
  const back = (active + 2) % 4;

  const getRoleStyle = (role) => {
    const base = { position: "absolute", aspectRatio: "0.6/1", transition: "transform 650ms cubic-bezier(0.4,0,0.2,1), filter 650ms cubic-bezier(0.4,0,0.2,1), opacity 650ms cubic-bezier(0.4,0,0.2,1), left 650ms cubic-bezier(0.4,0,0.2,1), bottom 650ms cubic-bezier(0.4,0,0.2,1)", willChange: "transform, filter, opacity" };
    if (role === "center") return { ...base, transform: `translateX(-50%) scale(1)`, filter: "none", opacity: 1, zIndex: 20, left: "50%", height: isMobile ? "65%" : "80%", bottom: isMobile ? "18%" : "8%" };
    if (role === "left") return { ...base, transform: "translateX(-50%) scale(1)", filter: "blur(2px)", opacity: 0.7, zIndex: 10, left: isMobile ? "18%" : "26%", height: isMobile ? "18%" : "30%", bottom: isMobile ? "30%" : "10%" };
    if (role === "right") return { ...base, transform: "translateX(-50%) scale(1)", filter: "blur(2px)", opacity: 0.7, zIndex: 10, left: isMobile ? "82%" : "74%", height: isMobile ? "18%" : "30%", bottom: isMobile ? "30%" : "10%" };
    return { ...base, transform: "translateX(-50%) scale(1)", filter: "blur(4px)", opacity: 0.4, zIndex: 5, left: "50%", height: isMobile ? "14%" : "20%", bottom: isMobile ? "30%" : "10%" };
  };

  const getRole = (i) => i === center ? "center" : i === left ? "left" : i === right ? "right" : "back";

  // Split reveal tagline words
  const taglineWords = ["Born", "in", "darkness.", "Worn", "by", "the", "few."];

  return (
    <section style={{ position: "relative", width: "100%", height: "100vh", overflow: "hidden", background: DARK }}>
      {/* Ghost text */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2, top: "12%", pointerEvents: "none", userSelect: "none" }}>
        <span style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(80px,22vw,320px)", color: "white", opacity: 0.04, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: "-0.02em" }}>BLVCK</span>
      </div>

      {/* Grain overlay */}
      <div style={{ position: "absolute", inset: 0, zIndex: 50, pointerEvents: "none", opacity: 0.35,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.08'/%3E%3C/svg%3E")`,
        backgroundSize: "200px 200px" }} />

      {/* Carousel images */}
      <div style={{ position: "absolute", inset: 0, zIndex: 3 }}>
        {PRODUCTS.map((p, i) => (
          <div key={i} style={getRoleStyle(getRole(i))} data-cursor="product">
            <img src={p.img} alt={p.name} draggable={false}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", display: "block", borderRadius: "2px" }} />
            {getRole(i) === "center" && (
              <div style={{ position: "absolute", bottom: "-28%", left: "50%", transform: "translateX(-50%)", textAlign: "center", whiteSpace: "nowrap" }}>
                <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "clamp(0.55rem,0.9vw,0.75rem)", color: "rgba(255,255,255,0.5)", letterSpacing: "0.3em", textTransform: "uppercase", marginBottom: "4px" }}>{p.tag}</p>
                <p style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: "clamp(1rem,1.8vw,1.6rem)", color: "white", letterSpacing: "0.08em" }}>{p.name}</p>
                <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 400, fontSize: "clamp(0.7rem,1vw,0.85rem)", color: GOLD, letterSpacing: "0.12em", marginTop: "2px" }}>{p.price}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bottom left — tagline + nav */}
      <div style={{ position: "absolute", bottom: "clamp(24px,5vh,48px)", left: "clamp(20px,5vw,60px)", zIndex: 60, maxWidth: "360px" }}>
        {/* Split reveal tagline */}
        <div style={{ overflow: "hidden", marginBottom: "clamp(16px,3vh,28px)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0 10px" }}>
            {taglineWords.map((word, i) => (
              <motion.span
                key={i}
                initial={{ y: "100%", opacity: 0 }}
                animate={taglineVisible ? { y: 0, opacity: 1 } : {}}
                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                style={{ fontFamily: "'Playfair Display',serif", fontStyle: "italic", fontWeight: 400, fontSize: "clamp(0.9rem,1.6vw,1.3rem)", color: "rgba(255,255,255,0.85)", display: "inline-block" }}
              >
                {word}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Nav arrows */}
        <div style={{ display: "flex", gap: "12px" }}>
          {["←", "→"].map((arrow, i) => (
            <button key={i} onClick={() => navigate(i === 0 ? "prev" : "next")}
              style={{ width: "clamp(44px,4vw,56px)", height: "clamp(44px,4vw,56px)", background: "transparent", border: "1.5px solid rgba(255,255,255,0.3)", borderRadius: "50%", color: "white", fontSize: "clamp(14px,1.5vw,18px)", cursor: "none", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = GOLD; e.currentTarget.style.color = GOLD; e.currentTarget.style.transform = "scale(1.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)"; e.currentTarget.style.color = "white"; e.currentTarget.style.transform = "scale(1)"; }}>
              {arrow}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom right — discover */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
        style={{ position: "absolute", bottom: "clamp(24px,5vh,48px)", right: "clamp(20px,5vw,60px)", zIndex: 60, display: "flex", alignItems: "center", gap: "10px", cursor: "none" }}
        onMouseEnter={e => e.currentTarget.style.opacity = "0.7"}
        onMouseLeave={e => e.currentTarget.style.opacity = "1"}
      >
        <span style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(18px,3vw,40px)", color: "white", letterSpacing: "-0.01em", textTransform: "uppercase" }}>Discover</span>
        <span style={{ color: GOLD, fontSize: "clamp(16px,2.5vw,32px)" }}>→</span>
      </motion.div>

      {/* Dot indicators */}
      <div style={{ position: "absolute", bottom: "clamp(24px,5vh,48px)", left: "50%", transform: "translateX(-50%)", zIndex: 60, display: "flex", gap: "8px" }}>
        {PRODUCTS.map((_, i) => (
          <div key={i} onClick={() => { if (!animating) { setAnimating(true); setActive(i); setTimeout(() => setAnimating(false), 650); } }}
            style={{ width: i === active ? "24px" : "6px", height: "6px", borderRadius: "3px", background: i === active ? GOLD : "rgba(255,255,255,0.3)", transition: "all 0.4s ease", cursor: "none" }} />
        ))}
      </div>
    </section>
  );
}


// ── CURSOR TRAIL ──────────────────────────────────────────────
function CursorTrail() {
  const trailRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];
  const positions = useRef(Array(5).fill({ x: 0, y: 0 }));

  useEffect(() => {
    let mouseX = 0, mouseY = 0;
    const track = (e) => { mouseX = e.clientX; mouseY = e.clientY; };
    window.addEventListener("mousemove", track);

    let rafId;
    const animate = () => {
      positions.current = positions.current.map((pos, i) => {
        const target = i === 0 ? { x: mouseX, y: mouseY } : positions.current[i - 1];
        return { x: pos.x + (target.x - pos.x) * (0.25 - i * 0.03), y: pos.y + (target.y - pos.y) * (0.25 - i * 0.03) };
      });
      trailRefs.forEach((ref, i) => {
        if (ref.current) {
          ref.current.style.left = positions.current[i].x + "px";
          ref.current.style.top = positions.current[i].y + "px";
          ref.current.style.opacity = String((5 - i) * 0.07);
        }
      });
      rafId = requestAnimationFrame(animate);
    };
    animate();
    return () => { window.removeEventListener("mousemove", track); cancelAnimationFrame(rafId); };
  }, []);

  return (
    <>
      {trailRefs.map((ref, i) => (
        <div key={i} ref={ref} style={{ position: "fixed", width: `${8 + i * 4}px`, height: `${8 + i * 4}px`, borderRadius: "50%", background: GOLD, pointerEvents: "none", zIndex: 99990 - i, transform: "translate(-50%,-50%)", filter: `blur(${i * 1.5}px)` }} />
      ))}
    </>
  );
}

// ── SCROLL TO TOP ─────────────────────────────────────────────
function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const fn = () => setVisible(window.scrollY > 600);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          style={{ position: "fixed", bottom: "clamp(20px,4vw,40px)", right: "clamp(20px,4vw,40px)", zIndex: 500, width: "52px", height: "52px", borderRadius: "50%", background: GOLD, border: "none", color: DARK, fontSize: "18px", cursor: "none", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 4px 24px ${GOLD}44` }}
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
        >↑</motion.button>
      )}
    </AnimatePresence>
  );
}

// ── COUNTDOWN TIMER ───────────────────────────────────────────
function Countdown() {
  const [time, setTime] = useState({ d: 2, h: 14, m: 32, s: 47 });
  useEffect(() => {
    const id = setInterval(() => {
      setTime(t => {
        let { d, h, m, s } = t;
        s--; if (s < 0) { s = 59; m--; } if (m < 0) { m = 59; h--; } if (h < 0) { h = 23; d--; }
        return { d: Math.max(0, d), h: Math.max(0, h), m: Math.max(0, m), s: Math.max(0, s) };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);
  const pad = n => String(n).padStart(2, "0");
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.6 }}
      style={{ position: "absolute", top: "clamp(70px,10vh,100px)", right: "clamp(20px,5vw,60px)", zIndex: 60, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
      <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.58rem", textTransform: "uppercase", letterSpacing: "0.25em", color: "rgba(255,255,255,0.4)" }}>Next Drop</p>
      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
        {[[time.d, "D"], [time.h, "H"], [time.m, "M"], [time.s, "S"]].map(([val, label], i) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ background: "rgba(255,255,255,0.06)", border: `1px solid ${GOLD}33`, padding: "4px 8px", textAlign: "center" }}>
              <p style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: "clamp(0.85rem,1.5vw,1.1rem)", color: GOLD, lineHeight: 1 }}>{pad(val)}</p>
              <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.5rem", color: "rgba(255,255,255,0.3)", letterSpacing: "0.15em", marginTop: "2px" }}>{label}</p>
            </div>
            {i < 3 && <span style={{ color: GOLD, fontSize: "0.8rem", opacity: 0.5 }}>:</span>}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ── SIZE GUIDE MODAL ──────────────────────────────────────────
function SizeModal({ onClose }) {
  const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const [selected, setSelected] = useState(null);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 8000, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}
      onClick={onClose}>
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
        style={{ background: "#111", border: `1px solid ${GOLD}33`, padding: "clamp(24px,4vw,48px)", maxWidth: "480px", width: "100%", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: "16px", right: "16px", background: "transparent", border: "none", color: "rgba(255,255,255,0.4)", fontSize: "20px", cursor: "none" }}>✕</button>
        <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.3em", color: GOLD, marginBottom: "8px" }}>Size Guide</p>
        <h3 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(1.4rem,3vw,2rem)", color: "white", marginBottom: "28px", letterSpacing: "-0.01em" }}>Find Your Fit</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px", marginBottom: "28px" }}>
          {sizes.map(s => (
            <button key={s} onClick={() => setSelected(s)}
              style={{ padding: "14px", background: selected === s ? GOLD : "transparent", border: `1px solid ${selected === s ? GOLD : "rgba(255,255,255,0.15)"}`, color: selected === s ? DARK : "white", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: "0.85rem", letterSpacing: "0.1em", cursor: "none", transition: "all 0.25s" }}>
              {s}
            </button>
          ))}
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "20px", marginBottom: "24px" }}>
          {[["XS", "< 82cm"], ["S", "82–88cm"], ["M", "88–94cm"], ["L", "94–100cm"], ["XL", "100–108cm"], ["XXL", "> 108cm"]].map(([sz, chest]) => (
            <div key={sz} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: selected === sz ? 600 : 300, fontSize: "0.8rem", color: selected === sz ? GOLD : "rgba(255,255,255,0.5)" }}>{sz}</span>
              <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.8rem", color: "rgba(255,255,255,0.4)" }}>Chest {chest}</span>
            </div>
          ))}
        </div>
        <button style={{ width: "100%", padding: "14px", background: GOLD, border: "none", color: DARK, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.2em", cursor: "none" }}>
          Add to Cart — {selected || "Select Size"}
        </button>
      </motion.div>
    </motion.div>
  );
}

// ── COLOR SELECTOR ────────────────────────────────────────────
function ColorSelector({ accent }) {
  const [selected, setSelected] = useState(0);
  const colors = [{ label: "Onyx", hex: "#1a1a1a" }, { label: "Ash", hex: "#888888" }, { label: "Ivory", hex: "#F0EDE6" }];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-start" }}>
      <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.2em", color: "rgba(255,255,255,0.4)" }}>
        Colorway — <span style={{ color: accent }}>{colors[selected].label}</span>
      </p>
      <div style={{ display: "flex", gap: "8px" }}>
        {colors.map((c, i) => (
          <button key={i} onClick={() => setSelected(i)}
            style={{ width: "22px", height: "22px", borderRadius: "50%", background: c.hex, border: `2px solid ${i === selected ? accent : "transparent"}`, outline: `1px solid rgba(255,255,255,0.2)`, cursor: "none", transition: "border-color 0.2s", transform: i === selected ? "scale(1.15)" : "scale(1)" }} />
        ))}
      </div>
    </div>
  );
}

// ── AS SEEN IN STRIP ──────────────────────────────────────────
function AsSeenIn() {
  const mags = ["VOGUE", "GQ", "i-D", "HYPEBEAST", "DAZED", "HIGHSNOBIETY", "032c", "WONDERLAND"];
  const repeated = [...mags, ...mags, ...mags];
  return (
    <div style={{ background: "#080808", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)", padding: "clamp(20px,3vw,32px) 0", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0", marginBottom: "12px" }}>
        <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.3em", color: "rgba(255,255,255,0.2)", whiteSpace: "nowrap", padding: "0 clamp(16px,3vw,40px)" }}>As seen in</p>
        <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.06)" }} />
      </div>
      <motion.div animate={{ x: ["0%", "-50%"] }} transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
        style={{ display: "flex", gap: "clamp(32px,6vw,80px)", whiteSpace: "nowrap" }}>
        {repeated.map((mag, i) => (
          <span key={i} style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontStyle: "italic", fontSize: "clamp(0.9rem,1.8vw,1.4rem)", color: "rgba(255,255,255,0.12)", letterSpacing: "0.05em", userSelect: "none" }}>{mag}</span>
        ))}
      </motion.div>
    </div>
  );
}

// ── HORIZONTAL SCROLL EDITORIAL ───────────────────────────────
function HorizontalEditorial() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-55%"]);

  const editorialItems = [
    { label: "The Collection", sub: "SS26 Editorial", img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&h=700&fit=crop&crop=top" },
    { label: "Dark Matter", sub: "RAGE Campaign", img: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=500&h=700&fit=crop&crop=top" },
    { label: "The Void", sub: "SILENCE Campaign", img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500&h=700&fit=crop&crop=top" },
    { label: "Fragments", sub: "GHOST Campaign", img: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=500&h=700&fit=crop&crop=top" },
    { label: "Hunger", sub: "HUNGER Campaign", img: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=500&h=700&fit=crop&crop=top" },
    { label: "Aftermath", sub: "Behind the Lens", img: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=500&h=700&fit=crop&crop=top" },
  ];

  return (
    <div ref={containerRef} style={{ height: "250vh", position: "relative" }}>
      <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", display: "flex", alignItems: "center" }}>
        <div style={{ padding: "0 clamp(20px,6vw,80px)", marginBottom: "32px", position: "absolute", top: "clamp(60px,10vh,100px)", left: 0 }}>
          <GlassReveal>
            <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.3em", color: GOLD, marginBottom: "8px" }}>— Drag or scroll</p>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(2rem,5vw,4.5rem)", color: "white", letterSpacing: "-0.02em", lineHeight: 1 }}>Editorial</h2>
          </GlassReveal>
        </div>
        <motion.div style={{ x, display: "flex", gap: "clamp(16px,2.5vw,28px)", paddingLeft: "clamp(20px,6vw,80px)", paddingRight: "clamp(20px,6vw,80px)", paddingTop: "80px" }}>
          {editorialItems.map((item, i) => (
            <div key={i} data-cursor="product" style={{ flexShrink: 0, width: "clamp(220px,28vw,380px)" }}>
              <div style={{ aspectRatio: "0.72/1", overflow: "hidden", borderRadius: "2px", marginBottom: "14px", position: "relative" }}>
                <img src={item.img} alt={item.label} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block", transition: "transform 0.6s ease" }}
                  onMouseEnter={e => e.currentTarget.style.transform = "scale(1.04)"}
                  onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 50%)" }} />
                <span style={{ position: "absolute", top: "14px", left: "14px", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: "0.55rem", textTransform: "uppercase", letterSpacing: "0.2em", color: GOLD, background: `${DARK}cc`, padding: "4px 8px" }}>{String(i + 1).padStart(2, "0")}</span>
              </div>
              <p style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: "clamp(0.9rem,1.8vw,1.3rem)", color: "white", letterSpacing: "0.02em", marginBottom: "4px" }}>{item.label}</p>
              <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.7rem", color: "rgba(255,255,255,0.35)", letterSpacing: "0.12em", textTransform: "uppercase" }}>{item.sub}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

// ── INSTAGRAM GRID ────────────────────────────────────────────
function InstagramGrid() {
  const igPosts = [
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=400&fit=crop",
    "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=400&fit=crop",
    "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400&h=400&fit=crop",
    "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=400&fit=crop",
    "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=400&fit=crop",
    "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=400&h=400&fit=crop",
  ];
  return (
    <div style={{ background: DARK, padding: "clamp(60px,8vw,100px) clamp(20px,6vw,80px)" }}>
      <GlassReveal>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "clamp(24px,4vw,40px)", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.3em", color: GOLD, marginBottom: "8px" }}>— Follow us</p>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(1.8rem,4vw,3.5rem)", color: "white", letterSpacing: "-0.02em" }}>@blvck.official</h2>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: "clamp(1.2rem,2.5vw,2rem)", color: GOLD }}>142.8K</p>
            <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.2em", color: "rgba(255,255,255,0.35)" }}>Followers</p>
          </div>
        </div>
      </GlassReveal>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: "clamp(4px,0.8vw,10px)" }}>
        {igPosts.map((img, i) => (
          <GlassReveal key={i} delay={i * 0.06}>
            <div data-cursor="product" style={{ aspectRatio: "1/1", overflow: "hidden", position: "relative", cursor: "none" }}
              onMouseEnter={e => { e.currentTarget.querySelector("img").style.transform = "scale(1.06)"; e.currentTarget.querySelector(".ig-overlay").style.opacity = "1"; }}
              onMouseLeave={e => { e.currentTarget.querySelector("img").style.transform = "scale(1)"; e.currentTarget.querySelector(".ig-overlay").style.opacity = "0"; }}>
              <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 0.5s ease" }} />
              <div className="ig-overlay" style={{ position: "absolute", inset: 0, background: `${GOLD}33`, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0, transition: "opacity 0.3s ease" }}>
                <span style={{ color: "white", fontSize: "1.2rem" }}>♡</span>
              </div>
            </div>
          </GlassReveal>
        ))}
      </div>
    </div>
  );
}

// ── LIVE CHAT BUBBLE ──────────────────────────────────────────
function ChatBubble() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "fixed", bottom: "clamp(20px,4vw,40px)", left: "clamp(20px,4vw,40px)", zIndex: 500 }}>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.95 }}
            style={{ background: "#111", border: `1px solid ${GOLD}33`, borderRadius: "2px", padding: "20px", marginBottom: "12px", width: "240px", boxShadow: `0 16px 48px rgba(0,0,0,0.6)` }}>
            <p style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: "0.95rem", color: "white", marginBottom: "6px" }}>Need help?</p>
            <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.75rem", color: "rgba(255,255,255,0.5)", lineHeight: 1.5, marginBottom: "14px" }}>Our team typically replies within 2 hours.</p>
            <a href="mailto:hello@blvck.com" style={{ display: "block", padding: "10px", background: GOLD, textAlign: "center", textDecoration: "none", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.2em", color: DARK, cursor: "none" }}>Email Us</a>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button onClick={() => setOpen(!open)} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
        style={{ width: "52px", height: "52px", borderRadius: "50%", background: GOLD, border: "none", color: DARK, fontSize: "20px", cursor: "none", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 4px 24px ${GOLD}55` }}>
        {open ? "✕" : "💬"}
      </motion.button>
    </div>
  );
}


// ── PRODUCT CARD (with flip, color selector, size modal) ──────
function ProductCard({ item, index }) {
  const [flipped, setFlipped] = useState(false);
  const [showModal, setShowModal] = useState(false);
  return (
    <>
      <GlassReveal delay={index * 0.1}>
        <div data-cursor="product" style={{ cursor: "none" }}
          onMouseEnter={() => setFlipped(true)} onMouseLeave={() => setFlipped(false)}>
          <div style={{ perspective: "1200px", width: "100%", aspectRatio: "0.75/1" }}>
            <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              style={{ width: "100%", height: "100%", transformStyle: "preserve-3d", position: "relative" }}>
              <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", overflow: "hidden", borderRadius: "2px" }}>
                <img src={item.img} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 50%)" }} />
                <div style={{ position: "absolute", bottom: "20px", left: "20px", right: "20px" }}>
                  <span style={{ display: "inline-block", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.25em", color: item.accent, border: "1px solid " + item.accent + "66", padding: "3px 10px", marginBottom: "8px" }}>{item.tag}</span>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                    <p style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: "clamp(1.1rem,2vw,1.6rem)", color: "white", letterSpacing: "0.06em" }}>{item.name}</p>
                    <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 400, fontSize: "0.85rem", color: item.accent }}>{item.price}</p>
                  </div>
                </div>
              </div>
              <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)", background: item.front, border: "1px solid " + item.accent + "22", borderRadius: "2px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "16px", padding: "24px" }}>
                <p style={{ fontFamily: "'Playfair Display',serif", fontStyle: "italic", fontWeight: 400, fontSize: "clamp(0.9rem,1.5vw,1.2rem)", color: "white", textAlign: "center", lineHeight: 1.5, opacity: 0.9 }}>"{item.desc}"</p>
                <div style={{ width: "40px", height: "1px", background: item.accent, opacity: 0.5 }} />
                <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "1.2rem", color: item.accent, letterSpacing: "0.1em" }}>{item.price}</p>
                <ColorSelector accent={item.accent} />
                <Magnetic strength={5}>
                  <button onClick={(e) => { e.stopPropagation(); setShowModal(true); }}
                    style={{ position: "relative", overflow: "hidden", border: "1px solid " + item.accent, padding: "12px 28px", cursor: "none", background: "transparent" }}
                    onMouseEnter={e => { e.currentTarget.querySelector(".fill").style.transform = "scaleX(1)"; e.currentTarget.querySelector(".lbl").style.color = DARK; }}
                    onMouseLeave={e => { e.currentTarget.querySelector(".fill").style.transform = "scaleX(0)"; e.currentTarget.querySelector(".lbl").style.color = item.accent; }}>
                    <div className="fill" style={{ position: "absolute", inset: 0, background: item.accent, transformOrigin: "left", transform: "scaleX(0)", transition: "transform 0.35s ease", zIndex: 0 }} />
                    <span className="lbl" style={{ position: "relative", zIndex: 1, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.22em", color: item.accent, transition: "color 0.35s ease" }}>Shop Now</span>
                  </button>
                </Magnetic>
              </div>
            </motion.div>
          </div>
        </div>
      </GlassReveal>
      <AnimatePresence>{showModal && <SizeModal onClose={() => setShowModal(false)} />}</AnimatePresence>
    </>
  );
}

// ── Magnetic wrapper ──────────────────────────────────────────
function Magnetic({ children, strength = 4 }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const fn = (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < r.width / 2 + 60) { setActive(true); setPos({ x: dx / strength, y: dy / strength }); }
      else { setActive(false); setPos({ x: 0, y: 0 }); }
    };
    window.addEventListener("mousemove", fn);
    return () => window.removeEventListener("mousemove", fn);
  }, [strength]);
  return (
    <div ref={ref} style={{ transform: `translate3d(${pos.x}px,${pos.y}px,0)`, transition: active ? "transform 0.3s ease-out" : "transform 0.6s ease-in-out", willChange: "transform", display: "inline-block" }}>
      {children}
    </div>
  );
}

// ── Gold button ───────────────────────────────────────────────
function GoldButton({ children, href = "#", style = {} }) {
  const [hovered, setHovered] = useState(false);
  return (
    <a href={href} style={{ display: "inline-block", textDecoration: "none", position: "relative", overflow: "hidden", border: `1px solid ${GOLD}`, padding: "14px 40px", cursor: "none", ...style }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <motion.div animate={{ scaleX: hovered ? 1 : 0 }} initial={{ scaleX: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "absolute", inset: 0, background: GOLD, transformOrigin: "left", zIndex: 0 }} />
      <span style={{ position: "relative", zIndex: 1, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.22em", color: hovered ? DARK : GOLD, transition: "color 0.4s ease" }}>{children}</span>
    </a>
  );
}

// ── Section heading ───────────────────────────────────────────
function SectionHeading({ number, title, light = false }) {
  return (
    <GlassReveal>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "clamp(12px,2vw,24px)", marginBottom: "clamp(40px,6vw,80px)" }}>
        <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.7rem", color: light ? "rgba(12,12,12,0.3)" : "rgba(255,255,255,0.25)", letterSpacing: "0.2em", paddingBottom: "8px" }}>{number}</span>
        <h2 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(2.5rem,7vw,7rem)", color: light ? "#0A0A0A" : "white", lineHeight: 1, letterSpacing: "-0.02em" }}>{title}</h2>
        <div style={{ flex: 1, height: "1px", background: light ? "rgba(12,12,12,0.15)" : "rgba(255,255,255,0.1)", marginBottom: "14px" }} />
      </div>
    </GlassReveal>
  );
}

// ── GlassReveal (blur unfrost) ────────────────────────────────
function GlassReveal({ children, delay = 0 }) {
  return (
    <motion.div initial={{ filter: "blur(10px)", opacity: 0, y: 20 }} whileInView={{ filter: "blur(0px)", opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px", amount: 0 }} transition={{ duration: 0.9, delay, ease: [0.25, 0.1, 0.25, 1] }}>
      {children}
    </motion.div>
  );
}

// ── COLLECTION SECTION ────────────────────────────────────────────
const COLLECTION_ITEMS = [
  { 
    name: "OBSIDIAN HOODIE", 
    price: "$120", 
    tag: "ESSENTIAL", 
    front: "#111111", 
    accent: "#C9A84C", 
    desc: "Heavyweight cotton blend. Made for the shadows.",
    img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&h=700&fit=crop" 
  },
  { 
    name: "VOID TEE", 
    price: "$45", 
    tag: "SS26", 
    front: "#111111", 
    accent: "#C9A84C", 
    desc: "Minimalist design, maximum impact.",
    img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500&h=700&fit=crop" 
  },
  { 
    name: "ECLIPSE CARGO", 
    price: "$95", 
    tag: "LIMITED", 
    front: "#111111", 
    accent: "#C9A84C", 
    desc: "Utility meets luxury. Multiple pockets, zero compromises.",
    img: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=500&h=700&fit=crop" 
  }
];
function CollectionSection() {
  return (
    <section id="collection" style={{ background: DARK, padding: "clamp(60px,10vw,140px) clamp(20px,6vw,80px)" }}>
      <SectionHeading number="01" title="The Collection" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "clamp(12px,2vw,24px)" }}>
        {COLLECTION_ITEMS.map((item, i) => <ProductCard key={item.name} item={item} index={i} />)}
      </div>
      <GlassReveal delay={0.3}>
        <div style={{ textAlign: "center", marginTop: "clamp(40px,6vw,72px)" }}>
          <Magnetic>
            <GoldButton>View Full Collection</GoldButton>
          </Magnetic>
        </div>
      </GlassReveal>
    </section>
  );
}

// ── LOOKBOOK (Polaroid scatter) ───────────────────────────────
const LOOKBOOK_IMGS = [
  { img: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=500&h=650&fit=crop", rotate: -3.5, label: "RAGE — SS26" },
  { img: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=500&h=650&fit=crop", rotate: 2.1, label: "SILENCE — SS26" },
  { img: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&h=650&fit=crop", rotate: -1.8, label: "HUNGER — SS26" },
  { img: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=500&h=650&fit=crop", rotate: 3.2, label: "GHOST — SS26" },
  { img: "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=500&h=650&fit=crop", rotate: -2.4, label: "BLVCK — SS26" },
  { img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500&h=650&fit=crop", rotate: 1.6, label: "LOOKBOOK — SS26" },
];

function PolaroidCard({ item, index }) {
  const [hovered, setHovered] = useState(false);
  return (
    <GlassReveal delay={index * 0.08}>
      <motion.div
        animate={{ rotate: hovered ? 0 : item.rotate, scale: hovered ? 1.04 : 1, zIndex: hovered ? 10 : 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        style={{ background: "#F5F0E8", padding: "clamp(8px,1.5vw,14px)", paddingBottom: "clamp(28px,4vw,48px)", boxShadow: hovered ? "0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(201,168,76,0.3)" : "0 8px 32px rgba(0,0,0,0.4)", cursor: "none", position: "relative" }}
        onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        data-cursor="product"
      >
        <div style={{ overflow: "hidden", aspectRatio: "0.77/1" }}>
          <img src={item.img} alt={item.label} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transform: hovered ? "scale(1.06)" : "scale(1)", transition: "transform 0.6s ease" }} />
        </div>
        <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 400, fontSize: "clamp(0.55rem,0.9vw,0.72rem)", color: "#333", textAlign: "center", marginTop: "clamp(8px,1.5vw,16px)", letterSpacing: "0.12em", textTransform: "uppercase" }}>{item.label}</p>
      </motion.div>
    </GlassReveal>
  );
}

function LookbookSection() {
  return (
    <section id="lookbook" style={{ background: "#0D0D0D", padding: "clamp(60px,10vw,140px) clamp(20px,6vw,80px)" }}>
      <SectionHeading number="02" title="Lookbook" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(clamp(140px,22vw,260px),1fr))", gap: "clamp(16px,3vw,36px)", alignItems: "start" }}>
        {LOOKBOOK_IMGS.map((item, i) => <PolaroidCard key={i} item={item} index={i} />)}
      </div>
    </section>
  );
}

// ── ABOUT / MANIFESTO ─────────────────────────────────────────
function AboutSection() {
  const words = "Born in darkness. Worn by the few. BLVCK is not a brand — it is a refusal. A quiet rebellion against everything ordinary. We craft pieces for those who understand that true luxury has no need to announce itself.".split(" ");
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.1"] });

  return (
    <section id="about" style={{ background: DARK, padding: "clamp(80px,12vw,160px) clamp(20px,6vw,80px)", position: "relative", overflow: "hidden" }}>
      {/* Parallax gold orb */}
      <motion.div style={{ position: "absolute", top: "10%", right: "-10%", width: "clamp(300px,50vw,700px)", height: "clamp(300px,50vw,700px)", borderRadius: "50%", background: `radial-gradient(circle,${GOLD}12 0%,transparent 70%)`, y: useTransform(scrollYProgress, [0, 1], [-60, 60]), pointerEvents: "none" }} />

      <div style={{ maxWidth: "1100px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "clamp(40px,8vw,120px)", alignItems: "center" }}>
        {/* Left — animated manifesto text */}
        <div>
          <GlassReveal>
            <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.3em", color: GOLD, marginBottom: "24px" }}>— Our Manifesto</p>
          </GlassReveal>
          <p ref={ref} style={{ fontFamily: "'Playfair Display',serif", fontWeight: 400, fontSize: "clamp(1.1rem,2.2vw,1.8rem)", color: "white", lineHeight: 1.7, position: "relative" }}>
            {words.map((word, i) => {
              const start = i / words.length;
              const end = Math.min((i + 6) / words.length, 1);
              return (
                <span key={i} style={{ position: "relative", display: "inline" }}>
                  <span style={{ opacity: 0 }}>{word} </span>
                  <motion.span style={{ position: "absolute", left: 0, top: 0, opacity: useTransform(scrollYProgress, [start, end], [0.1, 1]) }}>{word}{" "}</motion.span>
                </span>
              );
            })}
          </p>
        </div>

        {/* Right — editorial image stack */}
        <GlassReveal delay={0.2}>
          <div style={{ position: "relative", aspectRatio: "0.8/1" }}>
            <div style={{ position: "absolute", top: "8%", right: "8%", width: "75%", height: "85%", overflow: "hidden", borderRadius: "2px" }}>
              <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop&crop=top" alt="BLVCK" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ position: "absolute", bottom: "4%", left: "0%", width: "50%", height: "55%", overflow: "hidden", borderRadius: "2px", border: `2px solid ${DARK}` }}>
              <img src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=400&h=600&fit=crop&crop=top" alt="BLVCK" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ position: "absolute", top: "2%", left: "2%", background: GOLD, color: DARK, padding: "8px 16px", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "0.65rem", letterSpacing: "0.2em", textTransform: "uppercase" }}>SS26</div>
          </div>
        </GlassReveal>
      </div>
    </section>
  );
}

// ── TESTIMONIALS ──────────────────────────────────────────────
const TESTIMONIALS = [
  { quote: "BLVCK doesn't make clothes. It makes statements. I've never felt more seen while being invisible.", name: "Aria K.", handle: "@aria.wears" },
  { quote: "The craftsmanship is unlike anything I own. GHOST is the most complimented piece in my wardrobe.", name: "Marcus D.", handle: "@marcusd.style" },
  { quote: "Wearing SILENCE feels like armour. Quiet power. I won't be buying from anyone else.", name: "Yuna L.", handle: "@yuna.fits" },
];

function TestimonialsSection() {
  return (
    <section id="testimonials" style={{ background: "#080808", padding: "clamp(60px,10vw,140px) clamp(20px,6vw,80px)" }}>
      <SectionHeading number="03" title="Voices" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: "clamp(16px,2.5vw,28px)" }}>
        {TESTIMONIALS.map((t, i) => (
          <GlassReveal key={i} delay={i * 0.1}>
            <div style={{ background: "rgba(255,255,255,0.025)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "2px", padding: "clamp(24px,3vw,40px)", display: "flex", flexDirection: "column", gap: "20px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "1px", background: `linear-gradient(90deg,transparent,${GOLD}66,transparent)` }} />
              <span style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(2rem,4vw,3.5rem)", color: GOLD, opacity: 0.3, lineHeight: 0.8, fontWeight: 900 }}>"</span>
              <p style={{ fontFamily: "'Playfair Display',serif", fontStyle: "italic", fontWeight: 400, fontSize: "clamp(0.95rem,1.5vw,1.15rem)", color: "rgba(255,255,255,0.88)", lineHeight: 1.7 }}>{t.quote}</p>
              <div style={{ height: "1px", background: "rgba(255,255,255,0.08)" }} />
              <div>
                <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: "0.85rem", color: "white", letterSpacing: "0.08em" }}>{t.name}</p>
                <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.72rem", color: GOLD, letterSpacing: "0.1em", marginTop: "2px" }}>{t.handle}</p>
              </div>
            </div>
          </GlassReveal>
        ))}
      </div>
    </section>
  );
}

// ── NEWSLETTER ────────────────────────────────────────────────
function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  return (
    <section style={{ background: GOLD, padding: "clamp(60px,10vw,120px) clamp(20px,6vw,80px)", position: "relative", overflow: "hidden" }}>
      {/* Big ghost text */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", userSelect: "none" }}>
        <span style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(80px,20vw,260px)", color: DARK, opacity: 0.06, whiteSpace: "nowrap", letterSpacing: "-0.04em" }}>BLVCK</span>
      </div>
      <div style={{ maxWidth: "700px", margin: "0 auto", textAlign: "center", position: "relative", zIndex: 2 }}>
        <GlassReveal>
          <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.3em", color: DARK, opacity: 0.5, marginBottom: "16px" }}>— Inner Circle</p>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(2.2rem,6vw,5.5rem)", color: DARK, lineHeight: 1.05, letterSpacing: "-0.02em", marginBottom: "16px" }}>BE FIRST.<br />BE BLVCK.</h2>
          <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "clamp(0.9rem,1.5vw,1.1rem)", color: DARK, opacity: 0.65, lineHeight: 1.6, marginBottom: "40px" }}>Early access to drops. No noise. No spam.<br />Just the dark side of fashion, first.</p>
        </GlassReveal>
        <GlassReveal delay={0.15}>
          {!submitted ? (
            <div style={{ display: "flex", gap: "0", maxWidth: "480px", margin: "0 auto", flexWrap: "wrap" }}>
              <input
                value={email} onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                style={{ flex: 1, minWidth: "200px", padding: "16px 20px", background: "transparent", border: `1px solid ${DARK}`, borderRight: "none", fontFamily: "'Space Grotesk',sans-serif", fontSize: "0.85rem", color: DARK, outline: "none", letterSpacing: "0.05em" }}
              />
              <button
                onClick={() => email && setSubmitted(true)}
                style={{ padding: "16px 28px", background: DARK, border: `1px solid ${DARK}`, color: GOLD, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.2em", cursor: "none", whiteSpace: "nowrap", transition: "all 0.3s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "#1a1a1a"; }}
                onMouseLeave={e => { e.currentTarget.style.background = DARK; }}>
                Join
              </button>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ fontFamily: "'Playfair Display',serif", fontStyle: "italic", fontSize: "1.2rem", color: DARK, opacity: 0.8 }}>
              Welcome to the shadows. ✦
            </motion.div>
          )}
        </GlassReveal>
      </div>
    </section>
  );
}

// ── FOOTER ────────────────────────────────────────────────────
function Footer() {
  const footerLinks = {
    Shop: ["New Arrivals", "Collection", "Lookbook", "Sale"],
    Info: ["About", "Sustainability", "Careers", "Press"],
    Help: ["Shipping", "Returns", "Size Guide", "Contact"],
  };
  return (
    <footer id="contact" style={{ background: "#050505", padding: "clamp(60px,8vw,100px) clamp(20px,6vw,80px) clamp(24px,4vw,40px)", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: "clamp(32px,5vw,60px)", marginBottom: "clamp(40px,6vw,72px)" }}>
        {/* Brand col */}
        <GlassReveal>
          <div>
            <h3 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 900, fontSize: "clamp(2rem,4vw,3.5rem)", color: "white", letterSpacing: "-0.02em", marginBottom: "16px", lineHeight: 1 }}>BLVCK</h3>
            <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.82rem", color: "rgba(255,255,255,0.35)", lineHeight: 1.7, maxWidth: "240px", marginBottom: "28px" }}>Born in darkness. Worn by the few. Crafted for those who need no introduction.</p>
            {/* Newsletter mini */}
            <div style={{ display: "flex", gap: "0", maxWidth: "280px" }}>
              <input placeholder="Email" style={{ flex: 1, padding: "10px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRight: "none", fontFamily: "'Space Grotesk',sans-serif", fontSize: "0.75rem", color: "white", outline: "none" }} />
              <button style={{ padding: "10px 16px", background: GOLD, border: "none", color: DARK, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.15em", cursor: "none" }}>→</button>
            </div>
          </div>
        </GlassReveal>

        {/* Link cols */}
        {Object.entries(footerLinks).map(([cat, links], ci) => (
          <GlassReveal key={cat} delay={0.1 + ci * 0.08}>
            <div>
              <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.25em", color: GOLD, marginBottom: "20px" }}>{cat}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {links.map(l => (
                  <a key={l} href="#" style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.82rem", color: "rgba(255,255,255,0.35)", textDecoration: "none", cursor: "none", transition: "color 0.2s" }}
                    onMouseEnter={e => e.currentTarget.style.color = "white"}
                    onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.35)"}>{l}</a>
                ))}
              </div>
            </div>
          </GlassReveal>
        ))}
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <p style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 300, fontSize: "0.68rem", color: "rgba(255,255,255,0.2)", letterSpacing: "0.1em" }}>© 2026 BLVCK. All rights reserved.</p>
        <div style={{ display: "flex", gap: "24px" }}>
          {["Instagram", "Twitter", "TikTok"].map(s => (
            <a key={s} href="#" style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 400, fontSize: "0.68rem", color: "rgba(255,255,255,0.25)", textDecoration: "none", letterSpacing: "0.1em", textTransform: "uppercase", cursor: "none", transition: "color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.color = GOLD}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.25)"}>{s}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}


// ── COMPLETE APP ──────────────────────────────────────────────
export default function App() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    document.title = "BLVCK — Born in Darkness";
    const desc = document.createElement("meta");
    desc.name = "description";
    desc.content = "BLVCK — Born in darkness. Worn by the few. SS26 Collection now live.";
    document.head.appendChild(desc);
  }, []);

  return (
    <div style={{ background: DARK, overflowX: "clip" }}>
      <CustomCursor />
      <CursorTrail />
      <ScrollToTop />
      <ChatBubble />
      <AnimatePresence>{!loaded && <LoadingScreen onDone={() => setLoaded(true)} />}</AnimatePresence>
      {loaded && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <Ticker />
          <Navbar />
          <div style={{ position: "relative" }}>
            <HeroCarousel />
            <Countdown />
          </div>
          <AsSeenIn />
          <CollectionSection />
          <HorizontalEditorial />
          <LookbookSection />
          <AboutSection />
          <TestimonialsSection />
          <InstagramGrid />
          <NewsletterSection />
          <Footer />
        </motion.div>
      )}
    </div>
  );
}
