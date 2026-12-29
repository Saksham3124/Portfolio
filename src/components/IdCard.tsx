"use client";

import React, { useContext, useEffect, useId, useRef, useState } from "react";
import { Still } from "./Studio";
import { useSite } from "./Site";

function deriveCohortLabel(
  institution?: string,
  period?: string
): string {
  const inst = String(institution || "").trim();
  const shortInst = /birla institute of technology/i.test(inst)
    ? "BIT Mesra"
    : inst || "BIT Mesra";
  const yearMatch = String(period || "").match(/(20\d{2})\s*$/);
  const cohort = yearMatch ? `Class of ${yearMatch[1]}` : "Class of 2026";
  return `${shortInst} · ${cohort}`;
}

export default function IdCard() {
  const site = useSite();
  const off = useContext(Still);
  const clipId = useId();
  const weaveId = useId();

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const strapPathRef = useRef<SVGPathElement>(null);
  const strapStitchRef = useRef<SVGPathElement>(null);
  const strapShadowRef = useRef<SVGPathElement>(null);
  const claspRef = useRef<SVGGElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const [interacted, setInteracted] = useState(false);

  const bioPic = site.bio?.portrait;
  const fallbackPic = {
    src: "/images/personal/navy1152.webp",
    alt: "Kumar Saksham in a blue jacket outside a historic palace",
    focusX: 50,
    focusY: 63,
    crop: 2.38,
  };
  const isDefaultNavy =
    !bioPic?.src ||
    (/\/images\/personal\/navy/i.test(bioPic.src) &&
      (bioPic.crop ?? 1) === 1 &&
      (bioPic.focusY ?? 80) === 80);
  const pic = isDefaultNavy
    ? {
        ...fallbackPic,
        src: bioPic?.src || fallbackPic.src,
        alt: bioPic?.alt || fallbackPic.alt,
      }
    : bioPic!;

  const name = site.personalInfo?.name || "Kumar Saksham";
  const roleLine = "Product · Growth · Analytics";
  const edu0 = site.educationList?.[0];
  const cohortLine = deriveCohortLabel(edu0?.institution, edu0?.period);

  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    if (!stage || !card) return;

    let raf = 0;
    let inView = false;
    let last = 0;
    let width = stage.clientWidth || 440;
    let narrow = window.innerWidth <= 900;
    let baseLen = narrow ? 88 : 114;
    let slotOffsetY = narrow ? 18 : 21;

    // Physics state: slot displacement (dx, dy) from resting anchor & velocities,
    // plus card pendulum angle (theta) around the metallic clasp eyelet.
    const state = {
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      theta: 0,
      omega: 0,
      tiltX: 0,
      tiltY: 0,
      dragging: false,
      pointerId: -1,
      grabOffsetX: 0,
      grabOffsetY: 0,
      targetDx: 0,
      targetDy: 0,
      lastPointerX: 0,
      lastPointerY: 0,
      lastPointerT: 0,
    };

    const syncMetrics = () => {
      width = stage.clientWidth || 440;
      narrow = window.innerWidth <= 900;
      baseLen = narrow ? 88 : 114;
      slotOffsetY = narrow ? 18 : 21;
    };

    const paint = () => {
      const ax = width / 2;
      const sx = ax + state.dx;
      const sy = baseLen + state.dy;

      // Quadratic Bezier strap bow curving smoothly between ceiling anchor and clasp
      const ctrlX = ax + state.dx * 0.34;
      const ctrlY = Math.max(14, sy * 0.52);
      const d = `M ${ax.toFixed(2)} 1 Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)} ${sx.toFixed(2)} ${sy.toFixed(2)}`;
      const sd = `M ${(ax + 3.5).toFixed(2)} 7 Q ${(ctrlX + 6).toFixed(2)} ${ctrlY.toFixed(2)} ${(sx + 5.5).toFixed(2)} ${sy.toFixed(2)}`;

      strapPathRef.current?.setAttribute("d", d);
      strapStitchRef.current?.setAttribute("d", d);
      strapShadowRef.current?.setAttribute("d", sd);

      // Clasp follows strap tangent cleanly into the card's top eyelet
      const tangentX = sx - ctrlX;
      const tangentY = Math.max(12, sy - ctrlY);
      const strapAngleDeg = Math.atan2(tangentX, tangentY) * (-180 / Math.PI);
      const claspDeg = strapAngleDeg * 0.55 + state.theta * 0.45;
      if (claspRef.current) {
        claspRef.current.setAttribute(
          "transform",
          `translate(${sx.toFixed(2)}, ${sy.toFixed(2)}) rotate(${claspDeg.toFixed(2)})`
        );
      }

      // Position card so its top eyelet (top + slotOffsetY) stays locked to (sx, sy)
      const cardTop = sy - slotOffsetY;
      card.style.transform = `translate3d(${state.dx.toFixed(2)}px, ${cardTop.toFixed(2)}px, 0) rotate(${state.theta.toFixed(2)}deg) rotateX(${state.tiltX.toFixed(2)}deg) rotateY(${state.tiltY.toFixed(2)}deg)`;

      // Dynamic lighting sheen and subtle directional shadow matching tilt
      if (sheenRef.current) {
        const lightX = 50 + state.tiltY * 2.2 - state.theta * 0.9;
        const lightY = 26 - state.tiltX * 2.2;
        const intensity = state.dragging
          ? 0.24
          : Math.min(0.2, 0.08 + (Math.abs(state.tiltY) + Math.abs(state.theta)) * 0.005);
        sheenRef.current.style.background = `radial-gradient(circle at ${lightX.toFixed(1)}% ${lightY.toFixed(1)}%, rgba(255,255,255,${intensity.toFixed(3)}), transparent 62%)`;
      }
      const shadowX = (-state.dx * 0.08 - state.tiltY * 0.7).toFixed(1);
      const shadowY = (20 + Math.abs(state.dy) * 0.14 + (state.dragging ? 10 : 0)).toFixed(1);
      const shadowBlur = state.dragging ? 48 : 34;
      card.style.boxShadow = `${shadowX}px ${shadowY}px ${shadowBlur}px -10px rgba(28, 29, 32, ${state.dragging ? "0.28" : "0.2"})`;
    };

    const isSettled = () =>
      !state.dragging &&
      Math.abs(state.dx) < 0.08 &&
      Math.abs(state.dy) < 0.08 &&
      Math.abs(state.vx) < 0.4 &&
      Math.abs(state.vy) < 0.4 &&
      Math.abs(state.theta) < 0.06 &&
      Math.abs(state.omega) < 0.4 &&
      Math.abs(state.tiltX) < 0.08 &&
      Math.abs(state.tiltY) < 0.08;

    const resetToRest = () => {
      state.dx = 0;
      state.dy = 0;
      state.vx = 0;
      state.vy = 0;
      state.theta = 0;
      state.omega = 0;
      state.tiltX = 0;
      state.tiltY = 0;
      state.dragging = false;
      paint();
    };

    const tick = (t: number) => {
      raf = 0;
      if (off || document.hidden || !inView) return;
      const dt = Math.min(0.032, Math.max(0.004, last ? (t - last) / 1000 : 0.016));
      last = t;

      if (state.dragging) {
        const prevVx = state.vx;
        const stiffness = 230;
        const damping = 22;
        const maxDx = Math.min(140, width * 0.38);
        const targetX = Math.max(-maxDx, Math.min(maxDx, state.targetDx));
        const targetY = Math.max(-42, Math.min(104, state.targetDy));

        const ax = (targetX - state.dx) * stiffness - state.vx * damping;
        const ay = (targetY - state.dy) * stiffness - state.vy * damping;
        state.vx += ax * dt;
        state.vy += ay * dt;
        state.dx += state.vx * dt;
        state.dy += state.vy * dt;

        // Angular torque from horizontal velocity + grab-point lever arm
        const grabLever = Math.max(0.15, state.grabOffsetY / 160);
        const targetTheta = Math.max(
          -28,
          Math.min(28, -state.vx * 0.022 * grabLever + state.dx * 0.065)
        );
        const torque = (targetTheta - state.theta) * 165 - state.omega * 18;
        state.omega += torque * dt;
        state.theta += state.omega * dt;

        const horizAccel = (state.vx - prevVx) / dt;
        const targetTiltY = Math.max(-16, Math.min(16, state.vx * 0.016 + horizAccel * 0.0012));
        const targetTiltX = Math.max(-11, Math.min(11, -state.dy * 0.075));
        state.tiltY += (targetTiltY - state.tiltY) * Math.min(1, dt * 14);
        state.tiltX += (targetTiltX - state.tiltX) * Math.min(1, dt * 14);
      } else {
        // Free hanging pendulum + elastic strap return under gravity (tuned for longer suspension & larger badge)
        const strapStiffX = 22;
        const strapStiffY = 58;
        const dampLin = 2.65;

        const prevVx = state.vx;
        const ax = -state.dx * strapStiffX - state.vx * dampLin;
        const ay = -state.dy * strapStiffY - state.vy * (dampLin * 1.45);
        state.vx += ax * dt;
        state.vy += ay * dt;
        state.dx += state.vx * dt;
        state.dy += state.vy * dt;

        // Coupled pendulum restoring torque + horizontal acceleration inertia
        const horizAccel = (state.vx - prevVx) / dt;
        const thetaRad = (state.theta * Math.PI) / 180;
        const gravityAlpha = -38 * Math.sin(thetaRad) - horizAccel * 0.056 - state.omega * 2.1;
        state.omega += gravityAlpha * dt * (180 / Math.PI) * 0.14;
        // Subtle angular spring centering around vertical equilibrium
        state.omega += (-state.theta * 13.5 - state.omega * 1.8) * dt;
        state.theta += state.omega * dt;

        state.tiltX += (0 - state.tiltX) * Math.min(1, dt * 7);
        state.tiltY += (Math.max(-13, Math.min(13, state.omega * 0.048)) - state.tiltY) * Math.min(1, dt * 8);
      }

      paint();
      if (!isSettled()) {
        raf = requestAnimationFrame(tick);
      } else {
        resetToRest();
      }
    };

    const kick = () => {
      if (off || document.hidden || !inView) return;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const ro = new ResizeObserver(() => {
      syncMetrics();
      paint();
    });
    ro.observe(stage);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !off) {
          // Gentle natural settling impulse on first reveal in viewport
          if (Math.abs(state.dx) < 0.01 && Math.abs(state.theta) < 0.01) {
            state.dy = -10;
            state.theta = -3.2;
            state.omega = 12;
          }
          kick();
        } else if (!inView && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.12 }
    );
    io.observe(stage);

    const onVis = () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!document.hidden && inView && !isSettled()) {
        kick();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    const toStageCoords = (clientX: number, clientY: number) => {
      const rect = stage.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (off || e.button > 0) return;
      setInteracted(true);
      const pt = toStageCoords(e.clientX, e.clientY);
      const ax = width / 2;
      const sx = ax + state.dx;
      const sy = baseLen + state.dy;

      state.dragging = true;
      state.pointerId = e.pointerId;
      state.grabOffsetX = pt.x - sx;
      state.grabOffsetY = pt.y - sy;
      state.targetDx = state.dx;
      state.targetDy = state.dy;
      state.lastPointerX = e.clientX;
      state.lastPointerY = e.clientY;
      state.lastPointerT = performance.now();

      try {
        card.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unavailable
      }
      kick();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (off) return;
      if (state.dragging && e.pointerId === state.pointerId) {
        const pt = toStageCoords(e.clientX, e.clientY);
        const ax = width / 2;
        state.targetDx = pt.x - state.grabOffsetX - ax;
        state.targetDy = pt.y - state.grabOffsetY - baseLen;
        state.lastPointerX = e.clientX;
        state.lastPointerY = e.clientY;
        state.lastPointerT = performance.now();
        kick();
      } else if (!state.dragging && e.pointerType === "mouse") {
        // Subtle 3D specular hover tilt before grabbing
        const r = card.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
        const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
        state.tiltY = Math.max(-7, Math.min(7, nx * 6.5));
        state.tiltX = Math.max(-6, Math.min(6, -ny * 5.5));
        paint();
      }
    };

    const releasePointer = (e: PointerEvent) => {
      if (!state.dragging || e.pointerId !== state.pointerId) return;
      state.dragging = false;
      state.pointerId = -1;
      try {
        if (card.hasPointerCapture(e.pointerId)) {
          card.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
      kick();
    };

    const onPointerLeave = () => {
      if (!state.dragging && !off) {
        kick();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (off) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setInteracted(true);
        state.vx -= 220;
        state.omega -= 45;
        kick();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setInteracted(true);
        state.vx += 220;
        state.omega += 45;
        kick();
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setInteracted(true);
        state.vx += (Math.random() > 0.5 ? 1 : -1) * 190;
        state.dy += 14;
        kick();
      }
    };

    syncMetrics();
    resetToRest();

    card.addEventListener("pointerdown", onPointerDown);
    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerup", releasePointer);
    card.addEventListener("pointercancel", releasePointer);
    card.addEventListener("pointerleave", onPointerLeave);
    card.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      card.removeEventListener("pointerdown", onPointerDown);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerup", releasePointer);
      card.removeEventListener("pointercancel", releasePointer);
      card.removeEventListener("pointerleave", onPointerLeave);
      card.removeEventListener("keydown", onKeyDown);
    };
  }, [off]);

  return (
    <div className="idStage" ref={stageRef}>
      <div className="idAnchorPin" aria-hidden="true" />
      <svg className="idRig" aria-hidden="true">
        <defs>
          <pattern id={weaveId} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill="#1c1d20" />
            <path d="M0 3h6M3 0v6" stroke="#2c2e33" strokeWidth="0.6" />
          </pattern>
        </defs>
        <path
          ref={strapShadowRef}
          className="idStrapShadow"
          d="M 220 7 Q 220 58 220 114"
          fill="none"
          stroke="rgba(28, 29, 32, 0.14)"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path
          ref={strapPathRef}
          className="idStrap"
          d="M 220 1 Q 220 58 220 114"
          fill="none"
          stroke={`url(#${weaveId})`}
          strokeWidth="24"
          strokeLinecap="butt"
        />
        <path
          ref={strapStitchRef}
          d="M 220 1 Q 220 58 220 114"
          fill="none"
          stroke="rgba(255, 255, 255, 0.18)"
          strokeWidth="1.3"
          strokeDasharray="3.5 4.5"
        />
        <g ref={claspRef} transform="translate(220, 114) scale(1.1)">
          <rect x="-13" y="-12" width="26" height="10" rx="2.5" fill="#2a2c31" stroke="#4f5259" strokeWidth="0.8" />
          <rect x="-11" y="-5" width="22" height="14" rx="4" fill="#d4d6db" stroke="#6c7078" strokeWidth="0.9" />
          <rect x="-5" y="-1" width="10" height="7" rx="3.5" fill="#1c1d20" />
          <circle cx="0" cy="-7" r="2.2" fill="#9ea3ad" />
        </g>
      </svg>

      <div
        ref={cardRef}
        className="idCard"
        role="region"
        tabIndex={0}
        aria-label={`Interactive ID card for ${name}. ${roleLine}. ${cohortLine}. Grab and drag or use arrow keys to swing.`}
      >
        <div className="idSlot" aria-hidden="true" />
        <div className="idSheen" ref={sheenRef} aria-hidden="true" />
        <div className="idGrain" aria-hidden="true" />

        <div className="idBand">
          <span className="idBrandMark">
            KS<i />
          </span>
          <span className="idTag">ID · 2026</span>
        </div>

        <div className="idBody">
          <div className="idAvatarFrame">
            <img
              src={pic.src}
              alt={pic.alt || name}
              width={480}
              height={520}
              draggable={false}
              style={{
                objectPosition: `${pic.focusX ?? 50}% ${pic.focusY ?? 63}%`,
                transformOrigin: `${pic.focusX ?? 50}% ${pic.focusY ?? 63}%`,
                transform: pic.crop && pic.crop !== 1 ? `scale(${pic.crop})` : undefined,
              }}
            />
          </div>

          <div className="idIdentity">
            <h3>{name}</h3>
            <p className="idRole">{roleLine}</p>
            <p className="idCohort">{cohortLine}</p>
          </div>
        </div>

        <div className="idFoot" aria-hidden="true">
          <svg className="idBarcode" viewBox="0 0 180 24" preserveAspectRatio="none">
            <defs>
              <clipPath id={clipId}>
                <rect width="180" height="24" />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`} fill="currentColor">
              {[
                0, 4, 9, 12, 18, 22, 26, 33, 36, 42, 46, 51, 55, 62, 66, 70, 77,
                82, 86, 92, 97, 102, 108, 113, 118, 124, 129, 134, 141, 146, 151,
                156, 162, 167, 173, 177,
              ].map((x, idx) => (
                <rect
                  key={x}
                  x={x}
                  y={0}
                  width={idx % 3 === 0 ? 3 : idx % 2 === 0 ? 2 : 1.3}
                  height={24}
                />
              ))}
            </g>
          </svg>
        </div>
      </div>

      {!off && (
        <span className={"idHint" + (interacted ? " muted" : "")}>
          Drag or swing
        </span>
      )}
    </div>
  );
}
