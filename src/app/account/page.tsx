"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/lib/auth";
import { COLORS, EMPTY_COLOR } from "@/lib/game";
import { supabase } from "@/lib/supabase";

export default function AccountPage() {
  const { user, profile, loading, signInWithEmail, signUpWithEmail, signInWithGoogle, refreshProfile } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "login") {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password, username);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    }
    setSubmitting(false);
  };

  const handleColorChange = async (color: string) => {
    if (!user) return;
    await supabase.from("profiles").update({ color }).eq("id", user.id);
    refreshProfile();
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  // Logged in: show profile
  if (user && profile) {
    const xpNeeded = Math.floor(100 * Math.pow(1.2, profile.level - 1));
    const xpPct = (profile.experience / xpNeeded) * 100;

    return (
      <>
        <Navbar />
        <main className="flex-1 max-w-lg mx-auto px-4 py-12">
          <h1 className="text-2xl font-bold mb-6">Mon compte</h1>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold"
                style={{ backgroundColor: profile.color }}
              >
                {profile.username[0].toUpperCase()}
              </div>
              <div>
                <div className="font-bold text-lg">{profile.username}</div>
                <div className="text-sm text-gray-500">{profile.email}</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-center py-4 border-y border-gray-800">
              <div>
                <div className="text-2xl font-bold text-pink-500">{profile.level}</div>
                <div className="text-xs text-gray-500">Niveau</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-500">{profile.pixels_placed}</div>
                <div className="text-xs text-gray-500">Pixels</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-500">{profile.cooldown_seconds}s</div>
                <div className="text-xs text-gray-500">Cooldown</div>
              </div>
            </div>

            {/* XP bar */}
            <div>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>XP</span>
                <span>{profile.experience} / {xpNeeded}</span>
              </div>
              <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-pink-500 rounded-full" style={{ width: `${xpPct}%` }} />
              </div>
            </div>

            {/* Color picker */}
            <div>
              <div className="text-sm text-gray-400 mb-2">Ta couleur</div>
              <div className="flex gap-2 flex-wrap">
                {COLORS.filter((c) => c !== EMPTY_COLOR).map((color) => (
                  <button
                    key={color}
                    onClick={() => handleColorChange(color)}
                    className={`w-8 h-8 rounded-md border-2 transition-transform hover:scale-110 ${
                      profile.color === color ? "border-white scale-110" : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  // Not logged in: show auth form
  return (
    <>
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-center mb-6">
            {mode === "login" ? "Connexion" : "Inscription"}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <input
                type="text"
                placeholder="Nom d'utilisateur"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-pink-500"
                required
                minLength={3}
                maxLength={20}
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-pink-500"
              required
            />
            <input
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-pink-500"
              required
              minLength={6}
            />

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white py-2.5 rounded-lg font-medium transition-colors"
            >
              {submitting ? "..." : mode === "login" ? "Se connecter" : "Creer un compte"}
            </button>
          </form>

          <div className="my-4 flex items-center gap-4">
            <div className="flex-1 h-px bg-gray-800" />
            <span className="text-gray-600 text-xs">ou</span>
            <div className="flex-1 h-px bg-gray-800" />
          </div>

          <button
            onClick={signInWithGoogle}
            className="w-full border border-gray-700 hover:border-gray-500 text-gray-300 py-2.5 rounded-lg text-sm transition-colors"
          >
            Continuer avec Google
          </button>

          <p className="text-center text-sm text-gray-500 mt-6">
            {mode === "login" ? "Pas encore de compte ?" : "Deja un compte ?"}{" "}
            <button
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="text-pink-400 hover:underline"
            >
              {mode === "login" ? "Inscription" : "Connexion"}
            </button>
          </p>
        </div>
      </main>
    </>
  );
}
