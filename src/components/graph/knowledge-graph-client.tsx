"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  Check,
  ExternalLink,
  FileText,
  Layers,
  Link2,
  Loader2,
  Maximize2,
  Minus,
  Network,
  Pencil,
  Plus,
  Route,
  Search,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import {
  EDGE_RELATION_META,
  KNOWLEDGE_CATEGORY_LABELS,
  type EdgeRelation,
  type GraphNodeView,
  type KnowledgeCategory,
  type KnowledgeEdge,
} from "@/types/learning";
import { getAiRequestHeaders } from "@/lib/client-key";
import {
  findClosestMasteredPath,
  findShortestBridgePath,
  findStructuralHoles,
  getMemoryHealthStats,
} from "@/lib/graph-analytics";
import { FeynmanCheck } from "@/components/studio/feynman-check";
import {
  NeuralGraphCanvas,
  type NeuralCanvasHandle,
} from "./neural-graph-canvas";

interface KnowledgeGraphClientProps {
  initialNodes: GraphNodeView[];
  initialEdges: KnowledgeEdge[];
  topics: Array<{ id: string; title: string; accent_color: string }>;
  initialFocusNodeId?: string | null;
}

const RELATIONS: EdgeRelation[] = [
  "analogy",
  "prerequisite",
  "application",
  "contrast",
  "related",
];

const MASTERY_PRESETS = [
  { label: "Emerging", sub: "30%", value: 0.3 },
  { label: "Familiar", sub: "65%", value: 0.65 },
  { label: "Mastered", sub: "100%", value: 1.0 },
];

