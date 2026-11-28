import { useEffect, useRef } from "react";

const COLORS = ["#4d6bff", "#ff4820", "#fe7524", "#ff3ea5", "#a66bff"];

/**
 * A word made of dots. The dots scatter away from the pointer, burst on click
 * and spring back into the letters.
 */
export default function ParticleWord({ word }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999 };
    let dots = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let disposed = false;

    // Draws the word off screen, then turns its filled pixels into dots.
    const build = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      // The canvas reaches past its slot (into the side margins and --bleed-y
      // above and below) so blasted dots have room; the word stays sized to the slot.
      const parent = getComputedStyle(canvas.parentElement);
      const slot = canvas.parentElement.clientWidth - parseFloat(parent.paddingLeft) - parseFloat(parent.paddingRight);
      const bleedX = Math.max(0, (width - slot) / 2);
      const bleedY = parseFloat(getComputedStyle(canvas).getPropertyValue("--bleed-y")) || 0;
      const boxW = width - bleedX * 2;
      const boxH = height - bleedY * 2;

      const sample = document.createElement("canvas");
      sample.width = Math.round(width);
      sample.height = Math.round(height);
      const s = sample.getContext("2d", { willReadFrequently: true });
      s.font = "italic 900 100px TWKEverett, sans-serif";
      const size = Math.min((100 * boxW * 0.96) / s.measureText(word).width, boxH * 0.98);
      s.font = `italic 900 ${size}px TWKEverett, sans-serif`;
      s.textAlign = "center";
      s.textBaseline = "middle";
      s.fillText(word, width / 2, height / 2);
      const { data } = s.getImageData(0, 0, sample.width, sample.height);

      const gap = Math.max(5, Math.round(boxW / 230));
      dots = [];
      for (let y = 0; y < sample.height; y += gap) {
        for (let x = 0; x < sample.width; x += gap) {
          if (data[(y * sample.width + x) * 4 + 3] < 140) continue;
          dots.push({
            homeX: x,
            homeY: y,
            x: still ? x : Math.random() * width,
            y: still ? y : Math.random() * height,
            vx: 0,
            vy: 0,
            size: gap * 0.74,
            color: COLORS[Math.floor((x / width) * COLORS.length) % COLORS.length],
          });
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const dot of dots) {
        const dx = dot.x - pointer.x;
        const dy = dot.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < 110) {
          const force = (1 - distance / 110) * 5.5;
          dot.vx += (dx / distance) * force;
          dot.vy += (dy / distance) * force;
        }
        dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.035) * 0.84;
        dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.035) * 0.84;
        dot.x += dot.vx;
        dot.y += dot.vy;
        // Dots glow in colour while they are out of place.
        const away = Math.abs(dot.x - dot.homeX) + Math.abs(dot.y - dot.homeY);
        ctx.fillStyle = away > 3 ? dot.color : "#f4f4f2";
        ctx.fillRect(dot.x, dot.y, dot.size, dot.size);
      }
      frame = requestAnimationFrame(draw);
    };

    const locate = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const leave = () => { pointer.x = pointer.y = -9999; };
    const burst = (event) => {
      locate(event);
      for (const dot of dots) {
        const dx = dot.x - pointer.x;
        const dy = dot.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        const force = Math.max(0, 1 - distance / 420) * 70;
        dot.vx += (dx / distance) * force;
        dot.vy += (dy / distance) * force;
      }
    };

    canvas.addEventListener("pointermove", locate);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointerdown", burst);

    const sizes = new ResizeObserver(() => {
      if (canvas.clientWidth !== width || canvas.clientHeight !== height) build();
    });
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });

    document.fonts.load("italic 900 100px TWKEverett").finally(() => {
      if (disposed) return;
      build();
      sizes.observe(canvas);
      visible.observe(canvas);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visible.disconnect();
      canvas.removeEventListener("pointermove", locate);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointerdown", burst);
    };
  }, [word]);

  return <canvas className="hl-particles" ref={ref} role="img" aria-label={word} />;
}
