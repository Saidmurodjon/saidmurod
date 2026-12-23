import { useEffect, type RefObject } from "react";

interface Particle {
  homeX: number;
  homeY: number;
  driftVx: number;
  driftVy: number;
  orbitR: number;
  orbitAngle: number;
  orbitSpeed: number;
  z: number; // pseudo-depth 0..1 - near (1) is bigger/brighter/faster
  r: number;
  hue: number; // index into the two-tone palette (0 = accent, 1 = pulse)
  offsetX: number;
  offsetY: number;
  activation: number;
}

// Free-floating dust background: particles drift slowly across the whole
// hero canvas on independent looping paths (a slow home-position current
// plus a small per-particle orbit), rather than marching in fixed rows.
// Depth (z) drives size/brightness/speed for a light parallax feel.
// The pointer repels nearby particles with a soft radial+swirl push and
// lights up the faint constellation lines between them (see DIZAYN.md 4d/4e).
//
// The palette is deliberately only the two brand tokens (--particle-1 =
// accent, --particle-2 = pulse) and heavily weighted toward accent: an
// earlier four-colour version read as festive confetti and competed with
// the hero copy for attention.
//
// `snow` (winter only, see lib/season.ts) reuses the same field: particles
// fall instead of drifting, near ones are drawn as six-armed flakes, and the
// constellation lines are dropped because linked dots don't read as snow.
export function useParticleField(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  heroRef: RefObject<HTMLElement | null>,
  snow: boolean,
) {
  useEffect(() => {
    if (!canvasRef.current || !heroRef.current) return;
    // Re-read as non-null: nested closures below don't retain the narrowing
    // from the guard above, even though these are const bindings.
    const canvas = canvasRef.current!;
    const hero = heroRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = window.devicePixelRatio || 1;
    let w = 0;
    let h = 0;
    let particles: Particle[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    function styleValue(name: string) {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }

    function lerp(a: number, b: number, t: number) {
      return a + (b - a) * t;
    }

    function build() {
      const area = w * h;
      const count = Math.round(Math.min(190, Math.max(60, area / (7800 * dpr * dpr))));
      const next: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const z = Math.random();
        const angle = Math.random() * Math.PI * 2;
        const speed = lerp(0.07, 0.22, z) * dpr;
        next.push({
          homeX: Math.random() * w,
          homeY: Math.random() * h,
          driftVx: Math.cos(angle) * speed,
          driftVy: snow ? lerp(0.25, 0.7, z) * dpr : Math.sin(angle) * speed,
          orbitR: lerp(8, 30, z) * dpr,
          orbitAngle: Math.random() * Math.PI * 2,
          orbitSpeed: lerp(0.35, 0.8, z) * (snow ? 0.6 : 1) * (Math.random() < 0.5 ? -1 : 1),
          z,
          r: lerp(1, 3, z) * dpr,
          // ~1 in 5 particles picks up the warm pulse tone; the rest stay on
          // accent, so the amber reads as an occasional spark, not a mix.
          hue: Math.random() < 0.2 ? 1 : 0,
          offsetX: 0,
          offsetY: 0,
          activation: 0,
        });
      }
      // Draw distant (small/dim) particles first so nearer ones layer on top.
      next.sort((a, b) => a.z - b.z);
      particles = next;
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      w = canvas.width = rect.width * dpr;
      h = canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      build();
    }

    const margin = 40 * dpr;

    function step(dtSec: number) {
      const repelRadius = 150 * dpr;
      const glowRadius = 170 * dpr;
      particles.forEach((p) => {
        p.homeX += p.driftVx * dtSec * 60;
        p.homeY += p.driftVy * dtSec * 60;
        if (p.homeX < -margin) p.homeX = w + margin;
        if (p.homeX > w + margin) p.homeX = -margin;
        if (p.homeY < -margin) p.homeY = h + margin;
        if (p.homeY > h + margin) p.homeY = -margin;

        p.orbitAngle += p.orbitSpeed * dtSec;

        const targetX = p.homeX + Math.cos(p.orbitAngle) * p.orbitR;
        const targetY = p.homeY + Math.sin(p.orbitAngle) * p.orbitR;

        let targetActivation = 0;
        if (pointer.active) {
          const dx = targetX + p.offsetX - pointer.x;
          const dy = targetY + p.offsetY - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < repelRadius && dist > 0.01) {
            const force = (1 - dist / repelRadius) ** 1.5 * (5 + p.z * 4) * dpr;
            const nx = dx / dist;
            const ny = dy / dist;
            // Small tangential swirl alongside the radial push, so particles
            // stream past the cursor rather than bouncing straight back.
            p.offsetX += nx * force - ny * force * 0.35;
            p.offsetY += ny * force + nx * force * 0.35;
          }
          if (dist < glowRadius) {
            targetActivation = 1 - dist / glowRadius;
          }
        }
        p.activation += (targetActivation - p.activation) * 0.15;

        p.offsetX *= 0.92;
        p.offsetY *= 0.92;
      });
    }

    // Six arms, each with one pair of side branches: more detail blurs at this size.
    function drawFlake(x: number, y: number, size: number, rotation: number, color: string) {
      ctx!.translate(x, y);
      ctx!.rotate(rotation);
      ctx!.strokeStyle = color;
      ctx!.lineWidth = dpr;
      ctx!.lineCap = "round";
      ctx!.beginPath();
      for (let arm = 0; arm < 6; arm++) {
        ctx!.rotate(Math.PI / 3);
        ctx!.moveTo(0, 0);
        ctx!.lineTo(size, 0);
        ctx!.moveTo(size * 0.85, -size * 0.28);
        ctx!.lineTo(size * 0.55, 0);
        ctx!.lineTo(size * 0.85, size * 0.28);
      }
      ctx!.stroke();
    }

    let rafId = 0;
    let lastTs = 0;
    function draw(ts: number) {
      const dtSec = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
      lastTs = ts;
      ctx!.clearRect(0, 0, w, h);
      const linkColor = styleValue("--particle-link") || "rgba(120,120,120,0.12)";
      const hues = [styleValue("--particle-1"), styleValue("--particle-2")];
      const linkDist = 105 * dpr;

      const pos = particles.map((p) => ({
        x: p.homeX + Math.cos(p.orbitAngle) * p.orbitR + p.offsetX,
        y: p.homeY + Math.sin(p.orbitAngle) * p.orbitR + p.offsetY,
      }));

      for (let i = 0; !snow && i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i]!;
          const b = particles[j]!;
          const pa = pos[i]!;
          const pb = pos[j]!;
          const d = Math.hypot(pa.x - pb.x, pa.y - pb.y);
          if (d < linkDist) {
            const glow = Math.max(a.activation, b.activation);
            ctx!.globalAlpha = (1 - d / linkDist) * (0.5 + glow * 0.4);
            ctx!.strokeStyle = linkColor;
            ctx!.lineWidth = (0.6 + glow * 1) * dpr;
            ctx!.beginPath();
            ctx!.moveTo(pa.x, pa.y);
            ctx!.lineTo(pb.x, pb.y);
            ctx!.stroke();
          }
        }
      }

      ctx!.globalAlpha = 1;
      particles.forEach((p, i) => {
        const { x, y } = pos[i]!;
        const rgb = hues[p.hue]!;
        const baseAlpha = lerp(0.35, 0.85, p.z);
        // Falling flakes would be cut in half at the canvas edge, so they melt before it.
        const melt = snow ? Math.max(0, Math.min(1, (h - y) / (70 * dpr))) : 1;
        const alpha = Math.min(1, baseAlpha + p.activation * 0.35) * melt;
        const radius = p.r * (1 + p.activation * 0.7);
        ctx!.save();
        if (p.activation > 0.05) {
          ctx!.shadowColor = `rgba(${rgb}, ${0.6})`;
          ctx!.shadowBlur = p.activation * 12 * dpr;
        }
        ctx!.fillStyle = `rgba(${rgb}, ${alpha})`;
        if (snow && p.z > 0.55) {
          drawFlake(x, y, radius * 2.6, p.orbitAngle * 0.4, `rgba(${rgb}, ${alpha})`);
        } else {
          ctx!.beginPath();
          ctx!.arc(x, y, radius, 0, Math.PI * 2);
          ctx!.fill();
        }
        ctx!.restore();
      });

      if (!reduceMotion) {
        step(dtSec);
        rafId = requestAnimationFrame(draw);
      }
    }

    function handlePointerMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.x = (e.clientX - rect.left) * dpr;
      pointer.y = (e.clientY - rect.top) * dpr;
      pointer.active = true;
    }
    function handlePointerLeave() {
      pointer.active = false;
    }

    let ticking = false;
    function handleScroll() {
      if (reduceMotion || ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const rect = hero!.getBoundingClientRect();
        const offset = Math.max(-1, Math.min(1, -rect.top / Math.max(rect.height, 1)));
        canvas!.style.transform = `translateY(${offset * 34}px)`;
        ticking = false;
      });
    }

    resize();
    if (reduceMotion) step(0);
    draw(0);

    window.addEventListener("resize", resize);
    hero.addEventListener("pointermove", handlePointerMove);
    hero.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = () => draw(lastTs);
    media.addEventListener("change", onSchemeChange);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      hero.removeEventListener("pointermove", handlePointerMove);
      hero.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("scroll", handleScroll);
      media.removeEventListener("change", onSchemeChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
