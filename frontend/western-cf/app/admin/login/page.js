"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "../../../admin-panel/components/AdminAuthProvider";
import AdminIcon from "../../../admin-panel/components/AdminIcon";

export default function LoginPage() {
  const router = useRouter();
  const { login, loading } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const from = "/admin";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await login(email, password);
    if (res.ok) {
      router.push(from);
    } else {
      setError(res.error || "Invalid email or password");
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#F4F5F7", fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' }}>
      <div className="admin-card" style={{ width: 400, maxWidth: "90vw", padding: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <div className="avatar" style={{ width: 40, height: 40, fontSize: 16 }}>W</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#1B1C20" }}>WESTERN</div>
            <div style={{ fontSize: 12, color: "#A7ADB9" }}>Admin sign in</div>
          </div>
        </div>
        {error && (
          <div style={{ background: "#FEE2E2", color: "#B91C1C", padding: 10, borderRadius: 6, fontSize: 13, marginBottom: 16, border: "1px solid #FECACA" }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#5F6672", textTransform: "uppercase", letterSpacing: "0.05em" }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@westerncf.com"
              style={{ padding: "10px 12px", border: "1px solid #E6E8EC", borderRadius: 6, fontSize: 14, fontFamily: "inherit", outline: "none" }}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#5F6672", textTransform: "uppercase", letterSpacing: "0.05em" }}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ padding: "10px 40px 10px 12px", border: "1px solid #E6E8EC", borderRadius: 6, fontSize: 14, fontFamily: "inherit", outline: "none" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9AA1AD", fontSize: 14 }}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{ padding: "10px 16px", background: "#E82030", color: "#fff", border: "none", borderRadius: 6, fontSize: 14, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
