// app/project/[id]/page.tsx
"use client";

import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { useEffect, useRef, useState, useCallback } from "react";
import ThemeToggle from "@/app/components/ThemeToggle";
import { useParams, useRouter, useSearchParams } from "next/navigation";

type ExploreResource = {
  videos: { title: string; videoId: string; thumbnail: string; channelTitle: string }[]
  searchSuggestions: { label: string; url: string }[]
  researchSuggestions: { label: string; url: string }[]
}

// -- MermaidDiagram component --------------------------------------------------
// Renders ```mermaid code blocks as SVG diagrams client-side, free, no API
function MermaidDiagram({ chart }: { chart: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [svg, setSvg] = useState<string>('')
  const [error, setError] = useState<string>('')

  useEffect(() => {
    let cancelled = false
    async function render() {
      try {
        const mermaid = (await import('mermaid')).default
        mermaid.initialize({
          startOnLoad: false,
          theme: 'dark',
          themeVariables: {
            primaryColor: '#2f81f7',
            primaryTextColor: '#e6edf3',
            primaryBorderColor: '#30363d',
            lineColor: '#8b949e',
            secondaryColor: '#1e2430',
            tertiaryColor: '#161b22',
            background: '#0d1117',
            mainBkg: '#161b22',
            nodeBorder: '#30363d',
          }
        })
        const id = 'mermaid-' + Math.random().toString(36).slice(2)
        // Sanitize common AI mistakes: strip parens/quotes inside node labels
        // which break the mermaid parser. Only touches text inside [] () {}.
        const cleaned = chart.replace(/\[([^\]]*)\]/g, (_m, inner) =>
          '[' + inner.replace(/[()'"]/g, '').replace(/\s+/g, ' ').trim() + ']'
        )
        const { svg: rendered } = await mermaid.render(id, cleaned)
        if (!cancelled) setSvg(rendered)
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Diagram render failed')
      }
    }
    render()
    return () => { cancelled = true }
  }, [chart])

  if (error) {
    return (
      <pre style={{ color: 'var(--text-muted)', fontSize: 12, padding: 8, background: 'var(--ai-bubble-bg)', borderRadius: 6 }}>
        {chart}
      </pre>
    )
  }
  if (!svg) {
    return <div style={{ color: 'var(--text-muted)', fontSize: 12, padding: 8 }}>Rendering diagram...</div>
  }
  return (
    <div
      style={{ overflowX: 'auto', margin: '12px 0', borderRadius: 8, padding: 12, background: 'var(--ai-bubble-bg)' }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
// KaTeX CSS is loaded via CDN in the ReactMarkdown render below
export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pendingRemediation = useRef<string | null>(null);
  const id = params.id as string;

  const [files, setFiles] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [systemStatus, setSystemStatus] = useState("Ready");
  const [currentTopic, setCurrentTopic] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [exploreResources, setExploreResources] = useState<Record<string, ExploreResource>>({});
  const [loadingResources, setLoadingResources] = useState<string | null>(null);
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    loadFiles();
    loadMessages();
    loadProjectName();

    fetch(`/api/learner-profile?projectId=${id}`)
      .then(r => r.json())
      .then(profile => {
        // Only redirect to onboarding if explicitly incomplete AND no messages yet
        // onboarding_complete=null means never set (old accounts) - don't redirect those
        if (profile?.onboarding_complete === false) {
          fetch('/api/get-project-messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectId: id }),
          }).then(r => r.json()).then(data => {
            const msgs = Array.isArray(data.messages) ? data.messages : []
            // Only redirect if zero messages - prevents loop after reset
            if (msgs.length === 0) {
              router.push(`/project/${id}/onboarding`)
            }
          }).catch(() => {})
        }
        // If onboarding_complete is null or true - never redirect
      }).catch(() => {})

    const prefill = searchParams.get('message');
    if (prefill) setQuestion(decodeURIComponent(prefill));

    const remediate = searchParams.get('remediate');
    if (remediate) pendingRemediation.current = decodeURIComponent(remediate);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Fire a one-time remediation prompt when arriving from a wrong quiz answer.
  useEffect(() => {
    if (pendingRemediation.current && !loading) {
      const concept = pendingRemediation.current;
      pendingRemediation.current = null;
      askAI(`I just got a quiz question wrong about ${concept}. Re-teach me this concept clearly, focusing on what I likely misunderstood.`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);

  async function loadProjectName() {
    try {
      const res = await fetch(`/api/projects/${id}`);
      if (res.ok) { const d = await res.json(); setProjectName(d.name || ''); }
    } catch {}
  }

  async function loadFiles() {
    try {
      const r = await fetch("/api/project-files", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId: id }) });
      const d = await r.json(); setFiles(Array.isArray(d) ? d : []);
    } catch {}
  }

  async function loadMessages() {
    try {
      const r = await fetch("/api/get-project-messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId: id }) });
      const d = await r.json(); setMessages(Array.isArray(d.messages) ? d.messages : []);
    } catch {}
  }

  async function uploadFile(e: any) {
    const selectedFiles = e.target.files;
    if (!selectedFiles?.length) return;
    setUploading(true);
    setSystemStatus("Uploading study material...");
    for (const file of selectedFiles) {
      const fd = new FormData(); fd.append("file", file); fd.append("projectId", id);
      const up = await fetch("/api/project-upload", { method: "POST", body: fd });
      const upData = await up.json();
      if (!up.ok) { alert(upData.error || "Upload failed"); continue; }
      setSystemStatus(`Building course brain for ${file.name}...`);
      const rag = await fetch("/api/project-rag", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pdfUrl: upData.fileUrl, projectId: id, fileName: upData.fileName || file.name }) });
      const ragData = await rag.json();
      if (!rag.ok) {
        await fetch("/api/delete-project-file", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileId: upData.fileId }),
        }).catch(() => {});
        alert(ragData.error || "Processing failed");
      }
    }
    await loadFiles();
    setSystemStatus("Knowledge base ready");
    setUploading(false);
  }

  async function askAI(overrideQuestion?: string) {
    const q = overrideQuestion || question;
    if (!q.trim() || loading) return;
    setQuestion("");
    setSuggestedPrompts([]);
    setMessages(prev => [...prev, { role: "user", content: q }]);
    setLoading(true);
    setSystemStatus("Thinking...");

    // Add a placeholder assistant message that we stream into
    const placeholderMsg = { role: "assistant", content: "", provider: "", topic: null, mode: "exam", streaming: true };
    setMessages(prev => [...prev, placeholderMsg]);

    try {
      const res = await fetch("/api/project-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: id, question: q }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "AI request failed");
        setMessages(prev => prev.slice(0, -1)); // remove placeholder
        return;
      }

      // Stream the response token by token
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";
      let metaData: any = null;
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });

        // Check for the __META__ line at the end
        const metaIdx = buf.indexOf("\n__META__");
        if (metaIdx !== -1) {
          // Everything before __META__ is content, after is the JSON meta
          const textPart = buf.slice(0, metaIdx);
          const jsonPart = buf.slice(metaIdx + 9); // skip "\n__META__"
          try { metaData = JSON.parse(jsonPart); } catch {}
          accumulated += textPart;
          setMessages(prev => {
            const msgs = [...prev];
            msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], content: accumulated, streaming: false };
            return msgs;
          });
          break;
        }

        // Normal streaming chunk - append to last message
        accumulated += buf;
        buf = "";
        setMessages(prev => {
          const msgs = [...prev];
          msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], content: accumulated };
          return msgs;
        });
      }

      // Apply metadata from __META__ line
      if (metaData) {
        const { topic, provider, mode: resolvedMode, supplemented } = metaData;
        setMessages(prev => {
          const msgs = [...prev];
          msgs[msgs.length - 1] = {
            ...msgs[msgs.length - 1],
            provider: provider || "",
            topic: topic || null,
            mode: resolvedMode || "exam",
            supplemented: !!supplemented,
            streaming: false,
          };
          return msgs;
        });
        if (topic && topic !== "general") setCurrentTopic(topic);
        setSystemStatus(topic && topic !== "general" ? `Topic: ${topic}` : `${provider}`);
        generateFollowUpPrompts(accumulated, topic);
        if (resolvedMode === "explore" && topic) loadExploreResources(topic);
      } else {
        // No meta received - still show whatever accumulated
        setMessages(prev => {
          const msgs = [...prev];
          msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], streaming: false };
          return msgs;
        });
      }

    } catch { 
      alert("AI request failed");
      setMessages(prev => prev.slice(0, -1)); // remove placeholder on error
    }
    finally { setLoading(false); inputRef.current?.focus(); }
  }

  function generateFollowUpPrompts(answer: string, topic: string | null) {
    if (!topic) return;
    // Generate 3 contextual follow-up prompts based on the topic
    const prompts = [
      `Explore real-world examples of ${topic}`,
      `Quiz me on ${topic}`,
      `What comes after ${topic}?`,
    ];
    setSuggestedPrompts(prompts);
  }

  async function loadExploreResources(topic: string) {
    if (exploreResources[topic] || loadingResources === topic) return;
    setLoadingResources(topic);
    try {
      const res = await fetch(`/api/explore-resources?topic=${encodeURIComponent(topic)}`);
      if (res.ok) {
        const data = await res.json();
        setExploreResources(prev => ({ ...prev, [topic]: data }));
      }
    } catch {} finally { setLoadingResources(null); }
  }

  async function deleteFile(fileId: string, fileUrl: string) {
    const res = await fetch("/api/delete-project-file", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileId, fileUrl }) });
    if (res.ok) await loadFiles();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askAI(); }
  }

  function getContent(msg: any): string {
    if (typeof msg.content === "string") return msg.content;
    if (msg.content?.answer) return msg.content.answer;
    return JSON.stringify(msg.content);
  }

  const V = {
    page: { display: "flex", height: "100vh", background: "var(--bg-base)", color: "var(--text-primary)", fontFamily: "var(--font-sans)", overflow: "hidden" },
    sidebar: { width: sidebarOpen ? 240 : 0, minWidth: sidebarOpen ? 240 : 0, background: "var(--bg-surface)", borderRight: "1px solid var(--border)", display: "flex", flexDirection: "column" as const, overflow: "hidden", transition: "width 0.2s, min-width 0.2s" },
    sidebarInner: { display: "flex", flexDirection: "column" as const, height: "100%", padding: 16, gap: 16, minWidth: 208 },
    logoWrap: { display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 16, borderBottom: "1px solid var(--border)" },
    logo: { fontSize: 15, fontWeight: 700, background: "linear-gradient(135deg, #2f81f7 0%, #8b5cf6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
    sidebarSection: { fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" as const, letterSpacing: "0.08em", marginBottom: 8 },
    fileChip: { background: "var(--ai-bubble-bg)", border: "1px solid var(--ai-bubble-border)", borderRadius: "var(--radius-sm)", padding: "8px 10px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 },
    fileChipName: { fontSize: 12, color: "var(--nav-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const, flex: 1 },
    uploadBtn: { display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: "var(--radius-md)", border: "1px dashed var(--border)", background: "transparent", color: "var(--nav-text)", cursor: "pointer", fontSize: 12, width: "100%", justifyContent: "center", transition: "border-color 0.15s, color 0.15s" },
    navBtn: { display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: "var(--radius-md)", border: "none", background: "transparent", color: "var(--nav-text)", cursor: "pointer", fontSize: 13, width: "100%", textAlign: "left" as const, transition: "background 0.15s, color 0.15s" },
    main: { flex: 1, display: "flex", flexDirection: "column" as const, overflow: "hidden" },
    topbar: { height: 52, borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", padding: "0 20px", gap: 12, flexShrink: 0 },
    topbarTitle: { fontSize: 15, fontWeight: 600, flex: 1 },
    topbarChip: { background: "var(--ai-bubble-bg)", border: "1px solid var(--ai-bubble-border)", borderRadius: 20, padding: "4px 12px", fontSize: 12, color: "var(--nav-text)", cursor: "pointer", transition: "border-color 0.15s" },
    chatArea: { flex: 1, overflow: "auto", padding: "24px 0" },
    chatInner: { maxWidth: 740, margin: "0 auto", padding: "0 24px" },
    msgWrap: (role: string) => ({ display: "flex", justifyContent: role === "user" ? "flex-end" : "flex-start", marginBottom: 20, gap: 10, alignItems: "flex-start" }),
    avatar: (role: string) => ({ width: 28, height: 28, borderRadius: "50%", background: role === "user" ? "var(--accent)" : "linear-gradient(135deg,#2f81f7,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0, marginTop: 2 }),
    userBubble: { background: "var(--user-bubble-bg)", color: "var(--user-bubble-text)", borderRadius: "18px 18px 4px 18px", padding: "10px 16px", fontSize: 14, maxWidth: "72%", lineHeight: 1.6 },
    aiBubble: { background: "var(--ai-bubble-bg)", border: "1px solid var(--ai-bubble-border)", borderRadius: "4px 18px 18px 18px", padding: "14px 18px", fontSize: 14, maxWidth: "88%", lineHeight: 1.7, boxShadow: "var(--shadow-sm)" },
    aiBubbleHeader: { display: "flex", alignItems: "center", gap: 8, marginBottom: 10, paddingBottom: 8, borderBottom: "1px solid var(--border)" },
    providerChip: { fontSize: 11, color: "var(--text-muted)", background: "var(--bg-surface)", padding: "2px 8px", borderRadius: 10, border: "1px solid var(--border)" },
    topicTag: { fontSize: 11, color: "var(--accent)", fontWeight: 600, background: "var(--accent-glow)", padding: "2px 8px", borderRadius: 10 },
    inputArea: { borderTop: "1px solid var(--border)", padding: "16px 24px", flexShrink: 0, background: "var(--bg-surface)" },
    inputWrap: { maxWidth: 740, margin: "0 auto", display: "flex", flexDirection: "column" as const, gap: 10 },
    promptChips: { display: "flex", flexWrap: "wrap" as const, gap: 8 },
    inputRow: { display: "flex", gap: 10, alignItems: "flex-end" },
    textarea: { flex: 1, background: "var(--ai-bubble-bg)", border: "1px solid var(--ai-bubble-border)", borderRadius: "var(--radius-lg)", color: "var(--text-primary)", fontFamily: "var(--font-sans)", fontSize: 14, padding: "12px 16px", resize: "none" as const, outline: "none", lineHeight: 1.6, maxHeight: 160, minHeight: 48, transition: "border-color 0.15s, box-shadow 0.15s" },
    sendBtn: { background: "var(--accent)", border: "none", borderRadius: "var(--radius-md)", color: "white", cursor: "pointer", fontSize: 18, padding: "12px 18px", flexShrink: 0, transition: "background 0.15s, opacity 0.15s", alignSelf: "flex-end" },
    typingWrap: { display: "flex", gap: 4, padding: "8px 0" },
    exploreCard: { background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: 14, marginTop: 12 },
    exploreTitle: { fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase" as const, letterSpacing: "0.05em" },
    videoItem: { display: "flex", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--border)", cursor: "pointer", textDecoration: "none" as const },
    videoThumb: { width: 80, height: 45, borderRadius: "var(--radius-sm)", objectFit: "cover" as const, flexShrink: 0, background: "var(--bg-elevated)" },
    videoTitle: { fontSize: 12, color: "var(--text-primary)", lineHeight: 1.4, fontWeight: 500 },
    videoChannel: { fontSize: 11, color: "var(--text-muted)", marginTop: 3 },
    searchChip: { display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 20, border: "1px solid var(--border)", background: "var(--bg-elevated)", color: "var(--nav-text)", fontSize: 12, cursor: "pointer", textDecoration: "none" as const, transition: "border-color 0.15s, color 0.15s" },
    emptyState: { textAlign: "center" as const, padding: "80px 24px", color: "var(--text-muted)" },
    emptyIcon: { fontSize: 40, marginBottom: 16 },
    emptyTitle: { fontSize: 16, fontWeight: 600, color: "var(--nav-text)", marginBottom: 8 },
    emptyText: { fontSize: 14, lineHeight: 1.6, maxWidth: 360, margin: "0 auto" },
  };

  const markdownComponents = {
    p: ({ children }: any) => <p style={{ margin: '0 0 10px', lineHeight: 1.7, color: 'var(--text-primary)' }}>{children}</p>,
    strong: ({ children }: any) => <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{children}</strong>,
    h2: ({ children }: any) => <h2 style={{ fontSize: 15, fontWeight: 700, margin: '18px 0 8px', color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>{children}</h2>,
    h3: ({ children }: any) => <h3 style={{ fontSize: 14, fontWeight: 600, margin: '14px 0 6px', color: 'var(--text-primary)' }}>{children}</h3>,
    ul: ({ children }: any) => <ul style={{ paddingLeft: 20, margin: '6px 0 10px' }}>{children}</ul>,
    ol: ({ children }: any) => <ol style={{ paddingLeft: 20, margin: '6px 0 10px' }}>{children}</ol>,
    li: ({ children }: any) => <li style={{ margin: '5px 0', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{children}</li>,
    hr: () => <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '16px 0' }} />,
    em: ({ children }: any) => <em style={{ color: 'var(--text-secondary)' }}>{children}</em>,
    code: ({ children, inline }: any) => inline
      ? <code style={{ background: 'var(--bg-base)', padding: '2px 6px', borderRadius: 4, fontSize: 12, color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>{children}</code>
      : <pre style={{ background: 'var(--bg-base)', padding: 14, borderRadius: 8, fontSize: 12, overflowX: 'auto', border: '1px solid var(--border)', margin: '10px 0' }}><code style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>{children}</code></pre>,
    blockquote: ({ children }: any) => <blockquote style={{ borderLeft: '3px solid var(--accent)', paddingLeft: 14, margin: '10px 0', color: 'var(--text-secondary)', fontStyle: 'italic' }}>{children}</blockquote>,
  };

  const lastAiMsg = messages.filter(m => m.role === 'assistant').slice(-1)[0];
  const showExploreResources = lastAiMsg?.topic && exploreResources[lastAiMsg.topic];

  return (
    <div style={V.page}>
      <style>{`@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }`}</style>
      {/* Sidebar - hidden on mobile, shown on desktop */}
      <aside style={V.sidebar} className="sidebar-desktop">
        <div style={V.sidebarInner}>
          <div style={V.logoWrap}>
            <span style={V.logo}>LearnOS</span>
            <button onClick={() => setSidebarOpen(false)} aria-label="Collapse sidebar" style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 13, padding: 4 }}>Close</button>
          </div>

          <button style={V.navBtn} onClick={() => router.push('/dashboard')}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-elevated)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)"; }}>
            Dashboard
          </button>

          <button style={V.navBtn} onClick={() => router.push(`/project/${id}/overview`)}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-elevated)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)"; }}>
            Progress
          </button>

          <button style={V.navBtn} onClick={() => router.push(`/project/${id}/quiz`)}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-elevated)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)"; }}>
            Practice Quiz
          </button>

          <button style={V.navBtn} onClick={() => router.push(`/project/${id}/flashcards${currentTopic && currentTopic !== 'general' ? '?topic=' + encodeURIComponent(currentTopic) : ''}`)}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-elevated)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)"; }}>
            Flashcards
          </button>

          <button style={V.navBtn} onClick={() => router.push("/settings")}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-elevated)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)"; }}>
            Settings
          </button>

          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16, flex: 1, display: "flex", flexDirection: "column" as const, minHeight: 0 }}>
            <div style={V.sidebarSection}>Study materials</div>
            {/* Scrollable file list - grows to fill space, scrolls when files overflow */}
            <div style={{ flex: 1, overflowY: "auto" as const, minHeight: 0, marginBottom: 8, paddingRight: 2 }}>
              {files.length === 0 && (
                <div style={{ fontSize: 12, color: "var(--text-muted)", padding: "8px 0", lineHeight: 1.5 }}>
                  No materials yet. Upload a PDF, Word doc, slides, or notes to begin.
                </div>
              )}
              {files.map(f => (
                <div key={f.id} style={V.fileChip}>
                  <span style={V.fileChipName} title={f.file_name}>{f.file_name}</span>
                  <button onClick={() => deleteFile(f.id, f.file_url)} aria-label={`Remove ${f.file_name}`} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: 12, padding: 2, flexShrink: 0 }}>Remove</button>
                </div>
              ))}
            </div>
            {/* Upload button stays pinned below the scroll area - always reachable */}
            <label style={V.uploadBtn}
              onMouseEnter={e => { (e.currentTarget as HTMLLabelElement).style.borderColor = "var(--accent)"; (e.currentTarget as HTMLLabelElement).style.color = "var(--accent)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLLabelElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLLabelElement).style.color = "var(--text-secondary)"; }}>
              <input type="file" multiple accept=".pdf,.docx,.pptx,.xlsx,.xls,.txt,.md,.csv,.json" onChange={uploadFile} style={{ display: "none" }} />
              {uploading ? "Uploading..." : "+ Upload material"}
            </label>
          </div>

          {currentTopic && (
            <div style={{ paddingTop: 16, borderTop: "1px solid var(--border)", flexShrink: 0 }}>
              <div style={V.sidebarSection}>Current topic</div>
              <div style={{ fontSize: 13, color: "var(--accent)", fontWeight: 500 }}>{currentTopic}</div>
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <main style={V.main}>
        {/* Topbar */}
        <div style={V.topbar}>
          {!sidebarOpen && (
            <button onClick={() => setSidebarOpen(true)} style={{ background: "none", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--text-secondary)", cursor: "pointer", fontSize: 13, padding: "4px 8px" }}>Menu</button>
          )}
          <div style={V.topbarTitle}>{projectName}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{systemStatus}</div>
          <button style={V.topbarChip} onClick={() => router.push(`/project/${id}/overview`)}>Progress</button>
          <button style={{ ...V.topbarChip, background: "var(--purple)", color: "white", border: "none", fontWeight: 600 }} onClick={() => router.push(`/project/${id}/quiz`)}>
            Quiz
          </button>
          <ThemeToggle />
        </div>

        {/* Chat area */}
        <div style={V.chatArea}>
          <div style={V.chatInner}>
            {messages.length === 0 && !loading ? (
              <div style={V.emptyState}>
                <div style={V.emptyIcon}>&#127979;</div>
                <div style={V.emptyTitle}>Start your learning session</div>
                <div style={V.emptyText}>
                  {files.length === 0
                    ? "Upload your study material using the sidebar, then ask me anything."
                    : 'Type "Teach me from lesson 1" to start, or ask about any topic in your materials.'}
                </div>
                {files.length > 0 && (
                  <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 20, flexWrap: "wrap" }}>
                    {["Teach me from lesson 1", "What are all the topics?", "Give me a study plan"].map(prompt => (
                      <button key={prompt} onClick={() => askAI(prompt)} style={{ background: "var(--ai-bubble-bg)", border: "1px solid var(--ai-bubble-border)", borderRadius: 20, padding: "8px 16px", fontSize: 13, color: "var(--nav-text)", cursor: "pointer" }}>
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {messages.map((msg, i) => (
                  <div key={i} style={V.msgWrap(msg.role)}>
                    {msg.role === 'assistant' && (
                      <div style={V.avatar('assistant')}>AI</div>
                    )}
                    <div>
                      {msg.role === 'user' ? (
                        <div style={V.userBubble}>{getContent(msg)}</div>
                      ) : (
                        <div style={V.aiBubble}>
                          <div style={V.aiBubbleHeader}>
                            {msg.topic && msg.topic !== 'general' && (
                              <span style={V.topicTag}>{msg.topic}</span>
                            )}
                            {msg.provider && (
                              <span style={V.providerChip}>{msg.provider}</span>
                            )}
                            {(msg as any).supplemented ? (
                              <span style={{ fontSize: 11, color: "var(--amber)", fontWeight: 600, background: "rgba(251,191,36,0.12)", border: "1px solid rgba(251,191,36,0.3)", padding: "2px 8px", borderRadius: 10 }} title="Includes content generated to fill an exam gap - not from your uploaded materials">
                                Supplemented
                              </span>
                            ) : (msg.role === "assistant" && !(msg as any).streaming && msg.content) ? (
                              <span style={{ fontSize: 11, color: "var(--green)", fontWeight: 600, background: "rgba(74,222,128,0.12)", border: "1px solid rgba(74,222,128,0.3)", padding: "2px 8px", borderRadius: 10 }} title="This answer was drawn from your uploaded materials">
                                From your materials
                              </span>
                            ) : null}
                          </div>
                          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css" />
                          <ReactMarkdown
                            remarkPlugins={[remarkMath]}
                            rehypePlugins={[rehypeKatex]}
                            components={{
                              ...markdownComponents,
                              code({ node, className, children, ...props }: any) {
                                const language = className?.replace('language-', '') || ''
                                const codeStr = String(children).trim()
                                if (language === 'mermaid') {
                                  return <MermaidDiagram chart={codeStr} />
                                }
                                return (
                                  <code className={className} {...props} style={{
                                    background: 'var(--ai-bubble-bg)',
                                    padding: '2px 6px',
                                    borderRadius: 4,
                                    fontSize: 13,
                                    fontFamily: 'monospace',
                                  }}>
                                    {children}
                                  </code>
                                )
                              }
                            }}
                          >
                            {getContent(msg)}
                          </ReactMarkdown>
                          {(msg as any).streaming && (
                            <span style={{ display: "inline-block", width: 8, height: 16, background: "var(--accent)", borderRadius: 2, marginLeft: 2, verticalAlign: "middle", animation: "blink 0.8s step-end infinite" }} />
                          )}

                          {/* Explore resources (shown for explore mode) */}
                          {msg.mode === 'explore' && msg.topic && (
                            <div style={V.exploreCard}>
                              {loadingResources === msg.topic ? (
                                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Loading resources...</div>
                              ) : exploreResources[msg.topic] ? (
                                <>
                                  {exploreResources[msg.topic].videos.length > 0 && (
                                    <div style={{ marginBottom: 12 }}>
                                      <div style={V.exploreTitle}>Videos</div>
                                      {exploreResources[msg.topic].videos.map(v => (
                                        <a key={v.videoId} href={`https://youtube.com/watch?v=${v.videoId}`} target="_blank" rel="noopener noreferrer" style={V.videoItem}>
                                          {v.thumbnail && <img src={v.thumbnail} alt="" style={V.videoThumb} />}
                                          <div>
                                            <div style={V.videoTitle}>{v.title}</div>
                                            <div style={V.videoChannel}>{v.channelTitle}</div>
                                          </div>
                                        </a>
                                      ))}
                                    </div>
                                  )}
                                  <div style={V.exploreTitle}>Search</div>
                                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                                    {exploreResources[msg.topic].searchSuggestions.map(s => (
                                      <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" style={V.searchChip}
                                        onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--accent)"; (e.currentTarget as HTMLAnchorElement).style.color = "var(--accent)"; }}
                                        onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-secondary)"; }}>
                                        {s.label}
                                      </a>
                                    ))}
                                    {exploreResources[msg.topic].researchSuggestions.map(s => (
                                      <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" style={V.searchChip}
                                        onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--purple)"; (e.currentTarget as HTMLAnchorElement).style.color = "var(--purple)"; }}
                                        onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLAnchorElement).style.color = "var(--text-secondary)"; }}>
                                        {s.label}
                                      </a>
                                    ))}
                                  </div>
                                </>
                              ) : (
                                <button onClick={() => loadExploreResources(msg.topic)} style={{ fontSize: 12, color: "var(--accent)", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                                  Load videos and research links
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {msg.role === 'user' && (
                      <div style={V.avatar('user')}>You</div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div style={V.msgWrap('assistant')}>
                    <div style={V.avatar('assistant')}>AI</div>
                    <div style={{ ...V.aiBubble, padding: "14px 20px" }}>
                      <div style={V.typingWrap}>
                        <span style={{ width: 6, height: 6, background: "var(--accent)", borderRadius: "50%", display: "inline-block", animation: "bounce 1.2s infinite" }} />
                        <span style={{ width: 6, height: 6, background: "var(--accent)", borderRadius: "50%", display: "inline-block", animation: "bounce 1.2s 0.2s infinite" }} />
                        <span style={{ width: 6, height: 6, background: "var(--accent)", borderRadius: "50%", display: "inline-block", animation: "bounce 1.2s 0.4s infinite" }} />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input area */}
        <div style={V.inputArea}>
          <div style={V.inputWrap}>
            {suggestedPrompts.length > 0 && (
              <div style={V.promptChips}>
                {suggestedPrompts.map(p => (
                  <button key={p} onClick={() => askAI(p)} style={{ background: "var(--ai-bubble-bg)", border: "1px solid var(--ai-bubble-border)", borderRadius: 20, padding: "6px 14px", fontSize: 12, color: "var(--nav-text)", cursor: "pointer", transition: "border-color 0.15s, color 0.15s" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--accent)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--accent)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)"; }}>
                    {p}
                  </button>
                ))}
              </div>
            )}
            <div style={V.inputRow}>
              <textarea
                ref={inputRef}
                value={question}
                onChange={e => { setQuestion(e.target.value); e.target.style.height = "48px"; e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px"; }}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your course..."
                disabled={loading}
                rows={1}
                style={{ ...V.textarea, opacity: loading ? 0.6 : 1 }}
                onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px var(--accent-glow)"; }}
                onBlur={e => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }}
              />
              <button
                onClick={() => askAI()}
                disabled={loading || !question.trim()}
                style={{ ...V.sendBtn, opacity: (loading || !question.trim()) ? 0.4 : 1 }}
                onMouseEnter={e => { if (!loading && question.trim()) (e.currentTarget as HTMLButtonElement).style.background = "var(--accent-light)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--accent)"; }}
              >
                &#9658;
              </button>
            </div>
          </div>
        </div>
      </main>
      {/* Mobile bottom nav */}
      <nav className="bottom-nav-mobile" role="navigation" aria-label="Main navigation">
        <button className="bottom-nav-item" onClick={() => router.push('/dashboard')} aria-label="Dashboard">
          <span style={{ fontSize: 13, fontWeight: 700 }}>Home</span>
        </button>
        <button className="bottom-nav-item active" aria-label="Chat" aria-current="page">
          <span style={{ fontSize: 13, fontWeight: 700 }}>Chat</span>
        </button>
        <button className="bottom-nav-item" onClick={() => router.push(`/project/${id}/overview`)} aria-label="Progress">
          <span style={{ fontSize: 13, fontWeight: 700 }}>Progress</span>
        </button>
        <button className="bottom-nav-item" onClick={() => router.push(`/project/${id}/quiz`)} aria-label="Quiz">
          <span style={{ fontSize: 13, fontWeight: 700 }}>Quiz</span>
        </button>
      </nav>
    </div>
  );
}
