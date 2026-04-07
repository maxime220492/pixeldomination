import { supabase } from "./supabase";
import type { Pixel } from "./database.types";

export const MAP_SIZE = 100; // 100x100 grid
export const PIXEL_SIZE = 8; // each pixel = 8px on canvas

export const COLORS = [
  "#e94e77", // rose
  "#3b82f6", // bleu
  "#22c55e", // vert
  "#eab308", // jaune
  "#a855f7", // violet
  "#f97316", // orange
  "#06b6d4", // cyan
  "#ef4444", // rouge
  "#ec4899", // pink
  "#14b8a6", // teal
  "#8b5cf6", // indigo
  "#f59e0b", // amber
  "#1a1a2e", // fond (vide)
];

export const EMPTY_COLOR = "#1a1a2e";

export async function fetchAllPixels(): Promise<Pixel[]> {
  const { data, error } = await supabase
    .from("pixels")
    .select("*");
  if (error) throw error;
  return data ?? [];
}

export async function placePixel(
  x: number,
  y: number,
  color: string,
  userId: string,
  clanId: string | null
): Promise<Pixel> {
  const { data, error } = await supabase
    .from("pixels")
    .upsert(
      { x, y, color, owner_id: userId, clan_id: clanId, placed_at: new Date().toISOString() },
      { onConflict: "x,y" }
    )
    .select()
    .single();
  if (error) throw error;

  // Award XP
  await supabase.rpc("add_experience", { user_id: userId, xp_amount: 10 });

  return data;
}

export async function getLeaderboard() {
  const { data } = await supabase
    .from("profiles")
    .select("id, username, level, pixels_placed, color, clan_id")
    .order("pixels_placed", { ascending: false })
    .limit(20);
  return data ?? [];
}

export async function getClanLeaderboard() {
  const { data } = await supabase
    .from("clans")
    .select("id, name, tag, color, territory_count, member_count")
    .order("territory_count", { ascending: false })
    .limit(20);
  return data ?? [];
}

export function subscribeToPixels(onPixelChange: (pixel: Pixel) => void) {
  return supabase
    .channel("pixels-realtime")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "pixels" },
      (payload) => {
        onPixelChange(payload.new as Pixel);
      }
    )
    .subscribe();
}

// Check if user can place a pixel (cooldown)
export function canPlace(lastPlacedAt: string | null, cooldownSeconds: number): boolean {
  if (!lastPlacedAt) return true;
  const elapsed = (Date.now() - new Date(lastPlacedAt).getTime()) / 1000;
  return elapsed >= cooldownSeconds;
}

export function cooldownRemaining(lastPlacedAt: string | null, cooldownSeconds: number): number {
  if (!lastPlacedAt) return 0;
  const elapsed = (Date.now() - new Date(lastPlacedAt).getTime()) / 1000;
  return Math.max(0, Math.ceil(cooldownSeconds - elapsed));
}
