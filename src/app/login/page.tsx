"use client";

import { FormEvent, useMemo, useState } from "react";
import { setUser } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValid = useMemo(() => email.length > 3 && password.length > 3, [email, password]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isValid) return;
    setLoading(true);

    try {
      // Demo auth: accept any email/password pair and store a local user
      setUser({ name: email.split("@")[0] || "User", email });
      router.push("/");
    } catch (err: any) {
      setError(err?.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="min-h-screen flex items-center justify-center relative overflow-hidden px-4"
      style={{
        backgroundImage: "linear-gradient(135deg,#00c6ff,#0072ff,#6a11cb,#2575fc)",
        backgroundSize: "400% 400%",
      }}
    >
      <div
        className="relative w-full max-w-md p-10 rounded-2xl text-white backdrop-blur-xl"
        style={{ background: "rgba(255,255,255,0.14)", boxShadow: "0 15px 35px rgba(0,0,0,0.2)" }}
      >
        {/* Logo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hands.jpg" alt="Talking Hands" className="w-24 h-24 mx-auto mb-4 rounded-xl" />

        <h2 className="text-center text-2xl font-semibold mb-6">Sign In to Talking Hands</h2>

        <form onSubmit={onSubmit} className="space-y-5">
          <div className="relative text-left">
            <input
              id="email"
              type="email"
              required
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl bg-white/20 text-white placeholder-white/70 outline-none text-base focus:bg-white/30 transition"
            />
          </div>

          <div className="relative text-left">
            <input
              id="password"
              type={showPwd ? "text" : "password"}
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl bg-white/20 text-white placeholder-white/70 outline-none text-base focus:bg-white/30 transition"
            />
            <button
              type="button"
              onClick={() => setShowPwd((s) => !s)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-100 hover:text-white text-sm"
            >
              {showPwd ? "Hide" : "Show"}
            </button>
          </div>

          {error && <div className="text-red-200 text-sm">{error}</div>}

          <button
            type="submit"
            disabled={!isValid || loading}
            className="mt-2 w-full py-3.5 rounded-xl font-semibold bg-cyan-400 hover:bg-cyan-500 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-5 text-center text-sm">
          <a href="/forgot" className="text-white/90 hover:underline">
            Forgot Password?
          </a>
          <span className="mx-2">|</span>
          <a href="/signup" className="text-white/90 hover:underline">
            Sign Up
          </a>
        </div>
      </div>
    </main>
  );
}
