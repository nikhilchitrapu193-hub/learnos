"use client";

import { useEffect, useState } from "react";
import { supabase, getAuth } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Project = { id: string; name: string; description: string; created_at?: string };

type GoalSummary = {
  id: string
  goal_name: string
  exam_date: string | null
  exam_readiness: number
  knowledge_velocity: number | null
  status: string
  goal_type: string
  current_streak: number
  longest_streak: number
  goal_projects: Array<{ subject: string | null }>
};

type ReviewSession = { projectId: string; projectName: string; topics: string[]; count: number };
type TodayData = {
  dueCount: number;
  reviewSessions: ReviewSession[];
  nextConcept: { projectId: string; projectName: string; topic: string } | null;
  studyStreak: number;
  estimatedMinutes: number;
  totalProjects: number;
};

export default function Dashboard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [goals, setGoals] = useState<GoalSummary[]>([]);
  const [today, setToday] = useState<TodayData | null>(null);

  useEffect(() => { getUser(); fetchProjects(); fetchToday(); fetchGoals(); }, []);

  async function fetchToday() {
    try {
      const res = await fetch("/api/dashboard-today");
      if (res.ok) setToday(await res.json());
    } catch {}
  }

  function startReview(session: ReviewSession) {
    const topicsParam = encodeURIComponent(session.topics.slice(0, 10).join(","));
    router.push(`/project/${session.projectId}/quiz?mode=review&topics=${topicsParam}`);
  }

  async function fetchGoals() {
    try {
      const res = await fetch('/api/study-plan');
      if (res.ok) setGoals(await res.json());
    } catch {}
  }

  async function getUser() {
    const { data: { user } } = await getAuth().getUser();
    if (!user) { router.push("/login"); return; }
    setEmail(user.email || "");
  }

  async function fetchProjects() {
    try {
      const res = await fetch("/api/projects");
      if (res.ok) setProjects(await res.json());
    } finally {
      setLoaded(true);
    }
  }

  async function createProject() {
    if (!projectName.trim()) return;
    setCreating(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: projectName, description: projectDescription }),
    });
    setCreating(false);
    if (res.ok) {
      setProjectName(""); setProjectDescription(""); setShowForm(false);
      fetchProjects();
    }
  }

  async function deleteProject(id: string) {
    if (!confirm("Delete this project and all its data?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    fetchProjects();
  }

  async function logout() {
    await getAuth().signOut();
    router.push("/login");
  }

  const C = {
    page: { minHeight: "100vh", background: "var(--bg-base)", color: "var(--text-primary)", fontFamily: "var(--font-sans)" },
    nav: { background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", padding: "0 32px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" },
    logo: { fontSize: 18, fontWeight: 700, letterSpacing: "-0.5px", background: "linear-gradient(135deg, #2f81f7 0%, #8b5cf6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
    body: { maxWidth: 960, margin: "0 auto", padding: "40px 24px" },
    header: { marginBottom: 40 },
    headerTitle: { fontSize: 28, fontWeight: 700, letterSpacing: "-0.5px", marginBottom: 6 },
    headerSub: { color: "var(--text-secondary)", fontSize: 14 },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20, marginTop: 32 },
    projectCard: { background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, cursor: "pointer", transition: "border-color 0.15s, box-shadow 0.15s", position: "relative" as const },
    projectName: { fontSize: 16, fontWeight: 600, marginBottom: 8, color: "var(--text-primary)" },
    projectDesc: { fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: 20, minHeight: 40 },
    actions: { display: "flex", gap: 8 },
    openBtn: { flex: 1, background: "var(--accent)", color: "white", border: "none", borderRadius: "var(--radius-md)", padding: "9px 0", fontSize: 13, fontWeight: 600, cursor: "pointer" },
    deleteBtn: { background: "transparent", color: "var(--text-muted)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "9px 14px", fontSize: 12, cursor: "pointer" },
    newCard: { background: "var(--bg-elevated)", border: "1px dashed var(--border)", borderRadius: "var(--radius-lg)", padding: 24, cursor: "pointer", display: "flex", flexDirection: "column" as const, alignItems: "center", justifyContent: "center", minHeight: 160, transition: "border-color 0.15s", gap: 8 },
    newCardText: { fontSize: 14, color: "var(--text-secondary)", fontWeight: 500 },
    modal: { position: "fixed" as const, inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 24 },
    modalBox: { background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", padding: 32, width: "100%", maxWidth: 440, boxShadow: "var(--shadow-lg)" },
    modalTitle: { fontSize: 20, fontWeight: 700, marginBottom: 24 },
    label: { fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase" as const, letterSpacing: "0.05em", display: "block", marginBottom: 8 },
    formGroup: { marginBottom: 20 },
    modalActions: { display: "flex", gap: 12, marginTop: 28 },
  };

  return (
    <div style={C.page}>
      <nav style={C.nav}>
        <span style={C.logo}>LearnOS</span>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{email}</span>
          <button onClick={() => router.push("/settings")} style={{ background: "transparent", border: "1px solid var(--border)", color: "var(--text-secondary)", padding: "6px 14px", borderRadius: "var(--radius-md)", cursor: "pointer", fontSize: 13 }}>
            Settings
          </button>
          <button onClick={logout} style={{ background: "transparent", border: "1px solid var(--border)", color: "var(--text-secondary)", padding: "6px 14px", borderRadius: "var(--radius-md)", cursor: "pointer", fontSize: 13 }}>
            Sign out
          </button>
        </div>
      </nav>

      <div style={C.body}>
        <div style={C.header}>
          <h1 style={C.headerTitle}>Your courses</h1>
          <p style={C.headerSub}>Upload any study material and LearnOS builds an AI tutor for it</p>
        </div>

        {today && (today.dueCount > 0 || today.nextConcept || today.studyStreak > 0) && (
          <div style={{
            background: "var(--bg-surface)", border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)", padding: "20px 24px", marginBottom: 32,
            display: "flex", flexWrap: "wrap", alignItems: "center", gap: 24,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Today</div>
            </div>

            {today.studyStreak > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 22, fontWeight: 700, color: "var(--amber)" }}>{today.studyStreak}</span>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>day streak</span>
              </div>
            )}

            {today.dueCount > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 22, fontWeight: 700, color: "var(--accent)" }}>{today.dueCount}</span>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{today.dueCount === 1 ? "concept" : "concepts"} due ~{today.estimatedMinutes} min</span>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "var(--green)" }}>All caught up</span>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>nothing due - keep learning</span>
              </div>
            )}

            <div style={{ flex: 1 }} />

            {today.reviewSessions && today.reviewSessions.length > 0 && (
              <button
                onClick={() => startReview(today.reviewSessions[0])}
                style={{ background: "var(--accent)", color: "white", border: "none", borderRadius: "var(--radius-md)", padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
              >
                Review {today.reviewSessions[0].count} due in {today.reviewSessions[0].projectName}
              </button>
            )}

            {(!today.reviewSessions || today.reviewSessions.length === 0) && today.nextConcept && (
              <button
                onClick={() => router.push(`/project/${today.nextConcept!.projectId}`)}
                style={{ background: "var(--accent)", color: "white", border: "none", borderRadius: "var(--radius-md)", padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
              >
                Continue {today.nextConcept.topic}
              </button>
            )}
          </div>
        )}

        {/* Goals / Study Plans */}
        {goals.length > 0 && (
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Active study plans</h2>
              <button
                onClick={() => router.push('/goal/new')}
                style={{ fontSize: 12, padding: '6px 14px', borderRadius: 8, background: 'var(--accent)', color: '#0d1117', border: 'none', cursor: 'pointer', fontWeight: 600 }}
              >
                + New goal
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {goals.map(g => {
                const daysLeft = g.exam_date
                  ? Math.max(0, Math.ceil((new Date(g.exam_date).getTime() - Date.now()) / 86400000))
                  : null
                const subjects = g.goal_projects.map(gp => gp.subject).filter(Boolean).join(' · ')
                return (
                  <div
                    key={g.id}
                    onClick={() => router.push('/goal/' + g.id)}
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px 16px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{g.goal_name}</div>
                      {subjects && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{subjects}</div>}
                    </div>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--green)' }}>{g.exam_readiness ?? 0}%</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>ready</div>
                      </div>
                      {(g.current_streak ?? 0) > 0 && (
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--amber)' }}>{g.current_streak}🔥</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>streak</div>
                        </div>
                      )}
                      {daysLeft !== null && (
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 18, fontWeight: 700, color: daysLeft < 30 ? 'var(--amber)' : 'var(--accent)' }}>{daysLeft}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>days</div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
        {goals.length === 0 && loaded && (
          <div style={{ marginBottom: 20, padding: '16px 18px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Set a study goal</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Get a daily AI-powered plan toward your exam or certification.</div>
            </div>
            <button
              onClick={() => router.push('/goal/new')}
              style={{ fontSize: 13, padding: '8px 16px', borderRadius: 8, background: 'var(--accent)', color: '#0d1117', border: 'none', cursor: 'pointer', fontWeight: 600, flexShrink: 0 }}
            >
              Get started
            </button>
          </div>
        )}

        <div style={C.grid}>
          {projects.length === 0 && loaded && (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px 24px", color: "var(--text-muted)" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>[books]</div>
              <div style={{ fontSize: 18, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>No courses yet</div>
              <div style={{ fontSize: 14, marginBottom: 24 }}>Create your first course and upload your study materials to get started.</div>
            </div>
          )}
          {projects.map(p => (
            <div
              key={p.id}
              style={C.projectCard}
              onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--accent)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 0 0 1px var(--accent), var(--shadow-md)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "none"; }}
            >
              <div style={C.projectName}>{p.name}</div>
              <div style={C.projectDesc}>{p.description || "No description"}</div>
              <div style={C.actions}>
                <button style={C.openBtn} onClick={() => router.push(`/project/${p.id}`)}>
                  Open
                </button>
                <button style={C.deleteBtn} onClick={() => deleteProject(p.id)}>Delete</button>
              </div>
            </div>
          ))}

          <div
            style={C.newCard}
            onClick={() => setShowForm(true)}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--accent)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; }}
          >
            <div style={{ fontSize: 28, color: "var(--accent)" }}>+</div>
            <div style={C.newCardText}>New course</div>
          </div>
        </div>
      </div>

      {showForm && (
        <div style={C.modal} onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div style={C.modalBox}>
            <div style={C.modalTitle}>Create new course</div>
            <div style={C.formGroup}>
              <label style={C.label}>Course name *</label>
              <input
                value={projectName}
                onChange={e => setProjectName(e.target.value)}
                placeholder="e.g. Six Sigma Yellow Belt, AWS Cloud Practitioner..."
                autoFocus
                onKeyDown={e => e.key === 'Enter' && createProject()}
              />
            </div>
            <div style={C.formGroup}>
              <label style={C.label}>Goal (optional)</label>
              <input
                value={projectDescription}
                onChange={e => setProjectDescription(e.target.value)}
                placeholder="e.g. Pass the exam by July 2026"
              />
            </div>
            <div style={C.modalActions}>
              <button
                onClick={createProject}
                disabled={creating || !projectName.trim()}
                style={{ ...C.openBtn, flex: 1, opacity: (!projectName.trim() || creating) ? 0.5 : 1 }}
              >
                {creating ? "Creating..." : "Create course"}
              </button>
              <button onClick={() => setShowForm(false)} style={{ ...C.deleteBtn, padding: "9px 20px" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
