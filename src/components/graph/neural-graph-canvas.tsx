"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import {
  EDGE_RELATION_META,
  type EdgeRelation,
  type GraphNodeView,
  type KnowledgeEdge,
} from "@/types/learning";
import { computeRetrievability } from "@/lib/fsrs";

const NODE_COLORS: Record<string, { fill: string; glow: string; ring: string }> = {
  indigo: { fill: "#6366F1", glow: "rgba(99, 102, 241, 0.55)", ring: "#A5B4FC" },
  emerald: { fill: "#10B981", glow: "rgba(16, 185, 129, 0.55)", ring: "#6EE7B7" },
  amber: { fill: "#F59E0B", glow: "rgba(245, 158, 11, 0.55)", ring: "#FCD34D" },
  rose: { fill: "#F43F5E", glow: "rgba(244, 63, 94, 0.55)", ring: "#FDA4AF" },
  sky: { fill: "#0EA5E9", glow: "rgba(14, 165, 233, 0.55)", ring: "#7DD3FC" },
  violet: { fill: "#8B5CF6", glow: "rgba(139, 92, 246, 0.55)", ring: "#C4B5FD" },
  slate: { fill: "#94A3B8", glow: "rgba(148, 163, 184, 0.45)", ring: "#CBD5E1" },
};

interface SimNode {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  degree: number;
  data: GraphNodeView;
}

export interface NeuralCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  focusNode: (nodeId: string) => void;
}

interface NeuralGraphCanvasProps {
  ref?: React.Ref<NeuralCanvasHandle>;
  nodes: GraphNodeView[];
  edges: KnowledgeEdge[];
  selectedNodeId: string | null;
  activeRelationFilter: EdgeRelation | "all";
  activeTopicFilter: string;
  searchQuery: string;
  highlightedPath?: { nodeIds: string[]; edgeIds: string[] } | null;
  decayingNodeIds?: Set<string>;
  onSelectNode: (nodeId: string | null) => void;
}

