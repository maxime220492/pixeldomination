"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/lib/auth";
import { getAllClans, createClan, joinClan, leaveClan, getClanMembers } from "@/lib/clans";
import type { Clan, Profile } from "@/lib/database.types";

export default function ClansPage() {
  const { user, profile, refreshProfile } = useAuth();
  const [clans, setClans] = useState<Clan[]>([]);
  const [selectedClan, setSelectedClan] = useState<Clan | null>(null);
  const [members, setMembers] = useState<Profile[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);

  // Create form state
  const [newName, setNewName] = useState("");
  const [newTag, setNewTag] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newColor, setNewColor] = useState("#e94e77");
  const [error, setError] = useState("");

  const fetchClans = async () => {
    const data = await getAllClans();
    setClans(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchClans();
  }, []);

  const handleSelectClan = async (clan: Clan) => {
    setSelectedClan(clan);
    const m = await getClanMembers(clan.id);
    setMembers(m);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError("");
    try {
      await createClan(newName, newTag.toUpperCase(), newDesc, newColor, user.id);
      setShowCreate(false);
      setNewName("");
      setNewTag("");
      setNewDesc("");
      await fetchClans();
      await refreshProfile();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create clan");
    }
  };

  const handleJoin = async (clanId: string) => {
    if (!user) return;
    try {
      await joinClan(clanId, user.id);
      await fetchClans();
      await refreshProfile();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to join clan");
    }
  };

  const handleLeave = async () => {
    if (!user || !profile?.clan_id) return;
    try {
      await leaveClan(profile.clan_id, user.id);
      setSelectedClan(null);
      await fetchClans();
      await refreshProfile();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to leave clan");
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Clans</h1>
          {user && !profile?.clan_id && (
            <button
              onClick={() => setShowCreate(!showCreate)}
              className="bg-pink-600 hover:bg-pink-700 text-white text-sm px-4 py-2 rounded-lg transition-colors"
            >
              {showCreate ? "Annuler" : "Creer un clan"}
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg px-4 py-2 mb-4">
            {error}
          </div>
        )}

        {/* Create form */}
        {showCreate && (
          <form onSubmit={handleCreate} className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6 space-y-4">
            <h2 className="font-bold text-lg">Nouveau clan</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <input
                placeholder="Nom du clan"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pink-500"
                required
              />
              <input
                placeholder="Tag (2-5 lettres)"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pink-500 uppercase"
                required
                minLength={2}
                maxLength={5}
              />
            </div>
            <textarea
              placeholder="Description"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pink-500 h-20 resize-none"
            />
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">Couleur:</span>
              <input type="color" value={newColor} onChange={(e) => setNewColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            </div>
            <button
              type="submit"
              className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-2 rounded-lg text-sm transition-colors"
            >
              Creer
            </button>
          </form>
        )}

        <div className="grid md:grid-cols-3 gap-4">
          {/* Clan list */}
          <div className="md:col-span-2 space-y-3">
            {loading ? (
              <div className="text-gray-500 text-center py-8">Chargement...</div>
            ) : clans.length === 0 ? (
              <div className="text-gray-500 text-center py-8">Aucun clan pour le moment. Cree le premier !</div>
            ) : (
              clans.map((clan) => (
                <div
                  key={clan.id}
                  onClick={() => handleSelectClan(clan)}
                  className={`bg-gray-900 border rounded-lg p-4 cursor-pointer transition-colors ${
                    selectedClan?.id === clan.id ? "border-pink-500" : "border-gray-800 hover:border-gray-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm" style={{ backgroundColor: clan.color }}>
                        {clan.tag}
                      </div>
                      <div>
                        <div className="font-bold">{clan.name}</div>
                        <div className="text-xs text-gray-500">{clan.member_count} membres &middot; {clan.territory_count} pixels</div>
                      </div>
                    </div>
                    {user && !profile?.clan_id && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleJoin(clan.id); }}
                        className="text-xs bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded transition-colors"
                      >
                        Rejoindre
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Clan detail */}
          <div>
            {selectedClan ? (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 sticky top-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center font-bold" style={{ backgroundColor: selectedClan.color }}>
                    {selectedClan.tag}
                  </div>
                  <div>
                    <div className="font-bold">{selectedClan.name}</div>
                    <div className="text-xs text-gray-500">{selectedClan.territory_count} pixels</div>
                  </div>
                </div>
                {selectedClan.description && (
                  <p className="text-sm text-gray-400 mb-4">{selectedClan.description}</p>
                )}

                <h3 className="text-sm font-bold mb-2">Membres ({members.length})</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {members.map((m) => (
                    <div key={m.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-300">
                        {m.username}
                        {m.id === selectedClan.leader_id && <span className="text-yellow-500 ml-1">&#9733;</span>}
                      </span>
                      <span className="text-xs text-gray-600">Lv.{m.level}</span>
                    </div>
                  ))}
                </div>

                {profile?.clan_id === selectedClan.id && (
                  <button
                    onClick={handleLeave}
                    className="mt-4 w-full text-xs text-red-400 border border-red-400/30 hover:bg-red-400/10 py-2 rounded-lg transition-colors"
                  >
                    Quitter le clan
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center text-gray-500 text-sm">
                Selectionne un clan pour voir les details
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
