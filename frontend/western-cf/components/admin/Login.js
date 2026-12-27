"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login({ onLogin }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      if (email === "admin@westerncf.com" && password === "Admin@12345") {
        onLogin({ _id: "user_1", name: "Admin User", email, role: "Super Admin" });
      } else {
        setError("Invalid email or password.");
      }
    }, 400);
  };

  return (
    <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", background: "#F4F5F7" }}>
      <div style={{ width: 400, maxWidth: "92vw", background: "#fff", padding: 32, borderRadius: 10, border: "1px solid #E5E7EB", boxShadow: "0 8px 24px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <div style={{ width: 32, height: 32, borderRadius: 6, background: "#E82030", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700 }}>W</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#1B1C20" }}>Western Admin</div>
        </div>
        <p style={{ marginBottom: 20, fontSize: 14, color: "#6B7280" }}>Sign in to manage the Western Consulting Firm website.</p>
        {error && (
          <div style={{ background: "#FDECEC", color: "#B91C1C", padding: 8, borderRadius: 6, fontSize: 13, marginBottom: 16, border: "1px solid #F5C6C7" }}>{error}</div>
        )}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#1B1C20", marginBottom: 6 }}>Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@westerncf.com"
              style={{ width: "100%", padding: "9px 12px", border: "1px solid #D5D8DF", borderRadius: 6, fontSize: 14, boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#1B1C20", marginBottom: 6 }}>Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{ width: "100%", padding: "9px 12px", border: "1px solid #D5D8DF", borderRadius: 6, fontSize: 14, boxSizing: "border-box" }}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            style={{ width: "100%", padding: "10px", background: "#E82030", color: "#fff", border: "none", borderRadius: 6, fontSize: 15, fontWeight: 600, cursor: submitting ? "not-allowed" : "pointer", opacity: submitting ? 0.7 : 1 }}
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p style={{ marginTop: 16, fontSize: 13, color: "#6B7280" }}>
          Demo credentials: <b>admin@westerncf.com</b> / <b>Admin@12345</b>
        </p>
      </div>
    </div>
  );
}
