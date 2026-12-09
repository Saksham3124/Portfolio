"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useInView,
  useMotionValue,
  useSpring,
} from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Layers,
  Maximize2,
  MessageSquare,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { GithubIcon, TableauIcon } from "@/components/BrandIcons";
import { FEATURED_PROJECTS, SUPPORTING_PROJECTS, Project, ProjectPreviewItem } from "@/data/portfolioData";
import { usePortfolio } from "@/context/PortfolioContext";

interface MetricItem {
  label: string;
  value: string;
}

interface ModalItem {
  title: string;
  subtitle?: string;
  src?: string;
  alt: string;
  isGif?: boolean;
  customPreview?: React.ReactNode;
}

const ProjectMetrics: React.FC<{ metrics: MetricItem[] }> = ({ metrics }) => {
  const isFourMetrics = metrics.length === 4;
  const shouldReduceMotion = useReducedMotion();

  const renderLabel = (label: string) => {
    if (label === "Corrupted Rows Promoted") {
      return (
        <span className="block leading-tight">
          <span className="block">Corrupted Rows</span>
          <span className="block">Promoted</span>
        </span>
      );
    }
    if (isFourMetrics) {
      const parts = label.split(" ");
      if (parts.length === 2) {
        return (
          <span className="block leading-tight">
            <span className="block">{parts[0]}</span>
            <span className="block">{parts[1]}</span>
          </span>
        );
      }
    }
    return <span className="block leading-tight">{label}</span>;
  };

  return (
    <div
      className={`grid ${
        isFourMetrics ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"
      } gap-y-3 gap-x-1.5 sm:gap-x-2 px-2.5 py-3 sm:px-3 rounded-xl bg-white/[0.02] border border-white/[0.06] mb-6`}
    >
      {metrics.map((m, mIdx) => (
        <motion.div
          key={mIdx}
          whileHover={shouldReduceMotion ? {} : { scale: 1.05, y: -1.5 }}
          transition={{ type: "spring", stiffness: 450, damping: 18 }}
          className="flex flex-col items-center justify-between text-center min-w-0 p-1 rounded-lg hover:bg-white/[0.03] transition-colors cursor-default"
        >
          {/* Label Container: consistent min-height for uniform baseline alignment */}
          <div className="w-full min-h-[28px] sm:min-h-[30px] flex items-center justify-center text-center">
            <div
              className={`${
                isFourMetrics
                  ? "text-[8.5px] sm:text-[9.5px] xl:text-[10px]"
                  : "text-[9.5px] sm:text-[10px]"
              } text-zinc-400 font-mono tracking-tight text-center`}
            >
              {renderLabel(m.label)}
            </div>
          </div>

          {/* Value Container: bold, prominent, identical vertical baseline */}
          <div className="w-full flex items-center justify-center pt-1">
            <div className="text-xs sm:text-sm font-bold text-white tracking-tight">
              {m.value}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

/**
 * Subtle Cursor-Following Interactive Preview Frame
 * Uses lightweight motion values and spring physics (0 React state re-renders on mousemove)
 */
const InteractivePreviewFrame: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  title?: string;
  isExpandable?: boolean;
}> = ({ children, onClick, title, isExpandable = true }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 350, damping: 28 });
  const springY = useSpring(mouseY, { stiffness: 350, damping: 28 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || shouldReduceMotion) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.jump(e.clientX - rect.left);
    mouseY.jump(e.clientY - rect.top);
  };

  return (
    <div
      ref={containerRef}
      onClick={isExpandable ? onClick : undefined}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      data-cursor={isExpandable ? "preview" : undefined}
      className={`group relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-[#06080e] border transition-all duration-300 select-none ${
        isExpandable
          ? "cursor-pointer border-white/[0.08] hover:border-cyan-500/40 hover:shadow-[0_0_25px_rgba(34,211,238,0.08)]"
          : "border-white/[0.08]"
      }`}
      title={isExpandable ? (title || "Click to expand preview") : undefined}
    >
      {/* Underlying Preview Content - reliably constrained and pointer-neutral */}
      <div className="absolute inset-0 w-full h-full flex items-center justify-center select-none pointer-events-none overflow-hidden">
        {children}
      </div>

      {/* Cursor-Following Soft Radial Spotlight */}
      {isExpandable && !shouldReduceMotion && (
        <motion.div
          style={{
            x: springX,
            y: springY,
            translateX: "-50%",
            translateY: "-50%",
          }}
          className="pointer-events-none absolute z-10 w-64 h-64 rounded-full bg-cyan-400/[0.07] blur-2xl transition-opacity duration-300 opacity-0 group-hover:opacity-100"
        />
      )}

      {/* Cursor-Following High-Contrast Contextual Pill Label */}
      {isExpandable && !shouldReduceMotion && (
        <motion.div
          style={{
            x: springX,
            y: springY,
            translateX: "-50%",
            translateY: "-50%",
          }}
          className="pointer-events-none absolute z-20 hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/90 border border-white/20 text-[11px] font-mono font-medium text-white backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.85)] transition-opacity duration-200 opacity-0 group-hover:opacity-100"
        >
          <Maximize2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>View Preview</span>
        </motion.div>
      )}

      {/* Static Fallback for Touch or Reduced Motion */}
      {isExpandable && shouldReduceMotion && (
        <div className="absolute inset-0 z-10 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/75 border border-white/20 text-[11px] font-mono text-zinc-200 backdrop-blur-sm shadow-lg">
            <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Click to expand</span>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Shared Multi-View Carousel / Interactive Tab Switcher:
 * - Used by Customer Segmentation (2s interval), PropFlow (3.5s interval), and 100-App Explorer (3.5s interval)
 * - Preloads any image-backed slides before auto-rotation commences
 * - Pauses on hover and resets timer on manual tab selection
 * - Supports dynamic screenshot replacement per tab via `view.src`, or coded mockup fallback via `renderMockView`
 */
const MultiViewPreviewCarousel: React.FC<{
  title: string;
  views: ProjectPreviewItem[];
  onOpenModal: (item: ModalItem) => void;
  autoRotate?: boolean;
  rotateIntervalMs?: number;
  selectorGridClass?: string;
  renderMockView?: (view: ProjectPreviewItem, isModal?: boolean) => React.ReactNode;
}> = ({
  title,
  views,
  onOpenModal,
  autoRotate = false,
  rotateIntervalMs = 2000,
  selectorGridClass = "grid-cols-3",
  renderMockView,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { margin: "100px" });

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [allPreloaded, setAllPreloaded] = useState(false);
  const interactionTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Preload image-backed views before auto-rotation commences
  useEffect(() => {
    const imageViews = views.filter((v) => Boolean(v.src));
    if (imageViews.length === 0) {
      setAllPreloaded(true);
      return;
    }

    let loadedCount = 0;
    const total = imageViews.length;

    imageViews.forEach((view) => {
      const img = new Image();
      img.src = view.src;
      const onDone = () => {
        loadedCount++;
        if (loadedCount >= total) {
          setAllPreloaded(true);
        }
      };

      if (img.complete) {
        onDone();
      } else {
        img.onload = onDone;
        img.onerror = onDone;
      }
    });
  }, [views]);

  const triggerInteractionPause = () => {
    setIsInteracting(true);
    if (interactionTimerRef.current) {
      clearTimeout(interactionTimerRef.current);
    }
    interactionTimerRef.current = setTimeout(() => {
      setIsInteracting(false);
    }, 6000);
  };

  useEffect(() => {
    return () => {
      if (interactionTimerRef.current) clearTimeout(interactionTimerRef.current);
    };
  }, []);

  // Automatic rotation between tabs at the configured interval when enabled
  useEffect(() => {
    if (
      !autoRotate ||
      !allPreloaded ||
      !isInView ||
      isHovered ||
      isInteracting ||
      shouldReduceMotion
    ) {
      return;
    }

    const timer = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % views.length);
    }, rotateIntervalMs);

    return () => clearInterval(timer);
  }, [
    autoRotate,
    rotateIntervalMs,
    allPreloaded,
    isInView,
    isHovered,
    isInteracting,
    shouldReduceMotion,
    views.length,
  ]);

  const activeView = views[activeIndex] || views[0];

  const slideVariants = {
    enter: (dir: number) => ({
      x: shouldReduceMotion ? "0%" : dir >= 0 ? "100%" : "-100%",
    }),
    center: {
      x: "0%",
    },
    exit: (dir: number) => ({
      x: shouldReduceMotion ? "0%" : dir >= 0 ? "-100%" : "100%",
    }),
  };

  const handleSelectTab = (idx: number) => {
    triggerInteractionPause();
    if (idx === activeIndex) return;
    setDirection(idx > activeIndex ? 1 : -1);
    setActiveIndex(idx);
  };

  return (
    <div
      ref={containerRef}
      className="mb-5"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <InteractivePreviewFrame
        onClick={() => {
          triggerInteractionPause();
          if (activeView.src) {
            onOpenModal({
              title,
              subtitle: activeView.description || activeView.label,
              src: activeView.src,
              alt: activeView.alt || activeView.label || title,
            });
          } else if (renderMockView) {
            onOpenModal({
              title,
              subtitle: activeView.description || activeView.label,
              alt: activeView.alt || activeView.label || title,
              customPreview: renderMockView(activeView, true),
            });
          }
        }}
        title={`Click to view full-size ${activeView.label}`}
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={activeView.id}
            custom={direction}
            variants={slideVariants}
            initial={shouldReduceMotion ? false : "enter"}
            animate="center"
            exit={shouldReduceMotion ? undefined : "exit"}
            transition={{
              x: {
                type: "tween",
                ease: [0.25, 1, 0.5, 1],
                duration: shouldReduceMotion ? 0 : 0.4,
              },
            }}
            className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#06080e] select-none"
          >
            {activeView.src ? (
              <img
                src={activeView.src}
                alt={activeView.alt || activeView.label}
                className="w-full h-full object-contain pointer-events-none"
                draggable={false}
                loading="eager"
              />
            ) : renderMockView ? (
              renderMockView(activeView, false)
            ) : null}
          </motion.div>
        </AnimatePresence>
      </InteractivePreviewFrame>

      {/* 3 Compact Selectors Immediately Below Preview */}
      <div className={`grid ${selectorGridClass} gap-1.5 mt-2.5 h-8`}>
        {views.map((view, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={view.id}
              type="button"
              onClick={() => handleSelectTab(idx)}
              onFocus={() => setIsHovered(true)}
              onBlur={() => setIsHovered(false)}
              className={`px-2 py-1 rounded-lg text-[9.5px] sm:text-[10.5px] font-mono font-medium transition-all text-center truncate border ${
                isActive
                  ? "bg-white/[0.12] text-white border-cyan-400/40 shadow-[0_0_12px_rgba(34,211,238,0.15)]"
                  : "bg-white/[0.03] text-zinc-400 border-white/[0.06] hover:bg-white/[0.06] hover:text-zinc-200"
              }`}
              title={view.label}
            >
              {view.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Customer Segmentation Dashboard Carousel Component:
 * - 3 authentic views: Overview, Customer Segmentation, Promotions
 * - Auto-rotates every 2 seconds (paused on hover / interaction)
 */
const CustomerSegmentationCarousel: React.FC<{
  onOpenModal: (item: ModalItem) => void;
  customViews?: ProjectPreviewItem[];
}> = ({ onOpenModal, customViews }) => {
  const defaultViews = useMemo<ProjectPreviewItem[]>(
    () => [
      {
        id: "overview",
        label: "Overview",
        src: "/projects/customer-segmentation-overview.png",
        alt: "Dunnhumby Customer Segmentation — Executive Overview Dashboard",
        description:
          "Executive Overview Dashboard (Household sales, department volume, campaign reach)",
      },
      {
        id: "segmentation",
        label: "Customer Segmentation",
        src: "/projects/customer-segmentation-segmentation.png",
        alt: "Dunnhumby Customer Segmentation — Category & Segment Insights Dashboard",
        description:
          "Category & Household Segment Insights (Demographics, income brackets, basket sizes)",
      },
      {
        id: "promotional",
        label: "Promotions",
        src: "/projects/customer-segmentation-promotional.png",
        alt: "Dunnhumby Customer Segmentation — Promotional Opportunity & Affinity Diagnostic",
        description:
          "Promotional Opportunity Diagnostic (High-affinity uncampaigned households, lift models)",
      },
    ],
    []
  );

  const rawViews = customViews && customViews.length > 0 ? customViews : defaultViews;
  const views = useMemo(
    () =>
      rawViews.map((v) =>
        v.id === "promotional" && v.label === "Promotional Analysis"
          ? { ...v, label: "Promotions" }
          : v
      ),
    [rawViews]
  );

  return (
    <MultiViewPreviewCarousel
      title="Promotional Opportunity & Customer Segmentation Analysis"
      views={views}
      onOpenModal={onOpenModal}
      autoRotate={true}
      selectorGridClass="grid-cols-[minmax(0,0.75fr)_minmax(0,1.45fr)_minmax(0,0.8fr)]"
    />
  );
};

/**
 * Dark-Mode UI Mockup Preview for PropFlow (Card 1) - Supports 3 interactive tabs
 */
const PropFlowMockPreview: React.FC<{ viewId?: string; isModal?: boolean }> = ({
  viewId = "changes",
  isModal = false,
}) => {
  if (viewId === "discovery") {
    return (
      <div
        className={`w-full h-full bg-[#090b12] text-left flex flex-col justify-between select-none overflow-hidden ${
          isModal ? "p-4 sm:p-6 gap-4" : "p-2.5 sm:p-3 gap-2"
        }`}
      >
        <div
          className={`flex items-center justify-between border-b border-white/[0.08] shrink-0 ${
            isModal ? "pb-3" : "pb-1.5"
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10">
              <Sparkles className={`${isModal ? "w-3.5 h-3.5" : "w-2.5 h-2.5"} text-cyan-400`} />
              <span className={`${isModal ? "text-xs" : "text-[9px] sm:text-[10px]"} font-semibold text-white tracking-tight`}>
                PropFlow
              </span>
            </div>
            <span
              className={`${
                isModal ? "text-[11px] px-2 py-0.5" : "text-[7.5px] sm:text-[8.5px] px-1.5 py-0.5"
              } font-mono rounded bg-white/[0.05] text-zinc-300 border border-white/10 truncate`}
            >
              Discovery Ingestion
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full font-mono font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 shrink-0 ${
              isModal ? "text-xs px-3 py-1" : "text-[8px] sm:text-[9px] px-2 py-0.5"
            }`}
          >
            Notes Parsed
          </span>
        </div>

        <div className={`grid grid-cols-12 flex-1 min-h-0 ${isModal ? "gap-4" : "gap-2"}`}>
          <div
            className={`col-span-7 rounded-lg bg-white/[0.025] border border-white/[0.07] flex flex-col justify-between overflow-hidden ${
              isModal ? "p-4" : "p-2"
            }`}
          >
            <div>
              <div className={`${isModal ? "text-xs mb-2" : "text-[8px] sm:text-[8.5px] mb-1"} font-mono uppercase tracking-wider text-zinc-400`}>
                Raw Client Call Transcript
              </div>
              <div className={`rounded bg-black/40 border border-white/[0.06] ${isModal ? "p-3 space-y-2" : "p-1.5 space-y-1"}`}>
                <p className={`${isModal ? "text-xs leading-relaxed" : "text-[7.5px] sm:text-[8.5px] leading-snug"} text-zinc-200`}>
                  “We have 12 ops teams needing automated onboarding, SSO before Q2, and weekly Phase 2 rollout milestones.”
                </p>
                <p className={`${isModal ? "text-xs leading-relaxed" : "text-[7.5px] sm:text-[8px] leading-snug"} text-zinc-400 hidden sm:block`}>
                  “Target fixed budget around $25K with zero manual handoffs.”
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className={`${isModal ? "text-[11px]" : "text-[7.5px]"} font-mono text-zinc-500`}>
                Call Duration: 34m
              </span>
              <span className={`${isModal ? "text-[11px]" : "text-[7.5px]"} font-mono text-cyan-300`}>
                Synced to Claude MCP
              </span>
            </div>
          </div>

          <div
            className={`col-span-5 rounded-lg bg-cyan-500/[0.04] border border-cyan-400/20 flex flex-col justify-between overflow-hidden ${
              isModal ? "p-4" : "p-2"
            }`}
          >
            <div>
              <div className={`${isModal ? "text-xs mb-2" : "text-[8px] sm:text-[8.5px] mb-1.5"} font-mono uppercase tracking-wide text-cyan-300 font-semibold`}>
                Extracted Scope Tags
              </div>
              <div className="flex flex-wrap gap-1">
                {["12 Teams", "SSO Required", "Q2 Launch", "Weekly Sprints", "~$25K Cap"].map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-full font-mono bg-white/[0.05] text-zinc-200 border border-white/10 ${
                      isModal ? "text-[11px] px-2.5 py-1" : "text-[7px] sm:text-[7.5px] px-1.5 py-0.5"
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <span
              className={`w-full text-center rounded bg-white text-zinc-950 font-semibold ${
                isModal ? "text-xs py-1.5 px-3" : "text-[7.5px] sm:text-[8px] py-1 px-1.5"
              }`}
            >
              Generate Proposal
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (viewId === "proposal") {
    return (
      <div
        className={`w-full h-full bg-[#090b12] text-left flex flex-col justify-between select-none overflow-hidden ${
          isModal ? "p-4 sm:p-6 gap-4" : "p-2.5 sm:p-3 gap-2"
        }`}
      >
        <div
          className={`flex items-center justify-between border-b border-white/[0.08] shrink-0 ${
            isModal ? "pb-3" : "pb-1.5"
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10">
              <Sparkles className={`${isModal ? "w-3.5 h-3.5" : "w-2.5 h-2.5"} text-cyan-400`} />
              <span className={`${isModal ? "text-xs" : "text-[9px] sm:text-[10px]"} font-semibold text-white tracking-tight`}>
                PropFlow
              </span>
            </div>
            <span
              className={`${
                isModal ? "text-[11px] px-2 py-0.5" : "text-[7.5px] sm:text-[8.5px] px-1.5 py-0.5"
              } font-mono rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 truncate`}
            >
              Claude MCP · Synced
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full font-mono font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-400/35 shrink-0 ${
              isModal ? "text-xs px-3 py-1" : "text-[8px] sm:text-[9px] px-2 py-0.5"
            }`}
          >
            Proposal v2.1
          </span>
        </div>

        <div
          className={`flex-1 min-h-0 rounded-lg bg-white/[0.025] border border-white/[0.07] flex flex-col justify-between overflow-hidden ${
            isModal ? "p-4" : "p-2"
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className={`${isModal ? "text-sm" : "text-[9px] sm:text-[10px]"} font-semibold text-white truncate`}>
              Acme Corp · Structured B2B Deliverables & Pricing
            </span>
            <span className={`${isModal ? "text-xs" : "text-[7.5px]"} font-mono text-zinc-400 shrink-0`}>
              6 Weeks
            </span>
          </div>

          <div className={isModal ? "space-y-2" : "space-y-1"}>
            {[
              { step: "01", label: "Discovery & Supabase Schema", timeline: "Wk 1–2", price: "$6,500" },
              { step: "02", label: "MCP Workflow & SSO Rollout", timeline: "Wk 3–5", price: "$12,000" },
              { step: "03", label: "QA, Load Test & Handoff", timeline: "Wk 6", price: "$6,000" },
            ].map((row) => (
              <div
                key={row.step}
                className={`grid grid-cols-12 items-center rounded bg-white/[0.03] border border-white/[0.05] ${
                  isModal ? "px-3 py-2" : "px-2 py-1"
                }`}
              >
                <div className="col-span-7 flex items-center gap-1.5 min-w-0">
                  <span className={`${isModal ? "text-[11px]" : "text-[7.5px]"} font-mono text-cyan-400 shrink-0`}>
                    {row.step}
                  </span>
                  <span className={`${isModal ? "text-xs" : "text-[8px] sm:text-[9px]"} text-zinc-200 truncate`}>
                    {row.label}
                  </span>
                </div>
                <span className={`col-span-3 text-center font-mono text-zinc-400 ${isModal ? "text-[11px]" : "text-[7.5px]"}`}>
                  {row.timeline}
                </span>
                <span className={`col-span-2 text-right font-mono text-zinc-200 ${isModal ? "text-xs" : "text-[8px] sm:text-[8.5px]"}`}>
                  {row.price}
                </span>
              </div>
            ))}
          </div>

          <div className={`flex items-center justify-between border-t border-white/[0.06] ${isModal ? "pt-2.5 mt-2" : "pt-1 mt-1"}`}>
            <span className={`${isModal ? "text-xs" : "text-[8px]"} font-mono text-zinc-400`}>
              Fixed Scope Total · Supabase Persisted
            </span>
            <span className={`${isModal ? "text-sm" : "text-[9.5px] sm:text-[10.5px]"} font-bold text-white font-mono`}>
              $24,500
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Default: Tab 3 ("changes" / Request Changes)
  return (
    <div
      className={`w-full h-full bg-[#090b12] text-left flex flex-col justify-between select-none overflow-hidden ${
        isModal ? "p-4 sm:p-6 gap-4" : "p-2.5 sm:p-3 gap-2"
      }`}
    >
      {/* Top App Bar */}
      <div
        className={`flex items-center justify-between border-b border-white/[0.08] shrink-0 ${
          isModal ? "pb-3" : "pb-1.5"
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10">
            <Sparkles className={`${isModal ? "w-3.5 h-3.5" : "w-2.5 h-2.5"} text-cyan-400`} />
            <span className={`${isModal ? "text-xs" : "text-[9px] sm:text-[10px]"} font-semibold text-white tracking-tight`}>
              PropFlow
            </span>
          </div>
          <span
            className={`${
              isModal ? "text-[11px] px-2 py-0.5" : "text-[7.5px] sm:text-[8.5px] px-1.5 py-0.5"
            } font-mono rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 truncate`}
          >
            Claude MCP · Synced
          </span>
        </div>

        {/* Highlighted Client Negotiation Status Badge */}
        <span
          className={`inline-flex items-center gap-1 rounded-full font-mono font-medium bg-amber-500/15 text-amber-300 border border-amber-400/35 shrink-0 ${
            isModal ? "text-xs px-3 py-1" : "text-[8px] sm:text-[9px] px-2 py-0.5"
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          Request Changes
        </span>
      </div>

      {/* Main Split Workspace */}
      <div className={`grid grid-cols-12 flex-1 min-h-0 ${isModal ? "gap-4" : "gap-2"}`}>
        {/* Left: Section Revision Status */}
        <div
          className={`col-span-7 rounded-lg bg-white/[0.025] border border-white/[0.07] flex flex-col justify-between overflow-hidden ${
            isModal ? "p-4" : "p-2"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className={`${isModal ? "text-sm" : "text-[9px] sm:text-[10px]"} font-semibold text-white truncate`}>
                B2B Scope · Acme Corp
              </span>
              <span className={`${isModal ? "text-xs" : "text-[8px]"} font-mono text-zinc-400 shrink-0`}>
                Round 2
              </span>
            </div>
            <p className={`${isModal ? "text-xs mb-3" : "text-[7.5px] sm:text-[8px] mb-1.5"} text-zinc-400 truncate`}>
              Section-level client sign-off tracker
            </p>

            <div className={isModal ? "space-y-2" : "space-y-1"}>
              {[
                { step: "01", label: "Discovery & Schema", status: "Approved", tone: "emerald" },
                { step: "02", label: "Workflow & SSO", status: "Revise", tone: "amber" },
                { step: "03", label: "QA & Handoff", status: "Approved", tone: "emerald" },
              ].map((row) => (
                <div
                  key={row.step}
                  className={`flex items-center justify-between rounded bg-white/[0.03] border border-white/[0.05] ${
                    isModal ? "px-3 py-2" : "px-1.5 py-1"
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`${isModal ? "text-[11px]" : "text-[7.5px]"} font-mono text-cyan-400 shrink-0`}>
                      {row.step}
                    </span>
                    <span className={`${isModal ? "text-xs" : "text-[8px] sm:text-[8.5px]"} text-zinc-200 truncate`}>
                      {row.label}
                    </span>
                  </div>
                  <span
                    className={`rounded-full font-mono border shrink-0 ml-1 ${
                      row.tone === "amber"
                        ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                        : "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                    } ${isModal ? "text-[11px] px-2 py-0.5" : "text-[7px] px-1.5 py-px"}`}
                  >
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`flex items-center justify-between border-t border-white/[0.06] ${
              isModal ? "pt-2.5 mt-2" : "pt-1 mt-1"
            }`}
          >
            <span className={`${isModal ? "text-xs" : "text-[8px]"} font-mono text-zinc-400`}>
              Revision Scope
            </span>
            <span className={`${isModal ? "text-sm" : "text-[9.5px] sm:text-[10px]"} font-bold text-white font-mono`}>
              $24,500
            </span>
          </div>
        </div>

        {/* Right: Client Negotiation Panel */}
        <div
          className={`col-span-5 rounded-lg bg-amber-500/[0.04] border border-amber-400/20 flex flex-col justify-between overflow-hidden ${
            isModal ? "p-4" : "p-2"
          }`}
        >
          <div className={isModal ? "space-y-3" : "space-y-1.5"}>
            <div className="flex items-center gap-1 text-amber-300">
              <MessageSquare className={`${isModal ? "w-3.5 h-3.5" : "w-2.5 h-2.5"} shrink-0`} />
              <span className={`${isModal ? "text-xs" : "text-[8px] sm:text-[8.5px]"} font-mono uppercase tracking-wide font-semibold truncate`}>
                Client Review
              </span>
            </div>

            <div className={`rounded bg-black/40 border border-white/[0.06] ${isModal ? "p-3" : "p-1.5"}`}>
              <p className={`${isModal ? "text-xs leading-relaxed" : "text-[7.5px] sm:text-[8px] leading-snug"} text-zinc-200`}>
                “Can we split Phase 2 into weekly milestones and include SSO?”
              </p>
              <div className={`${isModal ? "text-[11px] mt-2" : "text-[7px] mt-1"} font-mono text-zinc-500`}>
                Section 02 · Status: Active
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-1 pt-1">
            <span
              className={`w-full text-center rounded bg-white text-zinc-950 font-semibold ${
                isModal ? "text-xs py-1.5 px-3" : "text-[7.5px] sm:text-[8px] py-1 px-1.5"
              }`}
            >
              Update via MCP
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Dark-Mode UI Mockup Preview for 100-App API & MCP Readiness Explorer (Card 2) - Supports 3 interactive tabs
 */
const AppExplorerMockPreview: React.FC<{ viewId?: string; isModal?: boolean }> = ({
  viewId = "matrix",
  isModal = false,
}) => {
  if (viewId === "filters") {
    const filteredApps = [
      { app: "GitHub", auth: "OAuth 2.0", webhook: "Events + Webhooks", score: "98" },
      { app: "Slack", auth: "OAuth 2.0", webhook: "Events API", score: "95" },
      { app: "Linear", auth: "OAuth 2.0", webhook: "GraphQL Hooks", score: "94" },
      { app: "Stripe", auth: "OAuth 2.0", webhook: "Signed Hooks", score: "92" },
    ];

    return (
      <div
        className={`w-full h-full bg-[#090b12] text-left flex flex-col justify-between select-none overflow-hidden ${
          isModal ? "p-4 sm:p-6 gap-3.5" : "p-2 sm:p-2.5 gap-1"
        }`}
      >
        <div className="flex items-center justify-between gap-1.5 shrink-0 flex-wrap">
          <div className="flex items-center gap-1 flex-wrap">
            <span
              className={`rounded-full font-mono bg-blue-500/15 text-blue-300 border border-blue-400/35 ${
                isModal ? "text-[11px] px-2.5 py-0.5" : "text-[7.5px] px-1.5 py-0.5"
              }`}
            >
              ✓ Auth: OAuth 2.0
            </span>
            <span
              className={`rounded-full font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-400/35 ${
                isModal ? "text-[11px] px-2.5 py-0.5" : "text-[7.5px] px-1.5 py-0.5"
              }`}
            >
              ✓ Webhooks: Yes
            </span>
          </div>
          <span className={`${isModal ? "text-[11px]" : "text-[7.5px]"} font-mono text-emerald-300`}>
            38 Matched Tools
          </span>
        </div>

        <div className="flex-1 min-h-0 rounded-lg border border-white/[0.07] bg-white/[0.015] overflow-hidden flex flex-col">
          <div
            className={`grid grid-cols-12 items-center border-b border-white/[0.07] bg-white/[0.03] font-mono uppercase text-zinc-400 shrink-0 ${
              isModal ? "px-3.5 py-2 text-[11px]" : "px-2 py-0.5 text-[7px] sm:text-[7.5px]"
            }`}
          >
            <span className="col-span-3">SaaS Tool</span>
            <span className="col-span-3">Auth</span>
            <span className="col-span-4">Webhook Support</span>
            <span className="col-span-2 text-right">Score</span>
          </div>
          <div className="flex-1 min-h-0 flex flex-col justify-evenly divide-y divide-white/[0.05]">
            {filteredApps.map((item) => (
              <div
                key={item.app}
                className={`grid grid-cols-12 items-center ${
                  isModal ? "px-3.5 py-2" : "px-2 py-0.5"
                }`}
              >
                <span className={`col-span-3 font-semibold text-white truncate ${isModal ? "text-xs" : "text-[8px] sm:text-[9px]"}`}>
                  {item.app}
                </span>
                <span className="col-span-3 pr-1">
                  <span
                    className={`inline-block rounded font-mono bg-blue-500/10 text-blue-300 border border-blue-500/20 ${
                      isModal ? "text-[11px] px-2 py-0.5" : "text-[7px] sm:text-[7.5px] px-1 py-px"
                    }`}
                  >
                    {item.auth}
                  </span>
                </span>
                <span className={`col-span-4 font-mono text-zinc-300 truncate ${isModal ? "text-[11px]" : "text-[7.5px] sm:text-[8px]"}`}>
                  {item.webhook}
                </span>
                <span className="col-span-2 text-right font-mono font-semibold text-emerald-300 text-[8px] sm:text-[9px]">
                  {item.score}/100
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-zinc-500 font-mono shrink-0">
          <span className={isModal ? "text-[11px]" : "text-[7.5px]"}>
            Buildability Rubric · Filtered Cohort
          </span>
          <span className={isModal ? "text-[11px] text-zinc-400" : "text-[7.5px] text-zinc-400"}>
            Zero-Setup Filter
          </span>
        </div>
      </div>
    );
  }

  if (viewId === "detail") {
    return (
      <div
        className={`w-full h-full bg-[#090b12] text-left flex flex-col justify-between select-none overflow-hidden ${
          isModal ? "p-4 sm:p-6 gap-3.5" : "p-2.5 sm:p-3 gap-1.5"
        }`}
      >
        <div className={`flex items-center justify-between border-b border-white/[0.08] shrink-0 ${isModal ? "pb-3" : "pb-1.5"}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className={`${isModal ? "text-sm" : "text-[9.5px] sm:text-[10.5px]"} font-semibold text-white truncate`}>
              Linear · Single-App Audit
            </span>
            <span className={`rounded font-mono bg-blue-500/10 text-blue-300 border border-blue-500/20 ${isModal ? "text-[11px] px-2 py-0.5" : "text-[7.5px] px-1.5 py-px"}`}>
              OAuth 2.0
            </span>
          </div>
          <span className={`rounded-full font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0 ${isModal ? "text-xs px-3 py-0.5" : "text-[8px] px-2 py-0.5"}`}>
            MCP Score: 94/100
          </span>
        </div>

        <div className={`grid grid-cols-3 shrink-0 ${isModal ? "gap-3" : "gap-1.5"}`}>
          {[
            { label: "Endpoints", val: "42 / 45 Ops", sub: "GraphQL Typed" },
            { label: "Auth Blockers", val: "None", sub: "Standard PKCE" },
            { label: "Webhooks", val: "Supported", sub: "Real-Time Events" },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-lg bg-white/[0.03] border border-white/[0.07] ${isModal ? "p-3" : "p-1.5"}`}
            >
              <div className={`${isModal ? "text-[11px]" : "text-[7px]"} font-mono uppercase text-zinc-400 truncate`}>
                {stat.label}
              </div>
              <div className={`${isModal ? "text-sm mt-1" : "text-[8.5px] sm:text-[9.5px] mt-0.5"} font-bold text-white truncate`}>
                {stat.val}
              </div>
              <div className={`${isModal ? "text-[11px]" : "text-[7px]"} font-mono text-cyan-300/80 truncate`}>
                {stat.sub}
              </div>
            </div>
          ))}
        </div>

        <div className={`flex-1 min-h-0 rounded-lg bg-white/[0.02] border border-white/[0.06] flex flex-col justify-center ${isModal ? "p-3.5" : "p-2"}`}>
          <div className={`${isModal ? "text-[11px] mb-1" : "text-[7px] mb-0.5"} font-mono uppercase text-zinc-400`}>
            Integration Feasibility Notes
          </div>
          <p className={`${isModal ? "text-xs leading-relaxed" : "text-[7.5px] sm:text-[8.5px] leading-snug"} text-zinc-200`}>
            Introspectable GraphQL schema, granular issue/team mutations, and scoped OAuth 2.0 tokens allow deterministic MCP server generation with zero manual polling.
          </p>
        </div>
      </div>
    );
  }

  // Default: Tab 1 ("matrix" / Ecosystem Matrix)
  const rows = [
    { app: "GitHub", auth: "OAuth 2.0", api: "REST + GraphQL", mcp: "MCP Ready", mcpTone: "emerald" },
    { app: "Slack", auth: "OAuth 2.0", api: "Web API + Events", mcp: "MCP Ready", mcpTone: "emerald" },
    { app: "Linear", auth: "OAuth 2.0", api: "GraphQL", mcp: "MCP Ready", mcpTone: "emerald" },
    { app: "Salesforce", auth: "OAuth + Scopes", api: "REST + Bulk", mcp: "Scoped Auth", mcpTone: "amber" },
  ];

  return (
    <div
      className={`w-full h-full bg-[#090b12] text-left flex flex-col justify-between select-none overflow-hidden ${
        isModal ? "p-4 sm:p-6 gap-3.5" : "p-2 sm:p-2.5 gap-1"
      }`}
    >
      {/* Top Search & Filter Strip */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div
          className={`flex items-center gap-1.5 flex-1 min-w-0 rounded-md bg-white/[0.04] border border-white/10 ${
            isModal ? "px-3 py-1.5" : "px-2 py-0.5"
          }`}
        >
          <Search className={`${isModal ? "w-3.5 h-3.5" : "w-2.5 h-2.5"} text-zinc-400 shrink-0`} />
          <span className={`${isModal ? "text-xs" : "text-[8px] sm:text-[8.5px]"} font-mono text-zinc-400 truncate`}>
            Filter 100 SaaS platforms...
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span
            className={`rounded font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 ${
              isModal ? "text-[11px] px-2.5 py-1" : "text-[7.5px] px-1.5 py-0.5"
            }`}
          >
            All (100)
          </span>
          <span
            className={`rounded font-mono bg-white/[0.04] text-zinc-300 border border-white/10 hidden sm:inline-block ${
              isModal ? "text-[11px] px-2.5 py-1" : "text-[7.5px] px-1.5 py-0.5"
            }`}
          >
            MCP Ready
          </span>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="flex-1 min-h-0 rounded-lg border border-white/[0.07] bg-white/[0.015] overflow-hidden flex flex-col">
        {/* Table Header */}
        <div
          className={`grid grid-cols-12 items-center border-b border-white/[0.07] bg-white/[0.03] font-mono uppercase text-zinc-400 shrink-0 ${
            isModal ? "px-3.5 py-2 text-[11px]" : "px-2 py-0.5 text-[7px] sm:text-[7.5px]"
          }`}
        >
          <span className="col-span-3">SaaS Tool</span>
          <span className="col-span-3">Auth Type</span>
          <span className="col-span-3">API Surface</span>
          <span className="col-span-3 text-right">MCP Readiness</span>
        </div>

        {/* Rows */}
        <div className="flex-1 min-h-0 flex flex-col justify-evenly divide-y divide-white/[0.05]">
          {rows.map((r) => (
            <div
              key={r.app}
              className={`grid grid-cols-12 items-center ${
                isModal ? "px-3.5 py-2" : "px-2 py-0.5"
              }`}
            >
              <span className={`col-span-3 font-semibold text-white truncate ${isModal ? "text-xs" : "text-[8px] sm:text-[9px]"}`}>
                {r.app}
              </span>
              <span className="col-span-3 pr-1">
                <span
                  className={`inline-block rounded font-mono bg-blue-500/10 text-blue-300 border border-blue-500/20 truncate max-w-full ${
                    isModal ? "text-[11px] px-2 py-0.5" : "text-[7px] sm:text-[7.5px] px-1 py-px"
                  }`}
                >
                  {r.auth}
                </span>
              </span>
              <span className={`col-span-3 font-mono text-zinc-300 truncate ${isModal ? "text-[11px]" : "text-[7.5px] sm:text-[8px]"}`}>
                {r.api}
              </span>
              <span className="col-span-3 text-right">
                <span
                  className={`inline-block rounded-full font-mono border ${
                    r.mcpTone === "emerald"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                  } ${isModal ? "text-[11px] px-2.5 py-0.5" : "text-[7px] sm:text-[7.5px] px-1.5 py-px"}`}
                >
                  {r.mcp}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Status */}
      <div className="flex items-center justify-between text-zinc-500 font-mono shrink-0">
        <span className={isModal ? "text-[11px]" : "text-[7.5px]"}>
          3 Evaluation Dimensions · Rubric Scored
        </span>
        <span className={isModal ? "text-[11px] text-zinc-400" : "text-[7.5px] text-zinc-400"}>
          Vercel Explorer
        </span>
      </div>
    </div>
  );
};

/**
 * Visual Preview Renderer for Project Cards:
 * Supports dynamic admin preview configurations, multi-view tab switchers, and default fallbacks.
 */
const ProjectVisualPreview: React.FC<{
  project: Project;
  onOpenModal: (item: ModalItem) => void;
}> = ({ project, onOpenModal }) => {
  const preview = project.preview;

  // 1A. Customer Segmentation Carousel (2s auto-rotate)
  if (project.id === "dunnhumby-promotional-analytics") {
    return (
      <CustomerSegmentationCarousel
        onOpenModal={onOpenModal}
        customViews={preview?.views}
      />
    );
  }

  // 1B. PropFlow Interactive Multi-View Tabs (Discovery Notes | Generated Proposal | Request Changes)
  if (project.id === "propflow") {
    const defaultPropFlowViews: ProjectPreviewItem[] = [
      {
        id: "discovery",
        label: "Discovery Notes",
        src: "",
        alt: "PropFlow Discovery Notes Ingestion UI Preview",
        description: "Raw unstructured client discovery call notes with extracted scope tags",
      },
      {
        id: "proposal",
        label: "Generated Proposal",
        src: "",
        alt: "PropFlow Generated B2B Proposal UI Preview",
        description: "Structured B2B proposal deliverables, timeline, and pricing synced via Claude MCP",
      },
      {
        id: "changes",
        label: "Request Changes",
        src: "",
        alt: "PropFlow Request Changes Client Negotiation UI Preview",
        description: "Interactive client negotiation view showing section comments and revision status",
      },
    ];
    const views =
      preview?.views && preview.views.length > 0 ? preview.views : defaultPropFlowViews;

    return (
      <MultiViewPreviewCarousel
        title={project.title}
        views={views}
        onOpenModal={onOpenModal}
        autoRotate={true}
        rotateIntervalMs={3500}
        selectorGridClass="grid-cols-[minmax(0,0.95fr)_minmax(0,1.1fr)_minmax(0,0.95fr)]"
        renderMockView={(view, isModal) => (
          <PropFlowMockPreview viewId={view.id} isModal={isModal} />
        )}
      />
    );
  }

  // 1C. 100-App API & MCP Readiness Explorer Multi-View Tabs
  if (project.id === "composio-app-research") {
    const defaultExplorerViews: ProjectPreviewItem[] = [
      {
        id: "matrix",
        label: "Ecosystem Matrix",
        src: "",
        alt: "100-App Ecosystem Matrix UI Preview",
        description: "Searchable table of SaaS apps with Auth Type and MCP Readiness badges",
      },
      {
        id: "filters",
        label: "Auth & API Filters",
        src: "",
        alt: "100-App Auth and API Filters UI Preview",
        description: "Filtered view isolating OAuth 2.0 + Webhook-supported tools with buildability scores",
      },
      {
        id: "detail",
        label: "MCP Audit Detail",
        src: "",
        alt: "100-App Single-App MCP Audit Detail UI Preview",
        description: "Single-app breakdown card showing endpoint coverage, auth blockers, and integration notes",
      },
    ];
    const views =
      preview?.views && preview.views.length > 0 ? preview.views : defaultExplorerViews;

    return (
      <MultiViewPreviewCarousel
        title={project.title}
        views={views}
        onOpenModal={onOpenModal}
        autoRotate={true}
        rotateIntervalMs={3500}
        selectorGridClass="grid-cols-[minmax(0,0.98fr)_minmax(0,1.06fr)_minmax(0,0.96fr)]"
        renderMockView={(view, isModal) => (
          <AppExplorerMockPreview viewId={view.id} isModal={isModal} />
        )}
      />
    );
  }

  // 1D. Generic Custom Carousel (any newly added admin carousel project)
  if (preview?.type === "carousel" && preview.views && preview.views.length > 0) {
    return (
      <MultiViewPreviewCarousel
        title={project.title}
        views={preview.views}
        onOpenModal={onOpenModal}
        autoRotate={false}
      />
    );
  }

  // 2. Explicit preview object from Admin CMS (whenever an image/GIF/video asset URL is set)
  if (preview?.src) {
    const isVideo = preview.type === "video";
    const isGif = preview.type === "gif";
    return (
      <div className="mb-5">
        <InteractivePreviewFrame
          onClick={() =>
            onOpenModal({
              title: project.title,
              subtitle: project.tagline,
              src: preview.src!,
              alt: preview.alt || project.title,
              isGif,
            })
          }
          isExpandable={preview.isExpandable !== false}
          title={`Click to view full-size ${project.title}`}
        >
          {isVideo ? (
            <video
              src={preview.src}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-contain pointer-events-none select-none"
            />
          ) : (
            <img
              src={preview.src}
              alt={preview.alt || project.title}
              className="w-full h-full object-contain pointer-events-none select-none"
              draggable={false}
              loading="eager"
            />
          )}
        </InteractivePreviewFrame>
      </div>
    );
  }

  // 3. Default Fallbacks for static/gif projects if preview is omitted:
  if (project.id === "gst-anomaly-detection") {
    return (
      <div className="mb-5">
        <InteractivePreviewFrame
          onClick={() =>
            onOpenModal({
              title: "GST Invoice Anomaly Detection & Vendor Risk Scoring",
              subtitle: "Forensic Tableau Drill-Down Dashboard (50K+ Invoices, 32 High-Risk Vendors, AI Narratives)",
              src: "/projects/gst-invoice-anomaly-dashboard.png",
              alt: "GST Invoice Anomaly Detection Forensic Tableau Dashboard",
            })
          }
          title="Click to view full-size dashboard"
        >
          <img
            src="/projects/gst-invoice-anomaly-dashboard.png"
            alt="GST Invoice Anomaly Detection Forensic Tableau Dashboard"
            className="w-full h-full object-contain pointer-events-none select-none"
            draggable={false}
            loading="eager"
          />
        </InteractivePreviewFrame>
      </div>
    );
  }

  if (project.id === "ewaybill-data-reliability") {
    return (
      <div className="mb-5">
        <InteractivePreviewFrame
          onClick={() =>
            onOpenModal({
              title: "E-Way Bill Data Reliability & Reconciliation Pipeline",
              subtitle: "End-to-end Architecture: Ingestion, Validation, Reconciliation, and Reliability Gate",
              src: "/projects/ewaybill-architecture-pipeline.jpg",
              alt: "E-Way Bill Data Reliability Pipeline Architecture Diagram",
            })
          }
          title="Click to view full-size architecture diagram"
        >
          <img
            src="/projects/ewaybill-architecture-pipeline.jpg"
            alt="E-Way Bill Data Reliability Pipeline Architecture Diagram"
            className="w-full h-full object-contain pointer-events-none select-none"
            draggable={false}
            loading="eager"
          />
        </InteractivePreviewFrame>
      </div>
    );
  }

  if (project.id === "payment-status-recovery") {
    return (
      <div className="mb-5">
        <InteractivePreviewFrame
          onClick={() =>
            onOpenModal({
              title: "Payment Status Recovery",
              subtitle: "UPI Transaction Uncertainty Engine Walkthrough",
              src: "/Payment%20Status%20Recovery%20Walkthrough.gif",
              alt: "Payment Status Recovery Walkthrough Interface Animation",
              isGif: true,
            })
          }
          title="Click to view full-size walkthrough"
        >
          <img
            src="/Payment%20Status%20Recovery%20Walkthrough.gif"
            alt="Payment Status Recovery Walkthrough Interface Animation"
            className="w-full h-full object-contain pointer-events-none select-none"
            draggable={false}
            loading="eager"
          />
        </InteractivePreviewFrame>
      </div>
    );
  }

  return null;
};

/**
 * Lightbox Modal for Full-Size Asset Viewing
 * Uses createPortal to escape transformed parent stacking contexts and center properly in viewport
 */
const ImageLightboxModal: React.FC<{
  item: ModalItem | null;
  onClose: () => void;
}> = ({ item, onClose }) => {
  const shouldReduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!item) return;

    // Prevent background scrolling while modal is open, with scrollbar width compensation
    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
    };
  }, [item, onClose]);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div
          key="project-lightbox-backdrop"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 lg:p-8 cursor-zoom-out overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          <motion.div
            key="project-lightbox-dialog"
            initial={shouldReduceMotion ? false : { scale: 0.95, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { scale: 0.95, opacity: 0, y: 8 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full max-h-[92vh] my-auto bg-[#090b12] border border-white/15 rounded-2xl overflow-hidden shadow-[0_25px_70px_rgba(0,0,0,0.85)] flex flex-col cursor-default"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-white/[0.08] bg-white/[0.02] shrink-0">
              <div className="min-w-0 pr-4">
                <h3 className="text-sm sm:text-base font-semibold text-white tracking-tight truncate">
                  {item.title}
                </h3>
                {item.subtitle && (
                  <p className="text-xs text-zinc-400 font-mono truncate mt-0.5">
                    {item.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                aria-label="Close image preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Image Viewport */}
            <div className="relative w-full flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 bg-black/75 overflow-auto">
              {item.customPreview ? (
                <div className="w-full max-w-4xl aspect-[16/9] rounded-xl overflow-hidden border border-white/10 shadow-2xl">
                  {item.customPreview}
                </div>
              ) : (
                <img
                  src={item.src}
                  alt={item.alt}
                  className="max-h-[74vh] w-auto max-w-full object-contain rounded-lg shadow-xl"
                />
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-4 py-2 border-t border-white/[0.06] bg-white/[0.02] flex items-center justify-between text-[11px] text-zinc-400 font-mono shrink-0">
              <span>
                {item.isGif
                  ? "Looping Walkthrough Preview"
                  : item.customPreview
                  ? "Interactive UI Preview"
                  : "High-Resolution Preview"}
              </span>
              <span className="hidden sm:inline">Press Esc or click outside to dismiss</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

const ProjectCard: React.FC<{
  project: Project;
  idx: number;
  onOpenModal: (item: ModalItem) => void;
}> = ({ project, idx, onOpenModal }) => {
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = {
    initial: shouldReduceMotion ? false : { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "20px" },
    transition: { duration: 0.45, delay: 0.08 + idx * 0.08, ease: "easeOut" as const },
  };

  return (
    <motion.article
      {...fadeUp}
      whileHover={shouldReduceMotion ? {} : { y: -6, scale: 1.008 }}
      transition={{ type: "spring", stiffness: 350, damping: 25 }}
      className="clean-card rounded-2xl p-6 sm:p-7 border border-white/[0.08] flex flex-col justify-between"
    >
      <div>
        {/* Category & Badge */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <motion.span
            whileHover={shouldReduceMotion ? {} : { scale: 1.05, y: -1 }}
            transition={{ type: "spring", stiffness: 450, damping: 18 }}
            className="text-[11px] font-mono font-medium px-2.5 py-1 rounded-full bg-white/[0.05] text-zinc-300 border border-white/10 inline-block cursor-default"
          >
            {project.category}
          </motion.span>
          <span className="text-[10px] font-mono text-zinc-400">
            {project.targetRoleRelevance[0]}
          </span>
        </div>

        {/* Title & Tagline */}
        <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-2">
          {project.title}
        </h3>
        <p className="text-xs font-medium text-zinc-400 mb-4 leading-relaxed">
          {project.tagline}
        </p>

        {/* Visual Preview Area */}
        <ProjectVisualPreview project={project} onOpenModal={onOpenModal} />

        {/* Description */}
        <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mb-6">
          {project.description}
        </p>

        {/* Metrics Strip */}
        <ProjectMetrics metrics={project.metrics} />

        {/* Key Outcomes / Architecture Highlights */}
        <div className="mb-6">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-2.5 flex items-center gap-1.5">
            <Layers className="w-3 h-3 text-zinc-400" />
            <span>Key Outcomes</span>
          </div>
          <ul className="space-y-1.5">
            {project.architectureHighlights.slice(0, 4).map((h, hIdx) => (
              <li key={hIdx} className="text-xs text-zinc-400 flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                <span className="leading-snug">{h}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Technology Tags with Bouncy Hover Pop */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {project.tags.map((tag) => (
            <motion.span
              key={tag}
              whileHover={shouldReduceMotion ? {} : { scale: 1.08, y: -1.5 }}
              transition={{ type: "spring", stiffness: 450, damping: 16 }}
              className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.03] text-zinc-400 border border-white/10 hover:border-white/30 hover:text-zinc-200 transition-colors inline-block cursor-default"
            >
              {tag}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Action Buttons: Only show links that actually exist */}
      <div className="pt-4 border-t border-white/[0.07] flex flex-wrap items-center gap-2 mt-auto">
        {project.liveUrl && (
          <motion.a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="project"
            whileHover={shouldReduceMotion ? {} : { scale: 1.04, y: -1.5 }}
            whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
            transition={{ type: "spring", stiffness: 450, damping: 20 }}
            className="pill-button pill-button-primary text-xs py-1.5 px-3"
            title="View Live Demo"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Live Demo</span>
            <ArrowUpRight className="w-3 h-3" />
          </motion.a>
        )}

        {project.tableauUrl && (
          <motion.a
            href={project.tableauUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="project"
            whileHover={shouldReduceMotion ? {} : { scale: 1.04, y: -1.5 }}
            whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
            transition={{ type: "spring", stiffness: 450, damping: 20 }}
            className="pill-button pill-button-primary text-xs py-1.5 px-3"
            title="View live Tableau Dashboard"
          >
            <TableauIcon className="w-3.5 h-3.5" />
            <span>Tableau Dashboard</span>
            <ArrowUpRight className="w-3 h-3" />
          </motion.a>
        )}

        {project.githubUrl && (
          <motion.a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="project"
            whileHover={shouldReduceMotion ? {} : { scale: 1.04, y: -1.5 }}
            whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
            transition={{ type: "spring", stiffness: 450, damping: 20 }}
            className="pill-button text-xs py-1.5 px-3"
            title="View GitHub Codebase"
          >
            <GithubIcon className="w-3.5 h-3.5 text-zinc-300" />
            <span>GitHub Codebase</span>
            <ArrowUpRight className="w-3 h-3 text-zinc-400" />
          </motion.a>
        )}
      </div>
    </motion.article>
  );
};

export const Projects: React.FC = () => {
  const [showSupporting, setShowSupporting] = useState(false);
  const [modalItem, setModalItem] = useState<ModalItem | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { data } = usePortfolio();
  const featuredProjects = data?.featuredProjects || FEATURED_PROJECTS;
  const supportingProjects = data?.supportingProjects || SUPPORTING_PROJECTS;

  const featuredHeading = data?.featuredProjectsHeading || "Work & Flagship Projects";
  const featuredSubtitle =
    data?.featuredProjectsSubtitle ||
    "Selected projects where I have applied product thinking, AI workflows, and growth analytics to solve real-world business problems.";
  const supportingHeading = data?.supportingProjectsHeading || "Additional Projects & Builds";
  const supportingSubtitle =
    data?.supportingProjectsSubtitle ||
    "Selected product prototypes, operational systems, and analytics builds across domains.";
  const supportingBtnText =
    data?.supportingProjectsButtonText || "Explore Additional Projects";

  const fadeUp = (delay = 0) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "20px" },
    transition: { duration: 0.45, delay, ease: "easeOut" as const },
  });

  return (
    <div className="py-6 sm:py-8 lg:py-10 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <motion.div {...fadeUp(0)} className="text-center mb-8 sm:mb-10">
          <div className="inline-block px-3.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-zinc-400 mb-3 font-mono">
            {data?.featuredProjectsPill || "Flagship Projects"}
          </div>

          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white mb-4">
            {featuredHeading}
          </h2>

          <p className="text-zinc-400 text-base max-w-xl mx-auto leading-relaxed">
            {featuredSubtitle}
          </p>
        </motion.div>

        {/* Flagship Projects Grid (Balanced 2x2 on Desktop, Clean Stacking on Mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {featuredProjects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              idx={idx}
              onOpenModal={(item) => setModalItem(item)}
            />
          ))}
        </div>

        {/* Collapsible Additional Projects Drawer */}
        <motion.div {...fadeUp(0.24)} className="mt-14 text-center">
          <motion.button
            type="button"
            data-cursor="view"
            onClick={() => setShowSupporting(!showSupporting)}
            aria-expanded={showSupporting}
            whileHover={shouldReduceMotion ? {} : { scale: 1.03, y: -1.5 }}
            whileTap={shouldReduceMotion ? {} : { scale: 0.97 }}
            transition={{ type: "spring", stiffness: 450, damping: 20 }}
            className="group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full text-xs font-mono font-medium text-zinc-300 bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-white/20 hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-white/30 focus-visible:border-white/30 active:bg-white/[0.05] transition-all duration-200 cursor-pointer backdrop-blur-md"
          >
            <span>{showSupporting ? "Hide Additional Projects" : supportingBtnText}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-200 transition-transform duration-200 ${
                showSupporting ? "rotate-180" : ""
              }`}
            />
          </motion.button>

          {showSupporting && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="overflow-hidden mt-8 text-left space-y-4"
            >
              <div className="mb-4 pb-3 border-b border-white/[0.06]">
                <h4 className="text-sm font-semibold text-white tracking-tight">{supportingHeading}</h4>
                <p className="text-xs text-zinc-400 mt-0.5">{supportingSubtitle}</p>
              </div>

              <div className="space-y-4">
                {supportingProjects.map((sp) => {
                  const thumbSrc =
                    sp.preview && sp.preview.type !== "none"
                      ? sp.preview.src ||
                        (sp.id === "gst-anomaly-detection"
                          ? "/projects/gst-invoice-anomaly-dashboard.png"
                          : sp.id === "ewaybill-data-reliability"
                          ? "/projects/ewaybill-architecture-pipeline.jpg"
                          : "")
                      : "";

                  return (
                    <motion.div
                      key={sp.id}
                      whileHover={shouldReduceMotion ? {} : { y: -3, scale: 1.008 }}
                      transition={{ type: "spring", stiffness: 350, damping: 22 }}
                      className="clean-card p-6 rounded-xl border border-white/[0.06]"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        {thumbSrc && (
                          <button
                            type="button"
                            onClick={() =>
                              setModalItem({
                                title: sp.title,
                                subtitle: sp.tagline,
                                src: thumbSrc,
                                alt: sp.preview?.alt || sp.title,
                              })
                            }
                            data-cursor="preview"
                            className="group relative w-full sm:w-[140px] h-[160px] sm:h-[88px] shrink-0 rounded-lg border border-white/10 hover:border-cyan-400/40 bg-[#06080e] overflow-hidden cursor-zoom-in transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400/50"
                            aria-label={`Expand preview for ${sp.title}`}
                          >
                            <img
                              src={thumbSrc}
                              alt={sp.preview?.alt || sp.title}
                              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/85 border border-white/20 text-[10px] font-mono font-medium text-white shadow-lg">
                                <Maximize2 className="w-3 h-3 text-cyan-400" />
                                <span>Expand</span>
                              </span>
                            </div>
                          </button>
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                            <h4 className="text-base font-semibold text-white">{sp.title}</h4>
                            <div className="flex flex-wrap gap-1 shrink-0">
                              {sp.targetRoleRelevance.map((r) => (
                                <span
                                  key={r}
                                  className="text-[10px] font-mono text-zinc-400 bg-white/[0.03] px-2 py-0.5 rounded border border-white/5"
                                >
                                  {r}
                                </span>
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-zinc-400 mb-3 leading-relaxed">{sp.description}</p>
                          <div className="flex items-center gap-4">
                            {sp.tableauUrl && (
                              <motion.a
                                href={sp.tableauUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-cursor="project"
                                whileHover={shouldReduceMotion ? {} : { scale: 1.05, x: 2 }}
                                whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
                                transition={{ type: "spring", stiffness: 450, damping: 18 }}
                                className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
                              >
                                <TableauIcon className="w-3.5 h-3.5" />
                                <span>View Dashboard ↗</span>
                              </motion.a>
                            )}
                            {sp.githubUrl && (
                              <motion.a
                                href={sp.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-cursor="project"
                                whileHover={shouldReduceMotion ? {} : { scale: 1.05, x: 2 }}
                                whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
                                transition={{ type: "spring", stiffness: 450, damping: 18 }}
                                className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white transition-colors cursor-pointer"
                              >
                                <GithubIcon className="w-3.5 h-3.5" />
                                <span>View Codebase ↗</span>
                              </motion.a>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      <ImageLightboxModal item={modalItem} onClose={() => setModalItem(null)} />
    </div>
  );
};
