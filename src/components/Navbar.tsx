"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";

export default function Navbar() {
  const { user, profile, signOut, loading } = useAuth();

  return (
    <header className="bg-gray-900 border-b border-gray-800 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-blue-500 rounded-md" />
          <span className="font-bold text-lg text-white">Pixel Domination</span>
        </Link>

        <nav className="flex items-center gap-4">
          <Link href="/game" className="text-gray-300 hover:text-white transition-colors text-sm">
            Play
          </Link>
          <Link href="/clans" className="text-gray-300 hover:text-white transition-colors text-sm">
            Clans
          </Link>
          {loading ? (
            <div className="w-20 h-8 bg-gray-800 rounded animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <Link href="/account" className="text-sm text-gray-300 hover:text-white">
                <span className="text-pink-400 font-medium">{profile?.username ?? "..."}</span>
                {profile && (
                  <span className="ml-1.5 text-xs text-gray-500">Lv.{profile.level}</span>
                )}
              </Link>
              <button
                onClick={signOut}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/account"
              className="bg-pink-600 hover:bg-pink-700 text-white text-sm px-4 py-1.5 rounded-md transition-colors"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
