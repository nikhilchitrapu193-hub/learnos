// app/project/[id]/page.tsx
"use client";

import ReactMarkdown from 'react-markdown'
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = params.id as string;

  const [files, setFiles] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [systemStatus, setSystemStatus] = useState("AI Learning Workspace Ready");
  const [currentTopic, setCurrentTopic] = useState<string | null>(null);
  const [expertsUsed, setExpertsUsed] = useState<string[]>([]);
  const [exploreAvailable, setExploreAvailable] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadFiles();
    loadMessages();

    // NEW: Check onboarding status — redirect if not complete and no messages yet
    fetch(`/api/learner-profile?projectId=${id}`)
      .then(r => r.json())
      .then(profile => {
        if (profile && profile.onboarding_complete === false) {
          fetch('/api/get-project-messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectId: id }),
          })
            .then(r => r.json())
            .then(data => {
              const msgs = Array.isArray(data.messages) ? data.messages : []
              if (msgs.length === 0) {
                router.push(`/project/${id}/onboarding`)
              }
            })
            .catch(() => {})
        }
      })
      .catch(() => {})

    // Pre-fill message from URL param (set when clicking Study from roadmap)
    const prefillMessage = searchParams.get('message')
    if (prefillMessage) {
      setQuestion(decodeURIComponent(prefillMessage))
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function loadFiles() {
    try {
      const response = await fetch("/api/project-files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: id }),
      });
      const data = await response.json();
      setFiles(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log(error);
    }
  }

  async function loadMessages() {
    try {
      const response = await fetch("/api/get-project-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: id }),
      });
      const data = await response.json();
      setMessages(Array.isArray(data.messages) ? data.messages : []);
    } catch (error) {
      console.log(error);
    }
  }

  async function uploadFile(e: any) {
    try {
      setUploading(true);
      setSystemStatus("Uploading study material...");

      const selectedFiles = e.target.files;
      if (!selectedFiles || selectedFiles.length === 0) return;

      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("projectId", id);

        const uploadResponse = await fetch("/api/project-upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          alert(uploadData.error || "Upload failed");
          continue;
        }

        setSystemStatus(`Building AI memory for ${file.name}...`);

        const ragResponse = await fetch("/api/project-rag", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pdfUrl: uploadData.fileUrl,
            projectId: id,
            fileName: uploadData.fileName || file.name, // pass original name
          }),
        });

        const ragData = await ragResponse.json();
        if (!ragResponse.ok) {
          alert(ragData.error || "RAG processing failed");
        }
      }

      await loadFiles();
      setSystemStatus("Knowledge base ready ✓");
      alert("Study materials processed successfully");
    } catch (error) {
      console.log(error);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function askAI() {
    try {
      if (!question.trim()) return;

      const userQuestion = question;
      setQuestion("");

      setMessages((prev) => [...prev, { role: "user", content: userQuestion }]);
      setLoading(true);
      setSystemStatus("Consulting expert panel...");
      setExploreAvailable(false);

      const response = await fetch("/api/project-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: id, question: userQuestion }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "AI request failed");
        setLoading(false);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          provider: data.provider,
          topic: data.topic,
          expertsUsed: data.expertsUsed,
          mode: data.mode,
        },
      ]);

      if (data.topic && data.topic !== 'memory' && data.topic !== 'general') {
        setCurrentTopic(data.topic);
      }
      if (data.expertsUsed?.length > 0) setExpertsUsed(data.expertsUsed);
      if (data.hasExploreContent) setExploreAvailable(true);

      setSystemStatus(
        data.provider === 'Memory Manager'
          ? 'Memory updated ✓'
          : data.topic && data.topic !== 'general'
          ? `Teaching: ${data.topic} • ${data.provider}`
          : `Response from ${data.provider}`
      );
    } catch (error) {
      console.log(error);
      alert("AI request failed");
    } finally {
      setLoading(false);
    }
  }

  async function deleteFile(fileId: string, fileUrl: string) {
    try {
      const response = await fetch("/api/delete-project-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId, fileUrl }),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data.error || "Delete failed");
        return;
      }
      await loadFiles();
      setSystemStatus("File deleted");
    } catch (error) {
      console.log(error);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      askAI();
    }
  }

  function getMessageContent(msg: any): string {
    if (typeof msg.content === "string") return msg.content;
    if (msg.content?.answer) return msg.content.answer;
    return JSON.stringify(msg.content);
  }

  const markdownComponents = {
    p: ({ children }: any) => (
      <p style={{ margin: '0 0 10px', lineHeight: 1.7 }}>{children}</p>
    ),
    strong: ({ children }: any) => (
      <strong style={{ color: '#e2e8f0', fontWeight: 600 }}>{children}</strong>
    ),
    h2: ({ children }: any) => (
      <h2 style={{ fontSize: 16, fontWeight: 600, margin: '16px 0 8px', color: '#f1f5f9', borderBottom: '1px solid #1e293b', paddingBottom: 6 }}>{children}</h2>
    ),
    h3: ({ children }: any) => (
      <h3 style={{ fontSize: 14, fontWeight: 600, margin: '12px 0 6px', color: '#cbd5e1' }}>{children}</h3>
    ),
    ul: ({ children }: any) => (
      <ul style={{ paddingLeft: 20, margin: '6px 0 10px' }}>{children}</ul>
    ),
    ol: ({ children }: any) => (
      <ol style={{ paddingLeft: 20, margin: '6px 0 10px' }}>{children}</ol>
    ),
    li: ({ children }: any) => (
      <li style={{ margin: '4px 0', color: '#cbd5e1', lineHeight: 1.6 }}>{children}</li>
    ),
    hr: () => (
      <hr style={{ border: 'none', borderTop: '1px solid #1e293b', margin: '14px 0' }} />
    ),
    em: ({ children }: any) => (
      <em style={{ color: '#94a3b8' }}>{children}</em>
    ),
    code: ({ children }: any) => (
      <code style={{ background: '#0f172a', padding: '2px 6px', borderRadius: 4, fontSize: 12, color: '#38bdf8' }}>{children}</code>
    ),
    blockquote: ({ children }: any) => (
      <blockquote style={{ borderLeft: '3px solid #334155', paddingLeft: 12, margin: '8px 0', color: '#94a3b8' }}>{children}</blockquote>
    ),
  }

  return (
    <div style={{
      display: "flex",
      height: "100vh",
      background: "#020617",
      color: "white",
      overflow: "hidden",
      fontFamily: "Arial, sans-serif",
    }}>

      {/* ── LEFT SIDEBAR ── */}
      <div style={{
        width: 300,
        background: "#0f172a",
        borderRight: "1px solid #1e293b",
        padding: 20,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 20, margin: 0 }}>LearnOS 🚀</h1>
          <button
            onClick={() => router.push(`/project/${id}/overview`)}
            style={{
              background: "#1e293b",
              border: "1px solid #334155",
              color: "#94a3b8",
              padding: "6px 10px",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 11,
            }}
          >
            📊 Progress
          </button>
        </div>

        {/* Status */}
        <div style={{
          background: "#111827",
          padding: 14,
          borderRadius: 12,
          border: "1px solid #334155",
        }}>
          <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Status</div>
          <div style={{ color: "#38bdf8", fontSize: 13, lineHeight: 1.6 }}>{systemStatus}</div>

          {expertsUsed.length > 0 && (
            <div style={{ marginTop: 10, borderTop: "1px solid #1e293b", paddingTop: 10 }}>
              <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6 }}>Experts consulted</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {expertsUsed.map((e, i) => (
                  <div key={i} style={{
                    fontSize: 10,
                    padding: "2px 8px",
                    borderRadius: 99,
                    background: "#1e293b",
                    color: "#94a3b8",
                    border: "1px solid #334155",
                  }}>
                    {e}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Memory tip */}
        <div style={{
          background: "#111827",
          padding: 12,
          borderRadius: 10,
          border: "1px solid #1e293b",
          fontSize: 11,
          color: "#64748b",
          lineHeight: 1.6,
        }}>
          💡 <strong style={{ color: "#94a3b8" }}>Memory commands:</strong>
          <br />"forget that" · "clear chat history" · "forget [topic]"
        </div>

        {/* Upload */}
        <div>
          <div style={{ fontSize: 13, fontWeight: "bold", marginBottom: 10 }}>Upload Study Material</div>
          <input
            type="file"
            multiple
            onChange={uploadFile}
            style={{ fontSize: 12, width: "100%" }}
          />
          {uploading && (
            <div style={{ marginTop: 10, color: "#38bdf8", fontSize: 12 }}>
              ⏳ Processing and building AI memory...
            </div>
          )}
        </div>

        {/* Files */}
        <div>
          <div style={{ fontSize: 13, fontWeight: "bold", marginBottom: 10 }}>
            Project Files
            {files.length > 0 && (
              <span style={{
                marginLeft: 8,
                fontSize: 11,
                background: "#1e293b",
                padding: "2px 8px",
                borderRadius: 99,
                color: "#94a3b8",
              }}>
                {files.length}
              </span>
            )}
          </div>

          {files.length === 0 ? (
            <div style={{ color: "#64748b", fontSize: 12 }}>No files uploaded yet</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {files.map((file) => (
                <div key={file.id} style={{
                  background: "#111827",
                  border: "1px solid #1e293b",
                  padding: 12,
                  borderRadius: 10,
                }}>
                  <div style={{ fontSize: 11, lineHeight: 1.5, wordBreak: "break-word", color: "#e2e8f0", marginBottom: 8 }}>
                    {file.file_name.endsWith(".pdf") ? "📄" : file.file_name.endsWith(".docx") ? "📝" : "📎"} {file.file_name}
                  </div>
                  <button
                    onClick={() => deleteFile(file.id, file.file_url)}
                    style={{
                      background: "#ef444422",
                      border: "1px solid #ef444444",
                      color: "#ef4444",
                      padding: "4px 10px",
                      borderRadius: 6,
                      cursor: "pointer",
                      fontSize: 11,
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => router.push(`/project/${id}/quiz`)}
          style={{
            padding: "12px",
            background: "#7c3aed22",
            border: "1px solid #7c3aed44",
            borderRadius: 10,
            color: "#a78bfa",
            cursor: "pointer",
            fontSize: 13,
            fontWeight: "bold",
          }}
        >
          🧠 Practice Quiz
        </button>

      </div>

      {/* ── MAIN CHAT ── */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}>

        {/* Header */}
        <div style={{
          padding: "16px 24px",
          borderBottom: "1px solid #1e293b",
          background: "#0f172a",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>AI Learning Tutor</h2>
            <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 4 }}>
              {currentTopic
                ? `Currently teaching: ${currentTopic}`
                : "Adaptive AI tutoring • multi-model intelligence"}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {exploreAvailable && (
              <button
                onClick={() => { setQuestion("explore"); setTimeout(askAI, 50); }}
                style={{
                  padding: "8px 16px",
                  background: "#15803d22",
                  border: "1px solid #22c55e44",
                  borderRadius: 8,
                  color: "#22c55e",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: "bold",
                }}
              >
                🌍 Explore this topic
              </button>
            )}
            <button
              onClick={() => router.push(`/project/${id}/overview`)}
              style={{
                padding: "8px 16px",
                background: "#1e293b",
                border: "1px solid #334155",
                borderRadius: 8,
                color: "#94a3b8",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              📊 View Progress
            </button>
          </div>
        </div>

        {/* Chat messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 30px" }}>

          {messages.length === 0 && (
            <div style={{ textAlign: "center", marginTop: 80, color: "#94a3b8" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🚀</div>
              <h2 style={{ marginBottom: 12, color: 'white' }}>Start Learning</h2>
              <p style={{ marginBottom: 24, lineHeight: 1.8 }}>
                Upload your study materials and ask anything.<br />
                Type <strong style={{ color: "#a78bfa" }}>"explore"</strong> after any answer for deeper insights.<br />
                Type <strong style={{ color: "#f59e0b" }}>"forget that"</strong> to delete the last exchange.
              </p>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                {[
                  "Teach me the basics",
                  "Teach me from lesson 1",
                  "What are the key concepts?",
                  "What should I know for the exam?",
                  "Give me a summary of everything",
                  "What topics are most important?",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setQuestion(suggestion)}
                    style={{
                      padding: "8px 16px",
                      background: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: 99,
                      color: "#94a3b8",
                      cursor: "pointer",
                      fontSize: 13,
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                marginBottom: 24,
              }}
            >
              <div style={{
                maxWidth: "78%",
                background: msg.role === "user" ? "#2563eb" : "#111827",
                padding: "16px 20px",
                borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                border: "1px solid #1e293b",
              }}>
                <div style={{
                  fontSize: 11,
                  color: msg.role === "user" ? "#93c5fd" : "#64748b",
                  marginBottom: 8,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  flexWrap: "wrap",
                }}>
                  <span>
                    {msg.role === "user" ? "You" : `AI • ${msg.provider || "AI"}`}
                  </span>
                  {msg.topic && msg.role === "assistant" && msg.topic !== 'general' && msg.topic !== 'memory' && (
                    <span style={{
                      background: "#7c3aed22",
                      color: "#a78bfa",
                      padding: "1px 8px",
                      borderRadius: 99,
                      fontSize: 10,
                    }}>
                      {msg.topic}
                    </span>
                  )}
                  {msg.mode === "explore" && (
                    <span style={{
                      background: "#15803d22",
                      color: "#22c55e",
                      padding: "1px 8px",
                      borderRadius: 99,
                      fontSize: 10,
                    }}>
                      🌍 Explore
                    </span>
                  )}
                  {msg.provider === "Memory Manager" && (
                    <span style={{
                      background: "#f59e0b22",
                      color: "#f59e0b",
                      padding: "1px 8px",
                      borderRadius: 99,
                      fontSize: 10,
                    }}>
                      🗑️ Memory
                    </span>
                  )}
                </div>

                <div style={{ fontSize: 14 }}>
                  {msg.role === "user" ? (
                    <div style={{ lineHeight: 1.7, color: 'white' }}>{getMessageContent(msg)}</div>
                  ) : (
                    <ReactMarkdown components={markdownComponents}>
                      {getMessageContent(msg)}
                    </ReactMarkdown>
                  )}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 24 }}>
              <div style={{
                background: "#111827",
                border: "1px solid #1e293b",
                padding: "16px 20px",
                borderRadius: "18px 18px 18px 4px",
                maxWidth: "78%",
              }}>
                <div style={{ color: "#38bdf8", marginBottom: 8, fontSize: 12 }}>
                  Thinking...
                </div>
                <div style={{ color: "#64748b", lineHeight: 2, fontSize: 13 }}>
                  • Retrieving from your knowledge base<br />
                  • Filtering and verifying content<br />
                  • Crafting personalised response
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div style={{
          padding: 20,
          borderTop: "1px solid #1e293b",
          background: "#0f172a",
        }}>
          <div style={{ display: "flex", gap: 12 }}>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={3}
              placeholder='Ask anything... (Enter to send, Shift+Enter for new line)'
              style={{
                flex: 1,
                background: "#111827",
                color: "white",
                border: "1px solid #334155",
                borderRadius: 12,
                padding: 16,
                resize: "none",
                fontSize: 14,
                lineHeight: 1.7,
              }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button
                onClick={askAI}
                disabled={loading}
                style={{
                  flex: 1,
                  width: 120,
                  border: "none",
                  borderRadius: 12,
                  background: loading ? "#475569" : "#2563eb",
                  color: "white",
                  fontWeight: "bold",
                  cursor: loading ? "not-allowed" : "pointer",
                  fontSize: 14,
                }}
              >
                {loading ? "Thinking..." : "Ask AI"}
              </button>
              <button
                onClick={() => { setQuestion("explore"); setTimeout(askAI, 50); }}
                disabled={loading || !exploreAvailable}
                style={{
                  width: 120,
                  padding: "8px",
                  border: "1px solid #22c55e44",
                  borderRadius: 12,
                  background: exploreAvailable ? "#15803d22" : "#1e293b",
                  color: exploreAvailable ? "#22c55e" : "#475569",
                  cursor: exploreAvailable && !loading ? "pointer" : "not-allowed",
                  fontSize: 12,
                  fontWeight: "bold",
                }}
              >
                🌍 Explore
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT SIDEBAR ── */}
      <div style={{
        width: 280,
        background: "#0f172a",
        borderLeft: "1px solid #1e293b",
        padding: 20,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}>

        <h2 style={{ margin: 0, fontSize: 16 }}>Learning Intelligence</h2>

        {/* Session info */}
        <div style={{
          background: "#111827",
          border: "1px solid #1e293b",
          borderRadius: 12,
          padding: 16,
        }}>
          <div style={{ fontSize: 11, color: "#64748b", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            This Session
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span style={{ color: "#94a3b8" }}>Messages</span>
              <span style={{ color: "#e2e8f0" }}>{messages.length}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span style={{ color: "#94a3b8" }}>Current topic</span>
              <span style={{ color: "#a78bfa", maxWidth: 120, textAlign: "right", fontSize: 11 }}>
                {currentTopic || "—"}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span style={{ color: "#94a3b8" }}>Explore mode</span>
              <span style={{ color: exploreAvailable ? "#22c55e" : "#475569" }}>
                {exploreAvailable ? "Available ✓" : "Not yet"}
              </span>
            </div>
          </div>
        </div>

        {/* Memory commands */}
        <div style={{
          background: "#111827",
          border: "1px solid #f59e0b22",
          borderRadius: 12,
          padding: 16,
        }}>
          <div style={{ fontSize: 11, color: "#f59e0b", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Memory Commands
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 11, color: "#94a3b8", lineHeight: 1.7 }}>
            <div><strong style={{ color: "#f59e0b" }}>"forget that"</strong> — delete last exchange</div>
            <div><strong style={{ color: "#f59e0b" }}>"forget [topic]"</strong> — remove from concept map</div>
            <div><strong style={{ color: "#f59e0b" }}>"clear chat history"</strong> — fresh start</div>
            <div><strong style={{ color: "#f59e0b" }}>"clear quiz history"</strong> — reset scores</div>
          </div>
        </div>

        {/* How to use */}
        <div style={{
          background: "#111827",
          border: "1px solid #1e293b",
          borderRadius: 12,
          padding: 16,
        }}>
          <div style={{ fontSize: 11, color: "#64748b", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            How to use
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>
            <div>📄 <strong style={{ color: "#e2e8f0" }}>Upload PDFs</strong> — becomes the AI knowledge base</div>
            <div>💬 <strong style={{ color: "#e2e8f0" }}>Ask anything</strong> — AI teaches from your materials</div>
            <div>🌍 <strong style={{ color: "#e2e8f0" }}>Type "explore"</strong> — real-world applications</div>
            <div>🧠 <strong style={{ color: "#e2e8f0" }}>Take quizzes</strong> — track weak concepts</div>
            <div>🗺️ <strong style={{ color: "#e2e8f0" }}>Course Roadmap</strong> — in Progress tab</div>
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button
            onClick={() => router.push(`/project/${id}/overview`)}
            style={{
              padding: "10px 16px",
              background: "#2563eb22",
              border: "1px solid #2563eb44",
              borderRadius: 10,
              color: "#60a5fa",
              cursor: "pointer",
              fontSize: 13,
              textAlign: "left",
            }}
          >
            📊 View Progress Dashboard
          </button>
          <button
            onClick={() => router.push(`/project/${id}/overview?tab=roadmap`)}
            style={{
              padding: "10px 16px",
              background: "#15803d22",
              border: "1px solid #22c55e44",
              borderRadius: 10,
              color: "#22c55e",
              cursor: "pointer",
              fontSize: 13,
              textAlign: "left",
            }}
          >
            🗺️ Course Roadmap
          </button>
          <button
            onClick={() => router.push(`/project/${id}/quiz`)}
            style={{
              padding: "10px 16px",
              background: "#7c3aed22",
              border: "1px solid #7c3aed44",
              borderRadius: 10,
              color: "#a78bfa",
              cursor: "pointer",
              fontSize: 13,
              textAlign: "left",
            }}
          >
            🧠 Practice Quiz
          </button>
          <button
            onClick={() => router.push("/dashboard")}
            style={{
              padding: "10px 16px",
              background: "#111827",
              border: "1px solid #1e293b",
              borderRadius: 10,
              color: "#64748b",
              cursor: "pointer",
              fontSize: 13,
              textAlign: "left",
            }}
          >
            ← Back to Dashboard
          </button>
        </div>

      </div>
    </div>
  );
}