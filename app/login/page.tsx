"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session) {
      router.push("/dashboard");
    }
  }

  async function signUp() {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        alert(error.message);
        setLoading(false);
        return;
      }

      alert("Account created successfully");
      setLoading(false);
    } catch (error: any) {
      console.log(error);
      alert(error.message);
      setLoading(false);
    }
  }

  async function login() {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert(error.message);
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      setLoading(false);
    } catch (error: any) {
      console.log(error);
      alert(error.message);
      setLoading(false);
    }
  }

  async function googleLogin() {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: "http://localhost:3000/dashboard",
        },
      });

      if (error) {
        alert(error.message);
      }
    } catch (error: any) {
      console.log(error);
      alert(error.message);
    }
  }

  return (
    <div
      style={{
        background: "linear-gradient(to right, #0f172a, #111827)",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
        fontFamily: "Arial",
      }}
    >
      <div
        style={{
          width: "420px",
          backgroundColor: "#1e293b",
          padding: "40px",
          borderRadius: "16px",
          boxShadow: "0px 0px 20px rgba(0,0,0,0.5)",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            marginBottom: "10px",
            fontSize: "36px",
          }}
        >
          LearnOS 🚀
        </h1>

        <p
          style={{
            textAlign: "center",
            marginBottom: "30px",
            color: "#cbd5e1",
          }}
        >
          AI Learning Platform
        </p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "20px",
            borderRadius: "10px",
            border: "none",
            fontSize: "16px",
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "20px",
            borderRadius: "10px",
            border: "none",
            fontSize: "16px",
          }}
        />

        <button
          onClick={login}
          disabled={loading}
          style={{
            width: "100%",
            padding: "14px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "10px",
            marginBottom: "15px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          Login
        </button>

        <button
          onClick={signUp}
          disabled={loading}
          style={{
            width: "100%",
            padding: "14px",
            backgroundColor: "#16a34a",
            color: "white",
            border: "none",
            borderRadius: "10px",
            marginBottom: "15px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          Create Account
        </button>

        <button
          onClick={googleLogin}
          style={{
            width: "100%",
            padding: "14px",
            backgroundColor: "#dc2626",
            color: "white",
            border: "none",
            borderRadius: "10px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}