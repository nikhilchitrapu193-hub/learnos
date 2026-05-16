"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useParams } from "next/navigation";

export default function ProjectPage() {
  const params = useParams();

  const id = params.id as string;

  const [files, setFiles] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [question, setQuestion] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const [systemStatus, setSystemStatus] =
    useState(
      "AI Learning Workspace Ready"
    );

  const chatEndRef =
    useRef<HTMLDivElement>(null);

  // =========================
  // LOAD DATA
  // =========================

  useEffect(() => {
    loadFiles();
    loadMessages();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // =========================
  // LOAD FILES
  // =========================

  async function loadFiles() {
    try {
      const response = await fetch(
        "/api/project-files",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            projectId: id,
          }),
        }
      );

      const data =
        await response.json();

      if (Array.isArray(data)) {
        setFiles(data);
      } else {
        setFiles([]);
      }
    } catch (error) {
      console.log(error);
    }
  }

  // =========================
  // LOAD MESSAGES
  // =========================

  async function loadMessages() {
    try {
      const response = await fetch(
        "/api/get-project-messages",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            projectId: id,
          }),
        }
      );

      const data =
        await response.json();

      console.log(
        "MESSAGES:",
        data
      );

      // IMPORTANT FIX

      if (
        Array.isArray(
          data.messages
        )
      ) {
        setMessages(
          data.messages
        );
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.log(error);
    }
  }

  // =========================
  // UPLOAD FILES
  // =========================

  async function uploadFile(
    e: any
  ) {
    try {
      setUploading(true);

      setSystemStatus(
        "Uploading study material..."
      );

      const selectedFiles =
        e.target.files;

      if (
        !selectedFiles ||
        selectedFiles.length === 0
      ) {
        return;
      }

      for (const file of selectedFiles) {
        const formData =
          new FormData();

        formData.append(
          "file",
          file
        );

        formData.append(
          "projectId",
          id
        );

        // =====================
        // UPLOAD
        // =====================

        const uploadResponse =
          await fetch(
            "/api/project-upload",
            {
              method: "POST",
              body: formData,
            }
          );

        const uploadData =
          await uploadResponse.json();

        if (!uploadResponse.ok) {
          alert(
            uploadData.error ||
              "Upload failed"
          );

          continue;
        }

        // =====================
        // CREATE RAG
        // =====================

        setSystemStatus(
          `Building AI memory for ${file.name}...`
        );

        const ragResponse =
          await fetch(
            "/api/project-rag",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                pdfUrl:
                  uploadData.fileUrl,

                projectId: id,
              }),
            }
          );

        const ragData =
          await ragResponse.json();

        if (!ragResponse.ok) {
          alert(
            ragData.error ||
              "RAG failed"
          );
        }
      }

      await loadFiles();

      setSystemStatus(
        "Knowledge base ready"
      );

      alert(
        "Study materials processed successfully"
      );
    } catch (error) {
      console.log(error);

      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  }

  // =========================
  // ASK AI
  // =========================

  async function askAI() {
    try {
      if (!question.trim()) {
        return;
      }

      const userQuestion =
        question;

      setQuestion("");

      // optimistic UI

      setMessages((prev) => [
        ...prev,
        {
          role: "user",
          content:
            userQuestion,
        },
      ]);

      setLoading(true);

      setSystemStatus(
        "AI is analyzing your study material..."
      );

      const response = await fetch(
        "/api/project-chat",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            projectId: id,
            question:
              userQuestion,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        alert(
          data.error ||
            "AI request failed"
        );

        return;
      }

      // ADD AI RESPONSE DIRECTLY

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.answer,
          provider:
            data.provider,
        },
      ]);

      setSystemStatus(
        `Response generated using ${data.provider}`
      );
    } catch (error) {
      console.log(error);

      alert("AI request failed");
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // DELETE FILE
  // =========================

  async function deleteFile(
    fileId: string,
    fileUrl: string
  ) {
    try {
      const response = await fetch(
        "/api/delete-project-file",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            fileId,
            fileUrl,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        alert(
          data.error ||
            "Delete failed"
        );

        return;
      }

      await loadFiles();

      setSystemStatus(
        "File deleted"
      );
    } catch (error) {
      console.log(error);
    }
  }

  // =========================
  // UI
  // =========================

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "#020617",
        color: "white",
        overflow: "hidden",
        fontFamily:
          "Arial, sans-serif",
      }}
    >
      {/* ===================== */}
      {/* LEFT SIDEBAR */}
      {/* ===================== */}

      <div
        style={{
          width: 320,
          background: "#0f172a",
          borderRight:
            "1px solid #1e293b",
          padding: 20,
          overflowY: "auto",
        }}
      >
        <h1>
          LearnOS 🚀
        </h1>

        <p
          style={{
            color: "#94a3b8",
            fontSize: 12,
            marginTop: 10,
            wordBreak:
              "break-all",
          }}
        >
          Project ID: {id}
        </p>

        {/* STATUS */}

        <div
          style={{
            marginTop: 30,
            background: "#111827",
            padding: 16,
            borderRadius: 14,
            border:
              "1px solid #334155",
          }}
        >
          <h3>Status</h3>

          <p
            style={{
              color: "#38bdf8",
              marginTop: 10,
              lineHeight: 1.6,
            }}
          >
            {systemStatus}
          </p>
        </div>

        {/* UPLOAD */}

        <div
          style={{
            marginTop: 30,
          }}
        >
          <h3>
            Upload Study Material
          </h3>

          <input
            type="file"
            multiple
            onChange={uploadFile}
            style={{
              marginTop: 15,
            }}
          />

          {uploading && (
            <div
              style={{
                marginTop: 15,
                color: "#38bdf8",
              }}
            >
              Processing PDFs and building AI memory...
            </div>
          )}
        </div>

        {/* FILES */}

        <div
          style={{
            marginTop: 30,
          }}
        >
          <h3>
            Project Files
          </h3>

          {files.length === 0 && (
            <p
              style={{
                color: "#94a3b8",
                marginTop: 15,
              }}
            >
              No files uploaded
            </p>
          )}

          {files.map((file) => (
            <div
              key={file.id}
              style={{
                background:
                  "#111827",
                border:
                  "1px solid #334155",
                padding: 15,
                borderRadius: 14,
                marginTop: 15,
              }}
            >
              <p
                style={{
                  lineHeight: 1.5,
                  wordBreak:
                    "break-word",
                }}
              >
                {
                  file.file_name
                }
              </p>

              <button
                onClick={() =>
                  deleteFile(
                    file.id,
                    file.file_url
                  )
                }
                style={{
                  marginTop: 15,
                  background:
                    "#ef4444",
                  border: "none",
                  color: "white",
                  padding:
                    "8px 14px",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ===================== */}
      {/* MAIN CHAT */}
      {/* ===================== */}

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection:
            "column",
          overflow: "hidden",
        }}
      >
        {/* HEADER */}

        <div
          style={{
            padding: 20,
            borderBottom:
              "1px solid #1e293b",
            background: "#0f172a",
          }}
        >
          <h2>
            AI Learning Tutor
          </h2>

          <p
            style={{
              color: "#94a3b8",
              marginTop: 8,
            }}
          >
            Adaptive AI tutoring powered by multi-model intelligence
          </p>
        </div>

        {/* CHAT */}

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: 30,
          }}
        >
          {messages.length === 0 && (
            <div
              style={{
                textAlign:
                  "center",
                marginTop: 100,
                color: "#94a3b8",
              }}
            >
              <h2>
                Start Learning 🚀
              </h2>

              <p
                style={{
                  marginTop: 15,
                }}
              >
                Upload study material and ask your first question.
              </p>
            </div>
          )}

          {messages.map(
            (
              msg,
              index
            ) => (
              <div
                key={index}
                style={{
                  display:
                    "flex",
                  justifyContent:
                    msg.role ===
                    "user"
                      ? "flex-end"
                      : "flex-start",
                  marginBottom: 25,
                }}
              >
                <div
                  style={{
                    maxWidth:
                      "75%",
                    background:
                      msg.role ===
                      "user"
                        ? "#2563eb"
                        : "#111827",
                    padding: 18,
                    borderRadius: 18,
                    border:
                      "1px solid #334155",
                    lineHeight: 1.8,
                    whiteSpace:
                      "pre-wrap",
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      color:
                        "#cbd5e1",
                      marginBottom: 10,
                    }}
                  >
                    {msg.role ===
                    "user"
                      ? "You"
                      : `AI • ${
                          msg.provider ||
                          "AI"
                        }`}
                  </div>

                  {msg.content}{typeof msg.content === 'string' ? msg.content : msg.content?.answer || JSON.stringify(msg.content)}
                </div>
              </div>
            )
          )}

          {/* LOADING */}

          {loading && (
            <div
              style={{
                display:
                  "flex",
                justifyContent:
                  "flex-start",
              }}
            >
              <div
                style={{
                  background:
                    "#111827",
                  border:
                    "1px solid #334155",
                  padding: 18,
                  borderRadius: 18,
                  maxWidth:
                    "75%",
                }}
              >
                <div
                  style={{
                    color:
                      "#38bdf8",
                    marginBottom: 10,
                  }}
                >
                  AI is thinking...
                </div>

                <div
                  style={{
                    color:
                      "#94a3b8",
                    lineHeight: 1.8,
                  }}
                >
                  • Retrieving concepts
                  <br />
                  • Analyzing PDFs
                  <br />
                  • Generating adaptive tutoring response
                </div>
              </div>
            </div>
          )}

          <div
            ref={chatEndRef}
          />
        </div>

        {/* INPUT */}

        <div
          style={{
            padding: 20,
            borderTop:
              "1px solid #1e293b",
            background: "#0f172a",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 15,
            }}
          >
            <textarea
              value={question}
              onChange={(e) =>
                setQuestion(
                  e.target.value
                )
              }
              rows={4}
              placeholder="Ask AI Tutor anything..."
              style={{
                flex: 1,
                background:
                  "#111827",
                color: "white",
                border:
                  "1px solid #334155",
                borderRadius: 14,
                padding: 18,
                resize: "none",
                fontSize: 15,
                lineHeight: 1.7,
              }}
            />

            <button
              onClick={askAI}
              disabled={loading}
              style={{
                width: 160,
                border: "none",
                borderRadius: 14,
                background:
                  loading
                    ? "#475569"
                    : "#2563eb",
                color: "white",
                fontWeight:
                  "bold",
                cursor: "pointer",
              }}
            >
              {loading
                ? "Thinking..."
                : "Ask AI"}
            </button>
          </div>
        </div>
      </div>

      {/* ===================== */}
      {/* RIGHT SIDEBAR */}
      {/* ===================== */}

      <div
        style={{
          width: 320,
          background: "#0f172a",
          borderLeft:
            "1px solid #1e293b",
          padding: 20,
          overflowY: "auto",
        }}
      >
        <h2>
          Learning Intelligence
        </h2>

        {/* ROADMAP */}

        <div
          style={{
            marginTop: 25,
            background: "#111827",
            border:
              "1px solid #334155",
            borderRadius: 14,
            padding: 18,
          }}
        >
          <h3>
            Learning Roadmap
          </h3>

          <div
            style={{
              marginTop: 15,
              lineHeight: 2,
            }}
          >
            <div>
              ✅ Upload study material
            </div>

            <div>
              ✅ Ask AI tutor questions
            </div>

            <div>
              ⬜ Generate quizzes
            </div>

            <div>
              ⬜ Track weak concepts
            </div>

            <div>
              ⬜ Personalized revision
            </div>

            <div>
              ⬜ Exam readiness analysis
            </div>
          </div>
        </div>

        {/* EXAM INTELLIGENCE */}

        <div
          style={{
            marginTop: 25,
            background: "#111827",
            border:
              "1px solid #334155",
            borderRadius: 14,
            padding: 18,
          }}
        >
          <h3>
            Exam Intelligence
          </h3>

          <div
            style={{
              marginTop: 15,
              color: "#94a3b8",
              lineHeight: 1.8,
            }}
          >
            Adaptive exam analysis
            will activate after:
            <br />
            • more tutor interactions
            <br />
            • quiz performance
            <br />
            • weak-topic detection
            <br />
            • revision tracking
          </div>
        </div>
      </div>
    </div>
  );
}