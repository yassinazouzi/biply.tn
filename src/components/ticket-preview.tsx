"use client";

import { Box, Check, Clock3, Layers2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PreviewStage, TicketScene } from "@/lib/ticket-scene";

type Choice = "auto" | "flat" | "3d";
type RenderState = "flat" | "loading" | "active" | "unavailable";

export function TicketPreview({ code, stage, labels }: {
  code: string;
  stage: PreviewStage;
  labels: { view3D: string; viewFlat: string; loading: string; unavailable: string };
}) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<TicketScene | null>(null);
  const currentStage = useRef(stage);
  const [choice, setChoice] = useState<Choice>("auto");
  const [renderState, setRenderState] = useState<RenderState>("flat");
  const active = renderState === "active";
  const loading = renderState === "loading";
  const failed = choice === "3d" && renderState === "unavailable";

  useEffect(() => {
    currentStage.current = stage;
    scene.current?.setStage(stage);
  }, [stage]);

  useEffect(() => {
    const surface = host.current;
    if (!surface || choice === "flat") return;
    const desktop = matchMedia("(min-width: 850px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const settings = navigator as Navigator & { connection?: { saveData?: boolean } };
    let inView = false;
    let cancelled = false;
    let started = false;

    function update() {
      if (cancelled) return;
      const visible = inView && !document.hidden;
      scene.current?.setVisible(visible);
      const autoLoad = desktop.matches && settings.connection?.saveData !== true;
      if (!visible || started || (choice !== "3d" && !autoLoad)) return;
      started = true;
      if (typeof WebGL2RenderingContext === "undefined") {
        setRenderState("unavailable");
        return;
      }
      setRenderState("loading");
      void import("@/lib/ticket-scene").then(({ createTicketScene }) => {
        if (cancelled || !surface) return;
        const instance = createTicketScene(surface, code, currentStage.current, choice === "3d", () => {
          if (!cancelled) setRenderState("unavailable");
        });
        scene.current = instance;
        instance?.setVisible(inView && !document.hidden);
        setRenderState(instance ? "active" : "unavailable");
      }).catch(() => { if (!cancelled) setRenderState("unavailable"); });
    }

    const observer = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }, { threshold: 0.1 }) : undefined;
    observer?.observe(surface);
    if (!observer) {
      inView = true;
      window.requestAnimationFrame(update);
    }
    desktop.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      cancelled = true;
      observer?.disconnect();
      desktop.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [choice, code]);

  function toggle() {
    if (loading || failed) return;
    setRenderState("flat");
    setChoice(active ? "flat" : "3d");
  }

  return (
    <div className="restaurant-preview restaurant-receipt" data-render={renderState} data-stage={stage}>
      <div className="receipt-visual">
        <div className="receipt-flat" aria-hidden="true">
          <span dir="ltr">Biply.</span>
          <strong><bdi>{code}</bdi></strong>
          <span className="receipt-flat-status">{stage === "ready" ? <Check size={18} /> : <Clock3 size={17} />}</span>
        </div>
        <div className="receipt-scene" ref={host} aria-hidden="true" />
      </div>
      <button className="receipt-toggle" type="button" aria-disabled={loading || failed}
        aria-label={failed ? labels.unavailable : active ? labels.viewFlat : labels.view3D}
        title={failed ? labels.unavailable : active ? labels.viewFlat : labels.view3D} onClick={toggle}>
        {active || failed ? <Layers2 size={16} aria-hidden="true" /> : <Box size={16} aria-hidden="true" />}
        <bdi>{active || failed ? "2D" : "3D"}</bdi>
      </button>
      <span role="status" className="sr-only">{failed ? labels.unavailable : loading ? labels.loading : ""}</span>
    </div>
  );
}
