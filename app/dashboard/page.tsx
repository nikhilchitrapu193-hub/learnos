"use client";

// app/dashboard/page.tsx  <- REPLACE
// Home. Three things, in the order a student needs them:
//   1. the NCERT Mathematics course, which every signed-in user has,
//   2. what is due today and the active study plans,
//   3. the student's own courses built from uploaded material.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAuth } from "@/lib/supabase";
import AppHeader from "@/app/components/AppHeader";
import { GRADES } from "@/lib/learn-catalog";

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

type GradeSummary = { grade: number; book: string; chapters: number; topics: number; lessons: number; done: number };
type CourseSummary = { grades: GradeSummary[]; last_grade: number | null };

const GRADE_KEY = "learnos-grade";

function storedGrade(): number | null {
  try {
    const v = Number(window.localStorage.getItem(GRADE_KEY));
    return GRADES.includes(v) ? v : null;
  } catch {
    return null;
  }
}

export default function Dashboard() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [goals, setGoals] = useState<GoalSummary[]>([]);
  const [today, setToday] = useState<TodayData | null>(null);
  const [course, setCourse] = useState<CourseSummary | null>(null);
  const [courseError, setCourseError] = useState(false);
  const [grade, setGrade] = useState(10);

  useEffect(() => {
    getUser(); fetchProjects(); fetchToday(); fetchGoals(); fetchCourse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function getUser() {
    const { data: { user } } = await getAuth().getUser();
    if (!user) router.push("/login");
  }

  async function fetchCourse() {
    try {
      const res = await fetch("/api/learn/summary");
      if (!res.ok) { setCourseError(true); return; }
      const data: CourseSummary = await res.json();
      setCourse(data);
      setGrade(storedGrade() ?? data.last_grade ?? 10);
    } catch {
      setCourseError(true);
    }
  }

  function chooseGrade(g: number) {
    setGrade(g);
    try { window.localStorage.setItem(GRADE_KEY, String(g)); } catch { /* storage is optional */ }
  }

  async function fetchToday() {
    try {
      const res = await fetch("/api/dashboard-today");
      if (res.ok) setToday(await res.json());
    } catch { /* the strip is simply not shown */ }
  }

  function startReview(session: ReviewSession) {
    const topicsParam = encodeURIComponent(session.topics.slice(0, 10).join(","));
    router.push(`/project/${session.projectId}/quiz?mode=review&topics=${topicsParam}`);
  }

  async function fetchGoals() {
    try {
      const res = await fetch("/api/study-plan");
      if (res.ok) setGoals(await res.json());
    } catch { /* the section is simply not shown */ }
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
    if (!confirm("Delete this course and everything in it?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    fetchProjects();
  }

  const g = course?.grades.find(x => x.grade === grade) ?? null;
  const percent = g && g.topics > 0 ? Math.round((g.done / g.topics) * 100) : 0;
  const courseText = g
    ? `${g.book}. ${g.chapters} chapters and ${g.topics} topics, in textbook order. Every topic opens: ` +
      (g.lessons > 0 ? `${g.lessons} as full lessons, the rest as topic pages` : "for now as a topic page") +
      " with the textbook's own line and, where one fits, a figure you can change."
    : "";
  const showToday = !!today && (today.dueCount > 0 || !!today.nextConcept || today.studyStreak > 0);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)", color: "var(--text-primary)" }}>
      <AppHeader />
      <main className="page">

        {/* 1. The NCERT course every user has */}
        <section className="panel ncert-course" aria-labelledby="ncert-title">
          <div className="ncert-course__main">
            <h1 id="ncert-title" className="ncert-course__title">NCERT Mathematics, Class {grade}</h1>
            {g ? (
              <p className="ncert-course__text">{courseText}</p>
            ) : (
              <p className="ncert-course__text">
                {courseError ? "The course list could not be loaded. Stop the server, start it again and reload this page." : "Loading the course..."}
              </p>
            )}
            <div className="class-picker" role="tablist" aria-label="Choose your class">
              {GRADES.map(n => (
                <button key={n} type="button" role="tab" aria-selected={n === grade} onClick={() => chooseGrade(n)}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="ncert-course__side">
            <div>
              <div className="today__figure">{g ? `${g.done} of ${g.topics}` : "-"}</div>
              <div className="today__label">topics you have marked as done</div>
            </div>
            <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Course progress">
              <span style={{ width: `${percent}%` }} />
            </div>
            <Link href={`/learn?grade=${grade}`} className="btn btn--primary">
              {g && g.done > 0 ? `Continue Class ${grade}` : `Start Class ${grade}`}
            </Link>
          </div>
        </section>

        {/* 2. Today */}
        {showToday && today && (
          <>
            <div className="section-head">
              <h2 className="section-title">Today</h2>
            </div>
            <div className="panel today">
              {today.studyStreak > 0 && (
                <div>
                  <div className="today__figure" style={{ color: "var(--amber)" }}>{today.studyStreak}</div>
                  <div className="today__label">day streak</div>
                </div>
              )}
              {today.dueCount > 0 ? (
                <div>
                  <div className="today__figure">{today.dueCount}</div>
                  <div className="today__label">
                    {today.dueCount === 1 ? "concept" : "concepts"} to review, about {today.estimatedMinutes} min
                  </div>
                </div>
              ) : (
                <div>
                  <div className="today__figure" style={{ color: "var(--green)", fontSize: 18 }}>Nothing due</div>
                  <div className="today__label">you are up to date with reviews</div>
                </div>
              )}
              <div style={{ flex: 1 }} />
              {today.reviewSessions && today.reviewSessions.length > 0 && (
                <button type="button" className="btn btn--primary" onClick={() => startReview(today.reviewSessions[0])}>
                  Review {today.reviewSessions[0].count} in {today.reviewSessions[0].projectName}
                </button>
              )}
              {(!today.reviewSessions || today.reviewSessions.length === 0) && today.nextConcept && (
                <button type="button" className="btn btn--primary" onClick={() => router.push(`/project/${today.nextConcept!.projectId}`)}>
                  Continue {today.nextConcept.topic}
                </button>
              )}
            </div>
          </>
        )}

        {/* Study plans */}
        <div className="section-head">
          <h2 className="section-title">Study plans</h2>
          <button type="button" className="btn btn--small" onClick={() => router.push("/goal/new")}>New study plan</button>
        </div>
        {goals.length === 0 && loaded && (
          <div className="notice">
            No study plan yet. Set an exam or a date and LearnOS lays out what to study each day.
          </div>
        )}
        {goals.map(goal => {
          const daysLeft = goal.exam_date
            ? Math.max(0, Math.ceil((new Date(goal.exam_date).getTime() - Date.now()) / 86400000))
            : null;
          const subjects = goal.goal_projects.map(gp => gp.subject).filter(Boolean).join(", ");
          return (
            <button key={goal.id} type="button" className="panel plan-row" onClick={() => router.push("/goal/" + goal.id)}>
              <span>
                <span style={{ display: "block", fontWeight: 650, fontSize: 16 }}>{goal.goal_name}</span>
                {subjects && <span className="today__label">{subjects}</span>}
              </span>
              <span style={{ display: "flex", gap: 22, alignItems: "center", textAlign: "center" }}>
                <span>
                  <span className="today__figure" style={{ display: "block", fontSize: 20, color: "var(--green)" }}>{goal.exam_readiness ?? 0}%</span>
                  <span className="today__label">ready</span>
                </span>
                {(goal.current_streak ?? 0) > 0 && (
                  <span>
                    <span className="today__figure" style={{ display: "block", fontSize: 20, color: "var(--amber)" }}>{goal.current_streak}</span>
                    <span className="today__label">day streak</span>
                  </span>
                )}
                {daysLeft !== null && (
                  <span>
                    <span className="today__figure" style={{ display: "block", fontSize: 20, color: daysLeft < 30 ? "var(--amber)" : "var(--text-primary)" }}>{daysLeft}</span>
                    <span className="today__label">days left</span>
                  </span>
                )}
              </span>
            </button>
          );
        })}

        {/* 3. The student's own courses */}
        <div className="section-head">
          <h2 className="section-title">Your own courses</h2>
          <span className="section-note">Upload notes or a PDF and study it with the AI tutor.</span>
        </div>
        <div className="course-grid">
          {projects.map(p => (
            <div key={p.id} className="panel course-card">
              <h3 className="course-card__name">{p.name}</h3>
              <p className="course-card__desc">{p.description || "No goal set"}</p>
              <div className="course-card__actions">
                <button type="button" className="btn btn--primary btn--small" style={{ flex: 1 }} onClick={() => router.push(`/project/${p.id}`)}>
                  Open
                </button>
                <button type="button" className="btn btn--quiet btn--small" onClick={() => deleteProject(p.id)}>Delete</button>
              </div>
            </div>
          ))}
          <button type="button" className="panel course-card course-card--new" onClick={() => setShowForm(true)}>
            <span style={{ fontSize: 26, lineHeight: 1, color: "var(--accent)" }}>+</span>
            <span>New course</span>
            {projects.length === 0 && loaded && (
              <span style={{ fontWeight: 400, fontSize: 14, color: "var(--text-muted)" }}>
                You have no courses of your own yet.
              </span>
            )}
          </button>
        </div>
      </main>

      {showForm && (
        <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="new-course-title">
            <h2 id="new-course-title" className="section-title" style={{ marginBottom: 20 }}>New course</h2>
            <div style={{ marginBottom: 18 }}>
              <label className="field-label" htmlFor="course-name">Course name</label>
              <input
                id="course-name"
                value={projectName}
                onChange={e => setProjectName(e.target.value)}
                placeholder="Class 10 Science, Six Sigma Yellow Belt"
                autoFocus
                onKeyDown={e => e.key === "Enter" && createProject()}
              />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label className="field-label" htmlFor="course-goal">Goal (optional)</label>
              <input
                id="course-goal"
                value={projectDescription}
                onChange={e => setProjectDescription(e.target.value)}
                placeholder="Finish the syllabus before the half-yearly exam"
              />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="button" className="btn btn--primary" style={{ flex: 1 }} onClick={createProject} disabled={creating || !projectName.trim()}>
                {creating ? "Creating..." : "Create course"}
              </button>
              <button type="button" className="btn btn--quiet" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
