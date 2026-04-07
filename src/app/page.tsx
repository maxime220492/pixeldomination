"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative flex flex-col items-center justify-center text-center py-32 px-4">
          <div className="absolute inset-0 bg-gradient-to-b from-pink-500/10 via-transparent to-transparent" />
          <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
            Pixel Domination
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-xl mb-8">
            Place des pixels. Conquiers des territoires. Domine la carte avec ton clan.
          </p>
          <div className="flex gap-4">
            <Link
              href="/game"
              className="bg-pink-600 hover:bg-pink-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
            >
              Jouer maintenant
            </Link>
            <Link
              href="/clans"
              className="border border-gray-700 hover:border-gray-500 text-gray-300 px-8 py-3 rounded-lg font-medium transition-colors"
            >
              Voir les clans
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="max-w-5xl mx-auto px-4 py-16 grid md:grid-cols-3 gap-8">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
            <div className="text-3xl mb-3">🗺️</div>
            <h3 className="font-bold text-lg mb-2">Carte interactive</h3>
            <p className="text-gray-400 text-sm">
              Une grille 100x100 pixels en temps reel. Chaque pixel compte.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
            <div className="text-3xl mb-3">⚔️</div>
            <h3 className="font-bold text-lg mb-2">Conquete de territoire</h3>
            <p className="text-gray-400 text-sm">
              Place tes pixels strategiquement. Envahis le territoire ennemi.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
            <div className="text-3xl mb-3">🏰</div>
            <h3 className="font-bold text-lg mb-2">Systeme de clans</h3>
            <p className="text-gray-400 text-sm">
              Cree ton clan, recrute des membres, coordonne tes attaques.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h2 className="text-3xl font-bold mb-8">Comment jouer</h2>
          <div className="grid md:grid-cols-4 gap-6 text-sm">
            <div>
              <div className="w-10 h-10 rounded-full bg-pink-600 flex items-center justify-center font-bold mx-auto mb-2">1</div>
              <p className="text-gray-400">Cree ton compte</p>
            </div>
            <div>
              <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center font-bold mx-auto mb-2">2</div>
              <p className="text-gray-400">Choisis ta couleur</p>
            </div>
            <div>
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold mx-auto mb-2">3</div>
              <p className="text-gray-400">Place des pixels sur la carte</p>
            </div>
            <div>
              <div className="w-10 h-10 rounded-full bg-cyan-600 flex items-center justify-center font-bold mx-auto mb-2">4</div>
              <p className="text-gray-400">Rejoins un clan et domine</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="text-center py-6 text-gray-600 text-xs border-t border-gray-900">
        &copy; 2024 Pixel Domination. All rights reserved.
      </footer>
    </>
  );
}
