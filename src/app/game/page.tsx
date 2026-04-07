"use client";

import { useState, useCallback } from "react";
import Navbar from "@/components/Navbar";
import PixelCanvas from "@/components/PixelCanvas";
import ColorPicker from "@/components/ColorPicker";
import CooldownTimer from "@/components/CooldownTimer";
import { useAuth } from "@/lib/auth";
import Link from "next/link";

export default function GamePage() {
  const { user, profile } = useAuth();
  const [selectedColor, setSelectedColor] = useState("#e94e77");
  const [cooldownActive, setCooldownActive] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const handlePixelPlaced = useCallback(() => {
    const cd = profile?.cooldown_seconds ?? 5;
    setCooldownSeconds(cd);
    setCooldownActive(true);
  }, [profile]);

  const handleCooldownComplete = useCallback(() => {
    setCooldownActive(false);
    setCooldownSeconds(0);
  }, []);

  return (
    <div className="h-screen flex flex-col">
      <Navbar />

      {/* Game area */}
      <div className="flex-1 relative overflow-hidden bg-gray-950">
        <PixelCanvas
          selectedColor={selectedColor}
          onPixelPlaced={handlePixelPlaced}
          cooldownActive={cooldownActive}
        />

        {/* Not logged in overlay */}
        {!user && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <div className="text-center">
              <p className="text-xl font-bold mb-4">Connecte-toi pour placer des pixels</p>
              <Link
                href="/account"
                className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-2 rounded-lg"
              >
                Se connecter
              </Link>
            </div>
          </div>
        )}

        {/* Controls hint */}
        <div className="absolute top-4 right-4 text-xs text-gray-500 bg-gray-900/80 rounded px-3 py-2">
          Scroll = Zoom &middot; Shift+Drag = Pan
        </div>
      </div>

      {/* Bottom toolbar */}
      <div className="bg-gray-900 border-t border-gray-800 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <ColorPicker selected={selectedColor} onSelect={setSelectedColor} />

          <div className="flex items-center gap-4">
            {cooldownActive && (
              <CooldownTimer seconds={cooldownSeconds} onComplete={handleCooldownComplete} />
            )}
            {profile && (
              <div className="text-xs text-gray-500">
                Lv.{profile.level} &middot; {profile.pixels_placed} pixels
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