export function NeuralGraphCanvas({
  ref,
  nodes,
  edges,
  selectedNodeId,
  activeRelationFilter,
  activeTopicFilter,
  searchQuery,
  highlightedPath = null,
  decayingNodeIds,
  onSelectNode,
}: NeuralGraphCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    label: string;
    topic: string | null;
    masteryPct: number;
    recallPct: number;
    isDue: boolean;
  } | null>(null);

  const simNodesRef = useRef<Map<string, SimNode>>(new Map());
  const cameraRef = useRef({ x: 0, y: 0, zoom: 1 });
  const targetCameraRef = useRef<{ x: number; y: number; zoom: number } | null>(
    null
  );
  const dragRef = useRef<{
    type: "none" | "node" | "pan";
    nodeId?: string;
    startX: number;
    startY: number;
    camStartX: number;
    camStartY: number;
    moved: boolean;
  }>({ type: "none", startX: 0, startY: 0, camStartX: 0, camStartY: 0, moved: false });
  const hoveredIdRef = useRef<string | null>(null);

  const propsRef = useRef({
    nodes,
    edges,
    selectedNodeId,
    activeRelationFilter,
    activeTopicFilter,
    searchQuery,
    highlightedPath,
    decayingNodeIds,
    onSelectNode,
  });

  useEffect(() => {
    propsRef.current = {
      nodes,
      edges,
      selectedNodeId,
      activeRelationFilter,
      activeTopicFilter,
      searchQuery,
      highlightedPath,
      decayingNodeIds,
      onSelectNode,
    };
  }, [
    nodes,
    edges,
    selectedNodeId,
    activeRelationFilter,
    activeTopicFilter,
    searchQuery,
    highlightedPath,
    decayingNodeIds,
    onSelectNode,
  ]);

  useImperativeHandle(
    ref,
    () => ({
      zoomIn: () => {
        cameraRef.current.zoom = Math.min(2.6, cameraRef.current.zoom * 1.25);
        targetCameraRef.current = null;
      },
      zoomOut: () => {
        cameraRef.current.zoom = Math.max(0.35, cameraRef.current.zoom / 1.25);
        targetCameraRef.current = null;
      },
      resetView: () => {
        targetCameraRef.current = { x: 0, y: 0, zoom: 1 };
      },
      focusNode: (nodeId: string) => {
        const sn = simNodesRef.current.get(nodeId);
        if (sn) {
          targetCameraRef.current = {
            x: sn.x,
            y: sn.y,
            zoom: Math.max(1.05, cameraRef.current.zoom),
          };
        }
      },
    }),
    []
  );

  // Synchronize simulation nodes with React state while preserving positions
  useEffect(() => {
    const map = simNodesRef.current;
    const degreeMap = new Map<string, number>();
    for (const e of edges) {
      degreeMap.set(e.source_node_id, (degreeMap.get(e.source_node_id) ?? 0) + 1);
      degreeMap.set(e.target_node_id, (degreeMap.get(e.target_node_id) ?? 0) + 1);
    }

    const topicList = Array.from(
      new Set(nodes.map((n) => n.topic_id ?? "custom"))
    );
    const topicAngle = new Map<string, number>();
    topicList.forEach((t, idx) => {
      topicAngle.set(t, (idx / Math.max(1, topicList.length)) * Math.PI * 2);
    });

    const keepIds = new Set<string>();
    nodes.forEach((node, idx) => {
      keepIds.add(node.id);
      const deg = degreeMap.get(node.id) ?? 0;
      const radius = 10 + Math.min(10, deg * 1.6) + node.mastery * 5;
      const existing = map.get(node.id);
      if (existing) {
        existing.data = node;
        existing.degree = deg;
        existing.radius = radius;
      } else {
        const angle =
          (topicAngle.get(node.topic_id ?? "custom") ?? 0) +
          ((idx % 7) - 3) * 0.18;
        const dist = topicList.length > 1 ? 140 + (idx % 5) * 28 : 40 + idx * 18;
        map.set(node.id, {
          id: node.id,
          x: Math.cos(angle) * dist + (Math.random() - 0.5) * 30,
          y: Math.sin(angle) * dist + (Math.random() - 0.5) * 30,
          vx: 0,
          vy: 0,
          radius,
          degree: deg,
          data: node,
        });
      }
    });

    for (const id of Array.from(map.keys())) {
      if (!keepIds.has(id)) map.delete(id);
    }
  }, [nodes, edges]);

  // Main animation & physics loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 800;
    let height = 600;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(100, rect.width);
      height = Math.max(100, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const screenToWorld = (sx: number, sy: number) => {
      const cam = cameraRef.current;
      return {
        x: (sx - width / 2) / cam.zoom + cam.x,
        y: (sy - height / 2) / cam.zoom + cam.y,
      };
    };

    const findNodeAt = (sx: number, sy: number): SimNode | null => {
      const w = screenToWorld(sx, sy);
      const list = Array.from(simNodesRef.current.values());
      for (let i = list.length - 1; i >= 0; i--) {
        const n = list[i];
        const dx = w.x - n.x;
        const dy = w.y - n.y;
        const hitR = n.radius + 7 / cameraRef.current.zoom;
        if (dx * dx + dy * dy <= hitR * hitR) return n;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const hit = findNodeAt(sx, sy);
      canvas.setPointerCapture(e.pointerId);
      targetCameraRef.current = null;
      setTooltip(null);

      if (hit) {
        dragRef.current = {
          type: "node",
          nodeId: hit.id,
          startX: sx,
          startY: sy,
          camStartX: cameraRef.current.x,
          camStartY: cameraRef.current.y,
          moved: false,
        };
      } else {
        dragRef.current = {
          type: "pan",
          startX: sx,
          startY: sy,
          camStartX: cameraRef.current.x,
          camStartY: cameraRef.current.y,
          moved: false,
        };
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const drag = dragRef.current;

      if (drag.type === "node" && drag.nodeId) {
        if (Math.hypot(sx - drag.startX, sy - drag.startY) > 3) drag.moved = true;
        const sn = simNodesRef.current.get(drag.nodeId);
        if (sn) {
          const w = screenToWorld(sx, sy);
          sn.x = w.x;
          sn.y = w.y;
          sn.vx = 0;
          sn.vy = 0;
        }
        canvas.style.cursor = "grabbing";
        return;
      }

      if (drag.type === "pan") {
        const dx = sx - drag.startX;
        const dy = sy - drag.startY;
        if (Math.hypot(dx, dy) > 3) drag.moved = true;
        cameraRef.current.x = drag.camStartX - dx / cameraRef.current.zoom;
        cameraRef.current.y = drag.camStartY - dy / cameraRef.current.zoom;
        canvas.style.cursor = "grabbing";
        return;
      }

      const hit = findNodeAt(sx, sy);
      hoveredIdRef.current = hit?.id ?? null;
      canvas.style.cursor = hit ? "pointer" : "grab";

      if (hit) {
        const recall = computeRetrievability(
          hit.data.stability_days,
          hit.data.last_reviewed_at
        );
        const isDue = Boolean(propsRef.current.decayingNodeIds?.has(hit.id));
        setTooltip({
          x: Math.min(width - 210, Math.max(12, sx + 14)),
          y: Math.max(12, sy - 10),
          label: hit.data.label,
          topic: hit.data.topic_title,
          masteryPct: Math.round(hit.data.mastery * 100),
          recallPct: Math.round(recall * 100),
          isDue,
        });
      } else {
        setTooltip(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }

      if (!drag.moved) {
        if (drag.type === "node" && drag.nodeId) {
          propsRef.current.onSelectNode(drag.nodeId);
        } else if (drag.type === "pan") {
          propsRef.current.onSelectNode(null);
        }
      }
      dragRef.current = {
        type: "none",
        startX: 0,
        startY: 0,
        camStartX: 0,
        camStartY: 0,
        moved: false,
      };
      canvas.style.cursor = hoveredIdRef.current ? "pointer" : "grab";
    };

    const onPointerLeave = () => {
      hoveredIdRef.current = null;
      setTooltip(null);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetCameraRef.current = null;
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      cameraRef.current.zoom = Math.min(
        2.8,
        Math.max(0.32, cameraRef.current.zoom * factor)
      );
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = (now - startTime) * 0.001;
      const {
        edges: currEdges,
        selectedNodeId: selId,
        activeRelationFilter: relFilter,
        activeTopicFilter: topicFilter,
        searchQuery: query,
        highlightedPath: hPath,
        decayingNodeIds: decayingSet,
      } = propsRef.current;

      const pathNodeSet = new Set(hPath?.nodeIds ?? []);
      const pathEdgeSet = new Set(hPath?.edgeIds ?? []);
      const hasPath = pathNodeSet.size >= 2;

      const simMap = simNodesRef.current;
      const simList = Array.from(simMap.values());
      const q = query.trim().toLowerCase();

      // Smooth camera transition
      if (targetCameraRef.current) {
        const tgt = targetCameraRef.current;
        cameraRef.current.x += (tgt.x - cameraRef.current.x) * 0.14;
        cameraRef.current.y += (tgt.y - cameraRef.current.y) * 0.14;
        cameraRef.current.zoom += (tgt.zoom - cameraRef.current.zoom) * 0.14;
        if (
          Math.abs(tgt.x - cameraRef.current.x) < 0.6 &&
          Math.abs(tgt.y - cameraRef.current.y) < 0.6 &&
          Math.abs(tgt.zoom - cameraRef.current.zoom) < 0.005
        ) {
          targetCameraRef.current = null;
        }
      }

      // Compute topic centroids for spatial clustering & Heptabase-style labels
      const topicCentroids = new Map<
        string,
        { x: number; y: number; count: number; title: string | null }
      >();
      for (const n of simList) {
        const key = n.data.topic_id ?? "custom";
        const c = topicCentroids.get(key) ?? {
          x: 0,
          y: 0,
          count: 0,
          title: n.data.topic_title,
        };
        c.x += n.x;
        c.y += n.y;
        c.count++;
        topicCentroids.set(key, c);
      }
      for (const c of topicCentroids.values()) {
        c.x /= c.count;
        c.y /= c.count;
      }

      // Force-directed physics
      const draggedId = dragRef.current.type === "node" ? dragRef.current.nodeId : null;
      for (let i = 0; i < simList.length; i++) {
        const a = simList[i];
        if (a.id === draggedId) continue;

        a.vx -= a.x * 0.0018;
        a.vy -= a.y * 0.0018;

        const tc = topicCentroids.get(a.data.topic_id ?? "custom");
        if (tc && tc.count > 1) {
          a.vx += (tc.x - a.x) * 0.0022;
          a.vy += (tc.y - a.y) * 0.0022;
        }

        for (let j = i + 1; j < simList.length; j++) {
          const b = simList[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let distSq = dx * dx + dy * dy;
          if (distSq < 1) {
            dx = (Math.random() - 0.5) * 2;
            dy = (Math.random() - 0.5) * 2;
            distSq = 4;
          }
          const minSep = a.radius + b.radius + 44;
          const force =
            distSq < minSep * minSep ? 1600 / distSq : 2600 / (distSq + 1200);
          const dist = Math.sqrt(distSq);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          if (a.id !== draggedId) {
            a.vx -= fx;
            a.vy -= fy;
          }
          if (b.id !== draggedId) {
            b.vx += fx;
            b.vy += fy;
          }
        }
      }

      // Spring attraction along edges
      for (const e of currEdges) {
        if (relFilter !== "all" && e.relation !== relFilter) continue;
        const a = simMap.get(e.source_node_id);
        const b = simMap.get(e.target_node_id);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const targetDist =
          e.relation === "related" ? 105 : 165 - e.strength * 40;
        const stiffness = 0.015 + e.strength * 0.015;
        const pull = (dist - targetDist) * stiffness;
        const fx = (dx / dist) * pull;
        const fy = (dy / dist) * pull;
        if (a.id !== draggedId) {
          a.vx += fx;
          a.vy += fy;
        }
        if (b.id !== draggedId) {
          b.vx -= fx;
          b.vy -= fy;
        }
      }

      for (const n of simList) {
        if (n.id === draggedId) continue;
        n.vx *= 0.84;
        n.vy *= 0.84;
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 8) {
          n.vx = (n.vx / speed) * 8;
          n.vy = (n.vy / speed) * 8;
        }
        n.x += n.vx;
        n.y += n.vy;
      }

      const focusId = hoveredIdRef.current ?? selId;
      const neighborIds = new Set<string>();
      const activeEdgeIds = new Set<string>();
      if (focusId) {
        neighborIds.add(focusId);
        for (const e of currEdges) {
          if (relFilter !== "all" && e.relation !== relFilter) continue;
          if (e.source_node_id === focusId) {
            neighborIds.add(e.target_node_id);
            activeEdgeIds.add(e.id);
          } else if (e.target_node_id === focusId) {
            neighborIds.add(e.source_node_id);
            activeEdgeIds.add(e.id);
          }
        }
      }

      // --- Render ---
      ctx.save();
      ctx.scale(dpr, dpr);

      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        40,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      bgGrad.addColorStop(0, "#151A2E");
      bgGrad.addColorStop(1, "#0B0E18");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const cam = cameraRef.current;
      const gridStep = 56 * cam.zoom;
      if (gridStep > 16) {
        const ox = (((width / 2 - cam.x * cam.zoom) % gridStep) + gridStep) % gridStep;
        const oy = (((height / 2 - cam.y * cam.zoom) % gridStep) + gridStep) % gridStep;
        ctx.fillStyle = "rgba(148, 163, 184, 0.12)";
        for (let gx = ox; gx < width; gx += gridStep) {
          for (let gy = oy; gy < height; gy += gridStep) {
            ctx.beginPath();
            ctx.arc(gx, gy, 1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.translate(width / 2, height / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.x, -cam.y);

      // Subtle topic cluster labels behind graph
      for (const [key, c] of topicCentroids.entries()) {
        if (c.count < 2 || !c.title) continue;
        if (topicFilter !== "all" && topicFilter !== key) continue;
        ctx.save();
        ctx.font = `600 12px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(148, 163, 184, 0.28)";
        ctx.fillText(c.title.toUpperCase(), c.x, c.y - 78);
        ctx.restore();
      }

      // Draw synaptic edges
      for (let i = 0; i < currEdges.length; i++) {
        const e = currEdges[i];
        if (relFilter !== "all" && e.relation !== relFilter) continue;
        const a = simMap.get(e.source_node_id);
        const b = simMap.get(e.target_node_id);
        if (!a || !b) continue;

        const matchesTopic =
          topicFilter === "all" ||
          a.data.topic_id === topicFilter ||
          b.data.topic_id === topicFilter;
        const onPath = hasPath && pathEdgeSet.has(e.id);
        const isHighlighted = onPath || (focusId ? activeEdgeIds.has(e.id) : true);
        const meta = EDGE_RELATION_META[e.relation] ?? EDGE_RELATION_META.related;

        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const curveSign = i % 2 === 0 ? 1 : -1;
        const curveOffset = Math.min(28, len * 0.13) * curveSign;
        const cx = mx - (dy / len) * curveOffset;
        const cy = my + (dx / len) * curveOffset;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(cx, cy, b.x, b.y);
        ctx.strokeStyle = onPath ? "#22D3EE" : meta.stroke;
        ctx.globalAlpha = !matchesTopic
          ? 0.06
          : onPath
          ? 0.98
          : hasPath
          ? 0.1
          : isHighlighted
          ? focusId
            ? 0.9
            : e.relation === "analogy"
            ? 0.58
            : 0.34
          : 0.07;
        ctx.lineWidth = onPath
          ? 3.4
          : isHighlighted && focusId
          ? 2.4
          : 1.1 + e.strength * 0.9;
        if (e.relation === "contrast" && !onPath) {
          ctx.setLineDash([5, 4]);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated pulse
        if (
          matchesTopic &&
          (onPath ||
            (focusId && activeEdgeIds.has(e.id)) ||
            (!focusId && !hasPath && e.relation === "analogy"))
        ) {
          const speed = onPath ? 0.72 : focusId ? 0.55 : 0.25;
          const u = (t * speed + i * 0.27) % 1;
          const inv = 1 - u;
          const px = inv * inv * a.x + 2 * inv * u * cx + u * u * b.x;
          const py = inv * inv * a.y + 2 * inv * u * cy + u * u * b.y;
          ctx.globalAlpha = 1;
          const pulseColor = onPath ? "#22D3EE" : meta.stroke;
          const pulseGrad = ctx.createRadialGradient(px, py, 0, px, py, onPath ? 8 : 6);
          pulseGrad.addColorStop(0, "#FFFFFF");
          pulseGrad.addColorStop(0.4, pulseColor);
          pulseGrad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = pulseGrad;
          ctx.beginPath();
          ctx.arc(px, py, onPath ? 8 : 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw neurons
      for (const n of simList) {
        const matchesSearch =
          !q ||
          n.data.label.toLowerCase().includes(q) ||
          n.data.summary.toLowerCase().includes(q);
        const matchesTopic =
          topicFilter === "all" || (n.data.topic_id ?? "custom") === topicFilter;
        const onPath = hasPath && pathNodeSet.has(n.id);
        const inNeighborhood = onPath || (focusId ? neighborIds.has(n.id) : true);
        const isSelected = n.id === selId;
        const isHovered = n.id === hoveredIdRef.current;
        const isDecaying = Boolean(decayingSet?.has(n.id));

        const dim =
          !matchesSearch ||
          !matchesTopic ||
          (hasPath ? !onPath : !inNeighborhood);
        const palette =
          NODE_COLORS[n.data.topic_accent_color ?? "slate"] ?? NODE_COLORS.slate;

        ctx.save();
        ctx.globalAlpha = dim ? 0.18 : 1;

        // Pulsing amber decay halo for neurons due for spaced-repetition review
        if (isDecaying && !dim) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + n.x * 0.05);
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius + 5 + pulse * 4, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(251, 191, 36, ${0.22 + pulse * 0.28})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        const auraR =
          n.radius * (onPath || isSelected || isHovered ? 2.8 : 2.1 + n.data.mastery * 0.5);
        const glowGrad = ctx.createRadialGradient(
          n.x,
          n.y,
          n.radius * 0.3,
          n.x,
          n.y,
          auraR
        );
        glowGrad.addColorStop(0, onPath ? "rgba(34, 211, 238, 0.7)" : palette.glow);
        glowGrad.addColorStop(1, "rgba(11, 14, 24, 0)");
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, auraR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#111626";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();

        const innerGrad = ctx.createRadialGradient(
          n.x - n.radius * 0.25,
          n.y - n.radius * 0.25,
          1,
          n.x,
          n.y,
          n.radius
        );
        innerGrad.addColorStop(0, "#FFFFFF");
        innerGrad.addColorStop(0.28, onPath ? "#A5F3FC" : palette.ring);
        innerGrad.addColorStop(1, onPath ? "#06B6D4" : palette.fill);
        ctx.globalAlpha = dim ? 0.18 : 0.45 + n.data.mastery * 0.55;
        ctx.fillStyle = innerGrad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius - 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = dim ? 0.25 : 0.95;
        ctx.beginPath();
        ctx.arc(
          n.x,
          n.y,
          n.radius + 1.5,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * Math.max(0.06, n.data.mastery)
        );
        ctx.strokeStyle = onPath
          ? "#22D3EE"
          : n.data.mastery >= 0.95
          ? "#34D399"
          : isSelected
          ? "#FFFFFF"
          : palette.ring;
        ctx.lineWidth = isSelected || onPath ? 2.6 : 1.8;
        ctx.stroke();

        if (isSelected) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius + 6, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255,255,255,0.65)";
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        const showLabel =
          onPath ||
          isSelected ||
          isHovered ||
          (focusId && neighborIds.has(n.id)) ||
          (q && matchesSearch) ||
          cam.zoom >= 0.9 ||
          simList.length <= 24 ||
          n.degree >= 3;

        if (showLabel && !dim) {
          const fontSize = Math.max(10, Math.min(13, 11.5));
          ctx.font = `${isSelected || isHovered || onPath ? 600 : 500} ${fontSize}px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          const label =
            n.data.label.length > 26
              ? `${n.data.label.slice(0, 24)}…`
              : n.data.label;
          const ly = n.y + n.radius + 7;
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = "rgba(11, 14, 24, 0.9)";
          ctx.strokeText(label, n.x, ly);
          ctx.fillStyle = onPath ? "#A5F3FC" : isSelected || isHovered ? "#FFFFFF" : "#E2E8F0";
          ctx.fillText(label, n.x, ly);
        }

        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full touch-none" />
      {tooltip && (
        <div
          className="pointer-events-none absolute z-20 max-w-[200px] rounded-xl border border-white/15 bg-[#0B0E18]/92 px-3 py-2 text-[11px] text-white shadow-xl backdrop-blur-md"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <div className="truncate font-semibold">{tooltip.label}</div>
          {tooltip.topic && (
            <div className="truncate text-[10px] text-slate-400">
              {tooltip.topic}
            </div>
          )}
          <div className="mt-1 flex items-center gap-2 text-[10px]">
            <span className="text-emerald-300">
              {tooltip.masteryPct}% mastery
            </span>
            <span className="text-sky-300">{tooltip.recallPct}% recall</span>
          </div>
          {tooltip.isDue && (
            <div className="mt-0.5 text-[10px] font-medium text-amber-300">
              Due for review
            </div>
          )}
        </div>
      )}
    </div>
  );
}