export function KnowledgeGraphClient({
  initialNodes,
  initialEdges,
  topics,
  initialFocusNodeId = null,
}: KnowledgeGraphClientProps) {
  const [nodes, setNodes] = useState<GraphNodeView[]>(initialNodes);
  const [edges, setEdges] = useState<KnowledgeEdge[]>(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    initialFocusNodeId
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [topicFilter, setTopicFilter] = useState("all");
  const [relationFilter, setRelationFilter] = useState<EdgeRelation | "all">("all");

  const [autoConnecting, setAutoConnecting] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Add Concept modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newMastery, setNewMastery] = useState(0.65);
  const [newCategory, setNewCategory] = useState<KnowledgeCategory>("concept");
  const [newTopicId, setNewTopicId] = useState<string>("");
  const [creatingNode, setCreatingNode] = useState(false);

  // Distill Notes / Article modal
  const [showDistillModal, setShowDistillModal] = useState(false);
  const [distillTitle, setDistillTitle] = useState("");
  const [distillText, setDistillText] = useState("");
  const [distillTopicId, setDistillTopicId] = useState("");
  const [distilling, setDistilling] = useState(false);

  // Inline Edit state
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editSummary, setEditSummary] = useState("");
  const [editCategory, setEditCategory] = useState<KnowledgeCategory>("concept");
  const [savingEdit, setSavingEdit] = useState(false);

  // Bridge synthesizer
  const [bridgeTargetId, setBridgeTargetId] = useState("");
  const [manualRelation, setManualRelation] = useState<EdgeRelation>("analogy");
  const [synthesizing, setSynthesizing] = useState(false);
  const [linkingManual, setLinkingManual] = useState(false);
  const [transferGuide, setTransferGuide] = useState<{
    pairKey: string;
    targetLabel: string;
    markdown: string;
  } | null>(null);

  // Shortest Learning Path state
  const [pathAnchorId, setPathAnchorId] = useState<string>("");
  const [showPathOnCanvas, setShowPathOnCanvas] = useState(false);

  const [updatingMastery, setUpdatingMastery] = useState(false);
  const canvasApiRef = useRef<NeuralCanvasHandle | null>(null);

  useEffect(() => {
    if (initialFocusNodeId) {
      const timer = setTimeout(() => {
        canvasApiRef.current?.focusNode(initialFocusNodeId);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [initialFocusNodeId]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const selectedNode = selectedNodeId ? nodeMap.get(selectedNodeId) ?? null : null;

  const connectedEdges = useMemo(() => {
    if (!selectedNode) return [];
    return edges
      .filter(
        (e) =>
          e.source_node_id === selectedNode.id ||
          e.target_node_id === selectedNode.id
      )
      .map((edge) => {
        const neighborId =
          edge.source_node_id === selectedNode.id
            ? edge.target_node_id
            : edge.source_node_id;
        return { edge, neighbor: nodeMap.get(neighborId) ?? null };
      })
      .filter((item) => item.neighbor !== null) as Array<{
      edge: KnowledgeEdge;
      neighbor: GraphNodeView;
    }>;
  }, [edges, nodeMap, selectedNode]);

  const crossTopicBridges = useMemo(() => {
    return edges
      .map((edge) => {
        const a = nodeMap.get(edge.source_node_id);
        const b = nodeMap.get(edge.target_node_id);
        if (!a || !b) return null;
        const isCross = a.topic_id !== b.topic_id;
        return { edge, a, b, isCross };
      })
      .filter(Boolean) as Array<{
      edge: KnowledgeEdge;
      a: GraphNodeView;
      b: GraphNodeView;
      isCross: boolean;
    }>;
  }, [edges, nodeMap]);

  const highlightedAnalogies = useMemo(() => {
    return [...crossTopicBridges]
      .filter((item) => item.isCross || item.edge.relation === "analogy")
      .sort((x, y) => {
        const sx =
          (x.isCross ? 2 : 0) +
          (x.edge.relation === "analogy" ? 1 : 0.4) +
          x.edge.strength;
        const sy =
          (y.isCross ? 2 : 0) +
          (y.edge.relation === "analogy" ? 1 : 0.4) +
          y.edge.strength;
        return sy - sx;
      })
      .slice(0, 6);
  }, [crossTopicBridges]);

  const bridgeCandidates = useMemo(() => {
    if (!selectedNode) return [];
    return [...nodes]
      .filter((n) => n.id !== selectedNode.id)
      .sort((a, b) => {
        const scoreA =
          a.mastery * 2 + (a.topic_id !== selectedNode.topic_id ? 0.5 : 0);
        const scoreB =
          b.mastery * 2 + (b.topic_id !== selectedNode.topic_id ? 0.5 : 0);
        return scoreB - scoreA;
      });
  }, [nodes, selectedNode]);

  const structuralHoles = useMemo(
    () => findStructuralHoles(nodes, edges),
    [nodes, edges]
  );

  const memoryHealth = useMemo(() => getMemoryHealthStats(nodes), [nodes]);

  const activeLearningPath = useMemo(() => {
    if (!selectedNode) return null;
    if (pathAnchorId) {
      return findShortestBridgePath(nodes, edges, pathAnchorId, selectedNode.id);
    }
    return findClosestMasteredPath(nodes, edges, selectedNode.id);
  }, [nodes, edges, selectedNode, pathAnchorId]);

  const masteredCount = useMemo(
    () => nodes.filter((n) => n.mastery >= 0.9).length,
    [nodes]
  );
  const crossTopicCount = useMemo(
    () => crossTopicBridges.filter((b) => b.isCross).length,
    [crossTopicBridges]
  );

  function focusAndSelect(nodeId: string) {
    setSelectedNodeId(nodeId);
    setTransferGuide(null);
    setEditingNodeId(null);
    setPathAnchorId("");
    setShowPathOnCanvas(false);
    canvasApiRef.current?.focusNode(nodeId);
  }

  function startEdit(node: GraphNodeView) {
    setEditingNodeId(node.id);
    setEditLabel(node.label);
    setEditSummary(node.summary);
    setEditCategory(node.category);
  }

  async function refreshGraph() {
    const res = await fetch("/api/graph");
    if (res.ok) {
      const data = await res.json();
      setNodes(data.nodes ?? []);
      setEdges(data.edges ?? []);
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedNode || !editLabel.trim()) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/graph/nodes/${selectedNode.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: editLabel.trim(),
          summary: editSummary.trim(),
          category: editCategory,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: "err", text: data?.error ?? "Could not update neuron." });
        return;
      }
      setNodes((prev) =>
        prev.map((n) =>
          n.id === selectedNode.id
            ? {
                ...n,
                label: editLabel.trim(),
                summary: editSummary.trim(),
                category: editCategory,
              }
            : n
        )
      );
      setEditingNodeId(null);
      setToast({ type: "ok", text: "Neuron updated." });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleAutoConnect() {
    if (nodes.length < 2) {
      setToast({
        type: "err",
        text: "Add at least 2 concepts or generate lessons first.",
      });
      return;
    }
    setAutoConnecting(true);
    try {
      const res = await fetch("/api/graph/connect", {
        method: "POST",
        headers: getAiRequestHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({
          type: "err",
          text: data?.error ?? "Could not auto-connect neurons.",
        });
        return;
      }
      setNodes(data.nodes ?? nodes);
      setEdges(data.edges ?? edges);
      setToast({
        type: "ok",
        text:
          data.addedCount > 0
            ? `Wired ${data.addedCount} new neural ${data.addedCount === 1 ? "bridge" : "bridges"}!`
            : "Your knowledge net is already richly connected.",
      });
    } catch {
      setToast({ type: "err", text: "Network error while auto-connecting." });
    } finally {
      setAutoConnecting(false);
    }
  }

  async function handleAddNode(e: React.FormEvent) {
    e.preventDefault();
    if (!newLabel.trim()) return;
    setCreatingNode(true);
    try {
      const res = await fetch("/api/graph/nodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: newLabel.trim(),
          summary: newSummary.trim(),
          mastery: newMastery,
          category: newCategory,
          topic_id: newTopicId || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: "err", text: data?.error ?? "Could not add concept." });
        return;
      }
      if (data.graph) {
        setNodes(data.graph.nodes);
        setEdges(data.graph.edges);
      }
      setShowAddModal(false);
      setNewLabel("");
      setNewSummary("");
      if (data.node?.id) {
        focusAndSelect(data.node.id);
      }
      setToast({ type: "ok", text: `Added neuron "${data.node?.label ?? "concept"}".` });
    } finally {
      setCreatingNode(false);
    }
  }

  async function handleDistillSource(e: React.FormEvent) {
    e.preventDefault();
    if (distillText.trim().length < 40) {
      setToast({ type: "err", text: "Paste at least a paragraph (40+ chars)." });
      return;
    }
    setDistilling(true);
    try {
      const res = await fetch("/api/graph/distill", {
        method: "POST",
        headers: getAiRequestHeaders(),
        body: JSON.stringify({
          title: distillTitle.trim(),
          text: distillText.trim(),
          topicId: distillTopicId || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({
          type: "err",
          text: data?.error ?? "Could not distill source material.",
        });
        return;
      }
      if (data.graph) {
        setNodes(data.graph.nodes);
        setEdges(data.graph.edges);
      }
      setShowDistillModal(false);
      setDistillTitle("");
      setDistillText("");
      setToast({
        type: "ok",
        text: `Distilled ${data.addedNodesCount} neurons & ${data.addedEdgesCount} synapses!`,
      });
    } catch {
      setToast({ type: "err", text: "Network error distilling notes." });
    } finally {
      setDistilling(false);
    }
  }

  async function handleUpdateMastery(value: number) {
    if (!selectedNode || updatingMastery) return;
    setUpdatingMastery(true);
    try {
      const res = await fetch(`/api/graph/nodes/${selectedNode.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mastery: value }),
      });
      if (res.ok) {
        setNodes((prev) =>
          prev.map((n) => (n.id === selectedNode.id ? { ...n, mastery: value } : n))
        );
      }
    } finally {
      setUpdatingMastery(false);
    }
  }

  async function handleDeleteNode(nodeId: string) {
    const res = await fetch(`/api/graph/nodes/${nodeId}`, { method: "DELETE" });
    if (res.ok) {
      setNodes((prev) => prev.filter((n) => n.id !== nodeId));
      setEdges((prev) =>
        prev.filter((e) => e.source_node_id !== nodeId && e.target_node_id !== nodeId)
      );
      setSelectedNodeId(null);
      setEditingNodeId(null);
      setShowPathOnCanvas(false);
      setToast({ type: "ok", text: "Neuron removed." });
    }
  }

  async function handleDeleteEdge(edgeId: string) {
    const res = await fetch(`/api/graph/edges/${edgeId}`, { method: "DELETE" });
    if (res.ok) {
      setEdges((prev) => prev.filter((e) => e.id !== edgeId));
    }
  }

  async function handleSynthesizeBridge() {
    if (!selectedNode || !bridgeTargetId) return;
    setSynthesizing(true);
    setTransferGuide(null);
    try {
      const res = await fetch("/api/graph/bridge", {
        method: "POST",
        headers: getAiRequestHeaders(),
        body: JSON.stringify({
          sourceNodeId: selectedNode.id,
          targetNodeId: bridgeTargetId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({
          type: "err",
          text: data?.error ?? "Could not synthesize bridge.",
        });
        return;
      }
      if (data.edge) {
        setEdges((prev) => {
          const exists = prev.some((e) => e.id === data.edge.id);
          return exists
            ? prev.map((e) => (e.id === data.edge.id ? data.edge : e))
            : [data.edge, ...prev];
        });
      }
      const targetNode = nodeMap.get(bridgeTargetId);
      if (data.deepTransferGuide && targetNode) {
        setTransferGuide({
          pairKey: `${selectedNode.id}:${targetNode.id}`,
          targetLabel: targetNode.label,
          markdown: data.deepTransferGuide,
        });
      }
      setToast({ type: "ok", text: "Transfer-learning bridge wired!" });
    } catch {
      setToast({ type: "err", text: "Network error synthesizing bridge." });
    } finally {
      setSynthesizing(false);
    }
  }

  async function handleManualLink() {
    if (!selectedNode || !bridgeTargetId) return;
    setLinkingManual(true);
    try {
      const res = await fetch("/api/graph/edges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_node_id: selectedNode.id,
          target_node_id: bridgeTargetId,
          relation: manualRelation,
          strength: 0.75,
          bridge_explanation: "Manually linked in your Knowledge Net.",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: "err", text: data?.error ?? "Could not link concepts." });
        return;
      }
      if (data.edge) {
        setEdges((prev) => [data.edge, ...prev]);
        setToast({ type: "ok", text: "Synapse created." });
      }
    } finally {
      setLinkingManual(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-[#0B0E18] lg:flex-row">
      {/* Canvas Pane */}
      <div className="relative flex-1 min-h-[380px] overflow-hidden">
        <NeuralGraphCanvas
          ref={canvasApiRef}
          nodes={nodes}
          edges={edges}
          selectedNodeId={selectedNodeId}
          activeRelationFilter={relationFilter}
          activeTopicFilter={topicFilter}
          searchQuery={searchQuery}
          highlightedPath={showPathOnCanvas ? activeLearningPath : null}
          decayingNodeIds={memoryHealth.decayingNodeIds}
          onSelectNode={(id) => {
            setSelectedNodeId(id);
            setTransferGuide(null);
            setEditingNodeId(null);
            setPathAnchorId("");
            setShowPathOnCanvas(false);
          }}
        />

        {/* Top-left floating filter bar */}
        <div className="pointer-events-none absolute left-4 right-4 top-4 flex flex-wrap items-start justify-between gap-2.5">
          <div className="pointer-events-auto flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#111626]/85 p-2 shadow-lg backdrop-blur-md">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find neuron..."
                  className="w-36 rounded-xl bg-white/5 py-1.5 pl-8 pr-2.5 text-xs text-white placeholder:text-slate-400 focus:bg-white/10 focus:outline-none sm:w-44"
                />
              </div>

              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                aria-label="Filter by topic"
                className="rounded-xl border border-white/10 bg-[#1A2035] px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:outline-none"
              >
                <option value="all">All topics</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
                <option value="custom">Custom / Prior</option>
              </select>
            </div>

            {/* Relation Legend Filters */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRelationFilter("all")}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition ${
                  relationFilter === "all"
                    ? "border-white/30 bg-white/15 text-white"
                    : "border-white/10 bg-[#111626]/70 text-slate-400 hover:text-slate-200"
                }`}
              >
                All Links
              </button>
              {RELATIONS.map((rel) => {
                const meta = EDGE_RELATION_META[rel];
                const active = relationFilter === rel;
                return (
                  <button
                    key={rel}
                    type="button"
                    onClick={() => setRelationFilter(active ? "all" : rel)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition ${
                      active
                        ? `${meta.badgeDark}`
                        : "border-white/10 bg-[#111626]/70 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Top-right floating actions */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDistillModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-950/60 px-3 py-2 text-xs font-semibold text-amber-200 shadow-lg backdrop-blur-md transition hover:bg-amber-900/70"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Distill Notes</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#111626]/90 px-3 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-white/15"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Concept</span>
            </button>

            <button
              type="button"
              disabled={autoConnecting}
              onClick={handleAutoConnect}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {autoConnecting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{autoConnecting ? "Connecting..." : "Auto-Connect Synapses"}</span>
            </button>
          </div>
        </div>

        {/* Toast feedback */}
        {toast && (
          <div
            className={`absolute bottom-5 left-4 z-20 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-xl backdrop-blur-md ${
              toast.type === "ok"
                ? "border-emerald-400/30 bg-emerald-950/90 text-emerald-200"
                : "border-rose-400/30 bg-rose-950/90 text-rose-200"
            }`}
          >
            {toast.type === "ok" ? (
              <Zap className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Zoom Controls */}
        <div className="absolute bottom-5 right-4 flex items-center gap-1 rounded-xl border border-white/10 bg-[#111626]/85 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => canvasApiRef.current?.zoomOut()}
            aria-label="Zoom out"
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => canvasApiRef.current?.zoomIn()}
            aria-label="Zoom in"
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => canvasApiRef.current?.resetView()}
            aria-label="Reset camera"
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Empty State */}
        {nodes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="pointer-events-auto max-w-md rounded-2xl border border-white/10 bg-[#111626]/90 p-7 text-center shadow-2xl backdrop-blur-md">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
                <Network className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-serif text-2xl font-semibold text-white">
                Seed your Knowledge Net
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Every lesson you generate automatically adds its core concepts as
                interconnected neurons. Paste notes to distill or add concepts you
                already know so Lumina helps you learn new subjects faster.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add What I Know
                </button>
                <button
                  type="button"
                  onClick={() => setShowDistillModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-950/60 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/70"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Distill Notes
                </button>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                >
                  Start a Roadmap
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Inspector Panel */}
      <aside className="flex h-[45%] w-full shrink-0 flex-col border-t border-[#E4E4E7] bg-[#FAF9F6] lg:h-full lg:w-[400px] lg:border-l lg:border-t-0">
        {selectedNode ? (
          <div className="flex-1 overflow-y-auto p-5">
            {editingNodeId === selectedNode.id ? (
              <form
                onSubmit={handleSaveEdit}
                className="space-y-3 rounded-xl border border-indigo-200 bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                    Edit Neuron
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingNodeId(null)}
                    className="rounded p-1 text-zinc-400 hover:bg-zinc-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  className="w-full rounded-lg border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-1.5 text-sm font-medium focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={editSummary}
                  onChange={(e) => setEditSummary(e.target.value)}
                  placeholder="Concise mental model..."
                  className="w-full rounded-lg border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-1.5 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
                <select
                  value={editCategory}
                  onChange={(e) =>
                    setEditCategory(e.target.value as KnowledgeCategory)
                  }
                  className="w-full rounded-lg border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-1.5 text-xs"
                >
                  {(
                    Object.entries(KNOWLEDGE_CATEGORY_LABELS) as Array<
                      [KnowledgeCategory, string]
                    >
                  ).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingNodeId(null)}
                    className="rounded-lg border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#52525B]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
                        {KNOWLEDGE_CATEGORY_LABELS[selectedNode.category]}
                      </span>
                      {selectedNode.topic_title && (
                        <span className="rounded-full border border-[#E4E4E7] bg-white px-2 py-0.5 text-[10px] font-medium text-[#52525B]">
                          {selectedNode.topic_title}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 font-serif text-2xl font-semibold leading-tight text-[#18181B]">
                      {selectedNode.label}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(selectedNode)}
                      aria-label="Edit neuron"
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-[#18181B]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedNodeId(null)}
                      aria-label="Close neuron details"
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-[#18181B]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {selectedNode.summary && (
                  <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                    {selectedNode.summary}
                  </p>
                )}

                {selectedNode.topic_id && selectedNode.lesson_id && (
                  <Link
                    href={`/topics/${selectedNode.topic_id}?lesson=${selectedNode.lesson_id}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    <span>
                      Open source lesson: {selectedNode.lesson_title ?? "View"}
                    </span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
              </>
            )}

            {/* Mastery Selector */}
            <div className="mt-4 rounded-xl border border-[#E4E4E7] bg-white p-3.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#18181B]">Mastery Level</span>
                <span className="font-semibold text-indigo-600">
                  {Math.round(selectedNode.mastery * 100)}% ·{" "}
                  <span className="text-zinc-400 font-normal">
                    {selectedNode.stability_days.toFixed(1)}d stability
                  </span>
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {MASTERY_PRESETS.map((preset) => {
                  const active = Math.abs(selectedNode.mastery - preset.value) < 0.16;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      disabled={updatingMastery}
                      onClick={() => handleUpdateMastery(preset.value)}
                      className={`rounded-lg border px-2 py-1.5 text-center transition ${
                        active
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-[#E4E4E7] bg-[#FAF9F6] text-[#52525B] hover:border-zinc-300"
                      }`}
                    >
                      <div className="text-[11px] font-semibold">{preset.label}</div>
                      <div
                        className={`text-[10px] ${
                          active ? "text-indigo-200" : "text-zinc-400"
                        }`}
                      >
                        {preset.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fastest Learning Path */}
            {nodes.length >= 2 && (
              <div className="mt-4 rounded-xl border border-cyan-200/80 bg-cyan-50/50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-950">
                    <Route className="h-3.5 w-3.5 text-cyan-700" />
                    <span>Fastest Learning Path</span>
                  </div>
                  {activeLearningPath && activeLearningPath.nodeIds.length >= 2 && (
                    <button
                      type="button"
                      onClick={() => setShowPathOnCanvas((prev) => !prev)}
                      className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition ${
                        showPathOnCanvas
                          ? "bg-cyan-700 text-white"
                          : "border border-cyan-300 bg-white text-cyan-800 hover:bg-cyan-100"
                      }`}
                    >
                      {showPathOnCanvas ? "Hide on Map" : "Highlight"}
                    </button>
                  )}
                </div>

                <select
                  value={pathAnchorId}
                  onChange={(e) => {
                    setPathAnchorId(e.target.value);
                    setShowPathOnCanvas(Boolean(e.target.value));
                  }}
                  className="mt-2 w-full rounded-lg border border-cyan-200 bg-white px-2.5 py-1.5 text-[11px] text-[#18181B]"
                >
                  <option value="">Auto: closest mastered neuron</option>
                  {bridgeCandidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      From: {c.label} ({Math.round(c.mastery * 100)}%)
                    </option>
                  ))}
                </select>

                {activeLearningPath && activeLearningPath.nodeIds.length >= 2 ? (
                  <div className="mt-2 flex flex-wrap items-center gap-1 text-[11px] text-cyan-950">
                    {activeLearningPath.nodeIds.map((nid, idx) => (
                      <span key={nid} className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => focusAndSelect(nid)}
                          className="rounded bg-white px-1.5 py-0.5 font-medium ring-1 ring-cyan-200 hover:bg-cyan-100"
                        >
                          {nodeMap.get(nid)?.label ?? "?"}
                        </button>
                        {idx < activeLearningPath.nodeIds.length - 1 && (
                          <ArrowRight className="h-3 w-3 text-cyan-600" />
                        )}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-[11px] text-cyan-900/75">
                    No connected path from a mastered neuron yet. Wire a bridge
                    below or choose an anchor above.
                  </p>
                )}
              </div>
            )}

            {/* Bridge Synthesizer */}
            <div className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/50 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-950">
                <Zap className="h-3.5 w-3.5 text-amber-600" />
                <span>Learn Faster: Bridge with Similar Knowledge</span>
              </div>

              <select
                value={bridgeTargetId}
                onChange={(e) => setBridgeTargetId(e.target.value)}
                className="mt-2.5 w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs text-[#18181B] focus:border-amber-400 focus:outline-none"
              >
                <option value="">Select another neuron to bridge...</option>
                {bridgeCandidates.map((cand) => (
                  <option key={cand.id} value={cand.id}>
                    {cand.label} ({Math.round(cand.mastery * 100)}%
                    {cand.topic_title ? ` · ${cand.topic_title}` : ""})
                  </option>
                ))}
              </select>

              <div className="mt-2.5 flex flex-col gap-2">
                <button
                  type="button"
                  disabled={!bridgeTargetId || synthesizing}
                  onClick={handleSynthesizeBridge}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
                >
                  {synthesizing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {synthesizing ? "Synthesizing..." : "Synthesize Bridge (AI)"}
                  </span>
                </button>

                <div className="flex items-center gap-1.5">
                  <select
                    value={manualRelation}
                    onChange={(e) =>
                      setManualRelation(e.target.value as EdgeRelation)
                    }
                    className="flex-1 rounded-lg border border-[#E4E4E7] bg-white px-2 py-1.5 text-[11px] text-[#52525B]"
                  >
                    {RELATIONS.map((r) => (
                      <option key={r} value={r}>
                        {EDGE_RELATION_META[r].label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!bridgeTargetId || linkingManual}
                    onClick={handleManualLink}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#18181B] hover:bg-zinc-50 disabled:opacity-50"
                  >
                    <Link2 className="h-3 w-3" />
                    Link
                  </button>
                </div>
              </div>

              {transferGuide && (
                <div className="mt-3 rounded-xl border border-amber-200 bg-white p-3.5">
                  <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-700">
                    Transfer Guide → {transferGuide.targetLabel}
                  </div>
                  <div className="tutor-prose text-[#27272A]">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {transferGuide.markdown}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </div>

            {/* Connected Synapses */}
            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#52525B]">
                Connected Synapses ({connectedEdges.length})
              </h3>
              {connectedEdges.length === 0 ? (
                <p className="mt-2 rounded-xl border border-dashed border-zinc-300 bg-white/60 p-3 text-xs text-zinc-500">
                  No synapses yet. Click <strong>Auto-Connect Synapses</strong> or
                  bridge this concept above.
                </p>
              ) : (
                <ul className="mt-2.5 space-y-2">
                  {connectedEdges.map(({ edge, neighbor }) => {
                    const meta =
                      EDGE_RELATION_META[edge.relation] ??
                      EDGE_RELATION_META.related;
                    return (
                      <li
                        key={edge.id}
                        className="rounded-xl border border-[#E4E4E7] bg-white p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeLight}`}
                            >
                              {meta.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => focusAndSelect(neighbor.id)}
                              className="mt-1 block truncate text-left text-xs font-semibold text-[#18181B] hover:text-indigo-700"
                            >
                              {neighbor.label}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteEdge(edge.id)}
                            aria-label="Remove synapse"
                            className="rounded p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {edge.bridge_explanation && (
                          <p className="mt-1 text-[11px] leading-relaxed text-[#52525B]">
                            {edge.bridge_explanation}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Inline Feynman Check for selected neuron */}
            <div className="mt-5">
              <FeynmanCheck
                key={`node-feynman-${selectedNode.id}`}
                conceptLabel={selectedNode.label}
                conceptSummary={selectedNode.summary}
                nodeId={selectedNode.id}
                topicId={selectedNode.topic_id}
                compact
                onMasteryUpdated={(nextMastery) => {
                  setNodes((prev) =>
                    prev.map((n) =>
                      n.id === selectedNode.id
                        ? { ...n, mastery: nextMastery }
                        : n
                    )
                  );
                }}
                onGapAdded={() => {
                  void refreshGraph();
                }}
              />
            </div>

            <div className="mt-6 border-t border-[#E4E4E7] pt-4">
              <button
                type="button"
                onClick={() => handleDeleteNode(selectedNode.id)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete this neuron
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <Brain className="h-4 w-4" />
                </span>
                <div>
                  <h1 className="font-serif text-xl font-semibold text-[#18181B]">
                    Knowledge Net
                  </h1>
                  <p className="text-[11px] text-[#52525B]">
                    Click any neuron to inspect, edit &amp; bridge.
                  </p>
                </div>
              </div>

              {memoryHealth.dueCount > 0 && (
                <Link
                  href="/review"
                  className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <Layers className="h-3 w-3" />
                  {memoryHealth.dueCount} due
                </Link>
              )}
            </div>

            {/* Stats Grid */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-3">
                <div className="text-[11px] font-medium text-zinc-500">Neurons</div>
                <div className="mt-0.5 font-serif text-2xl font-semibold text-[#18181B]">
                  {nodes.length}
                </div>
              </div>
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-3">
                <div className="text-[11px] font-medium text-zinc-500">Synapses</div>
                <div className="mt-0.5 font-serif text-2xl font-semibold text-[#18181B]">
                  {edges.length}
                </div>
              </div>
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-3">
                <div className="text-[11px] font-medium text-zinc-500">Mastered</div>
                <div className="mt-0.5 font-serif text-2xl font-semibold text-emerald-700">
                  {masteredCount}
                </div>
              </div>
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-3">
                <div className="text-[11px] font-medium text-zinc-500">
                  Cross-Topic
                </div>
                <div className="mt-0.5 font-serif text-2xl font-semibold text-amber-600">
                  {crossTopicCount}
                </div>
              </div>
            </div>

            {/* Structural Holes (Unbridged Islands) */}
            {(structuralHoles.isolatedNodes.length > 0 ||
              structuralHoles.unbridgedTopics.length > 0) && (
              <div className="mt-5 rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5">
                <h2 className="text-xs font-semibold text-amber-950">
                  Unbridged Islands
                </h2>
                <p className="mt-0.5 text-[11px] text-amber-900/80">
                  Connect these isolated concepts to strengthen recall.
                </p>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {structuralHoles.isolatedNodes.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => focusAndSelect(n.id)}
                      className="rounded-lg border border-amber-200 bg-white px-2 py-1 text-[11px] font-medium text-amber-950 hover:bg-amber-100"
                    >
                      {n.label}
                    </button>
                  ))}
                  {structuralHoles.unbridgedTopics.map((t) => (
                    <button
                      key={t.topicId}
                      type="button"
                      onClick={() => focusAndSelect(t.anchorNodeId)}
                      className="rounded-lg border border-amber-300 bg-amber-100/70 px-2 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-100"
                    >
                      {t.topicTitle} ({t.nodeCount})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Fast-Track Analogies */}
            <div className="mt-6">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#52525B]">
                Fast-Track Analogies
              </h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                Bridges linking ideas across different topics to accelerate recall.
              </p>

              {highlightedAnalogies.length === 0 ? (
                <div className="mt-3 rounded-xl border border-dashed border-zinc-300 bg-white/70 p-4 text-xs text-zinc-500">
                  {nodes.length >= 2 ? (
                    <>
                      Click <strong>Auto-Connect Synapses</strong> on the canvas to
                      let Lumina discover hidden analogies between your concepts!
                    </>
                  ) : (
                    <>
                      Add concepts, distill notes, or complete lessons to start
                      wiring your personal neural map.
                    </>
                  )}
                </div>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {highlightedAnalogies.map(({ edge, a, b }) => {
                    const meta =
                      EDGE_RELATION_META[edge.relation] ??
                      EDGE_RELATION_META.related;
                    return (
                      <li
                        key={edge.id}
                        className="rounded-xl border border-[#E4E4E7] bg-white p-3.5 transition hover:border-indigo-200 hover:shadow-xs"
                      >
                        <button
                          type="button"
                          onClick={() => focusAndSelect(a.id)}
                          className="w-full text-left"
                        >
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeLight}`}
                          >
                            {meta.label}
                          </span>
                          <div className="mt-1.5 text-xs font-semibold text-[#18181B]">
                            {a.label}{" "}
                            <span className="font-normal text-zinc-400">↔</span>{" "}
                            {b.label}
                          </div>
                          {edge.bridge_explanation && (
                            <p className="mt-1 text-[11px] leading-relaxed text-[#52525B]">
                              {edge.bridge_explanation}
                            </p>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Add Concept Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-[#18181B]">
                Add a Knowledge Neuron
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-[#18181B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#52525B]">
              Seed concepts you already understand so Lumina uses them as analogies
              when teaching new subjects.
            </p>

            <form onSubmit={handleAddNode} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52525B]">
                  Concept Name
                </label>
                <input
                  type="text"
                  required
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="e.g., Supply & Demand, Recursion, Chord Progressions"
                  className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3.5 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52525B]">
                  Quick Mental Model{" "}
                  <span className="font-normal text-zinc-400">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="1-2 sentences capturing the intuition..."
                  className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3.5 py-2 text-sm focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#52525B]">
                    Type
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as KnowledgeCategory)
                    }
                    className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-xs"
                  >
                    {(
                      Object.entries(KNOWLEDGE_CATEGORY_LABELS) as Array<
                        [KnowledgeCategory, string]
                      >
                    ).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#52525B]">
                    Mastery
                  </label>
                  <select
                    value={String(newMastery)}
                    onChange={(e) => setNewMastery(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-xs"
                  >
                    <option value="0.3">Emerging (30%)</option>
                    <option value="0.65">Familiar (65%)</option>
                    <option value="1">Mastered (100%)</option>
                  </select>
                </div>
              </div>

              {topics.length > 0 && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#52525B]">
                    Link to Learning Path{" "}
                    <span className="font-normal text-zinc-400">(optional)</span>
                  </label>
                  <select
                    value={newTopicId}
                    onChange={(e) => setNewTopicId(e.target.value)}
                    className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-xs"
                  >
                    <option value="">General / Prior Knowledge</option>
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-[#E4E4E7] px-4 py-2 text-xs font-semibold text-[#52525B] hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingNode || !newLabel.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {creatingNode && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Add Neuron
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Distill Notes / Article Modal */}
      {showDistillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-amber-600" />
                <h2 className="font-serif text-xl font-semibold text-[#18181B]">
                  Distill Notes into Neurons
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowDistillModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-[#18181B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#52525B]">
              Paste an article, paper abstract, code explanation, or lecture notes.
              Lumina extracts atomic neurons and automatically bridges them to what
              you already know.
            </p>

            <form onSubmit={handleDistillSource} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={distillTitle}
                  onChange={(e) => setDistillTitle(e.target.value)}
                  placeholder="Source title (optional)"
                  className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3.5 py-2 text-xs focus:border-indigo-400 focus:bg-white focus:outline-none"
                />
                <select
                  value={distillTopicId}
                  onChange={(e) => setDistillTopicId(e.target.value)}
                  className="rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3 py-2 text-xs"
                >
                  <option value="">General / Unassigned</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={7}
                required
                value={distillText}
                onChange={(e) => setDistillText(e.target.value)}
                placeholder="Paste raw text here (40+ characters)..."
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAF9F6] px-3.5 py-2.5 text-xs leading-relaxed focus:border-indigo-400 focus:bg-white focus:outline-none"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-zinc-400">
                  {distillText.length} chars
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowDistillModal(false)}
                    className="rounded-xl border border-[#E4E4E7] px-4 py-2 text-xs font-semibold text-[#52525B] hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={distilling || distillText.trim().length < 40}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                  >
                    {distilling ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    <span>{distilling ? "Distilling..." : "Extract Neurons"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
