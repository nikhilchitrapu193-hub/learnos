"use client";

import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";

import { useRouter } from "next/navigation";

type Project = {
  id: string;
  name: string;
  description: string;
};

export default function Dashboard() {
  const router = useRouter();

  const [email, setEmail] =
    useState("");

  const [projects, setProjects] =
    useState<Project[]>([]);

  const [projectName, setProjectName] =
    useState("");

  const [
    projectDescription,
    setProjectDescription,
  ] = useState("");

  useEffect(() => {
    getUser();
    fetchProjects();
  }, []);

  async function getUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");

      return;
    }

    setEmail(user.email || "");
  }

  async function fetchProjects() {
    const { data, error } =
      await supabase
        .from("projects")
        .select("*")
        .order("created_at", {
          ascending: false,
        });

    if (error) {
      console.log(error);

      return;
    }

    setProjects(data || []);
  }

  async function createProject() {
    if (!projectName) {
      alert("Enter project name");

      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("User not found");

      return;
    }

    const { error } =
      await supabase
        .from("projects")
        .insert([
          {
            name: projectName,
            description:
              projectDescription,
            user_id: user.id,
          },
        ]);

    if (error) {
      alert(error.message);

      return;
    }

    setProjectName("");

    setProjectDescription("");

    fetchProjects();
  }

  async function deleteProject(
    id: string
  ) {
    const confirmed = confirm(
      "Delete project?"
    );

    if (!confirmed) return;

    const { error } =
      await supabase
        .from("projects")
        .delete()
        .eq("id", id);

    if (error) {
      alert(error.message);

      return;
    }

    fetchProjects();
  }

  async function logout() {
    await supabase.auth.signOut();

    router.push("/login");
  }

  return (
    <div
      style={{
        backgroundColor: "#0f172a",
        minHeight: "100vh",
        color: "white",
        padding: "40px",
        fontFamily: "Arial",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
          marginBottom: "40px",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "42px",
            }}
          >
            LearnOS 🚀
          </h1>

          <p
            style={{
              color: "#cbd5e1",
            }}
          >
            {email}
          </p>
        </div>

        <button
          onClick={logout}
          style={{
            padding: "12px 20px",
            backgroundColor: "#dc2626",
            border: "none",
            borderRadius: "10px",
            color: "white",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      <div
        style={{
          backgroundColor: "#1e293b",
          padding: "30px",
          borderRadius: "16px",
          marginBottom: "40px",
        }}
      >
        <h2
          style={{
            marginBottom: "20px",
          }}
        >
          Create Project
        </h2>

        <input
          type="text"
          placeholder="Project Name"
          value={projectName}
          onChange={(e) =>
            setProjectName(
              e.target.value
            )
          }
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "10px",
            border: "none",
            marginBottom: "20px",
            fontSize: "16px",
          }}
        />

        <textarea
          placeholder="Project Description"
          value={projectDescription}
          onChange={(e) =>
            setProjectDescription(
              e.target.value
            )
          }
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "10px",
            border: "none",
            marginBottom: "20px",
            fontSize: "16px",
            minHeight: "100px",
          }}
        />

        <button
          onClick={createProject}
          style={{
            padding: "14px 20px",
            backgroundColor: "#2563eb",
            border: "none",
            borderRadius: "10px",
            color: "white",
            cursor: "pointer",
          }}
        >
          Create Project
        </button>
      </div>

      <h2
        style={{
          marginBottom: "20px",
        }}
      >
        Your Projects
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fill,minmax(300px,1fr))",
          gap: "20px",
        }}
      >
        {projects.map((project) => (
          <div
            key={project.id}
            style={{
              backgroundColor:
                "#1e293b",
              padding: "25px",
              borderRadius: "16px",
            }}
          >
            <h3
              style={{
                marginBottom: "10px",
              }}
            >
              {project.name}
            </h3>

            <p
              style={{
                color: "#cbd5e1",
                marginBottom: "20px",
              }}
            >
              {project.description}
            </p>

            <button
              onClick={() =>
                router.push(
                  `/project/${project.id}`
                )
              }
              style={{
                padding:
                  "10px 16px",
                backgroundColor:
                  "#16a34a",
                border: "none",
                borderRadius: "10px",
                color: "white",
                cursor: "pointer",
                marginRight: "10px",
              }}
            >
              Open
            </button>

            <button
              onClick={() =>
                deleteProject(
                  project.id
                )
              }
              style={{
                padding:
                  "10px 16px",
                backgroundColor:
                  "#dc2626",
                border: "none",
                borderRadius: "10px",
                color: "white",
                cursor: "pointer",
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}