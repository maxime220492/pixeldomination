import { supabase } from "./supabase";
import type { Clan, ClanMessage, Profile } from "./database.types";

export async function createClan(
  name: string,
  tag: string,
  description: string,
  color: string,
  leaderId: string
): Promise<Clan> {
  const { data, error } = await supabase
    .from("clans")
    .insert({ name, tag, description, color, leader_id: leaderId })
    .select()
    .single();
  if (error) throw error;

  // Update leader's clan_id
  await supabase
    .from("profiles")
    .update({ clan_id: data.id })
    .eq("id", leaderId);

  return data;
}

export async function joinClan(clanId: string, userId: string) {
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ clan_id: clanId })
    .eq("id", userId);
  if (profileError) throw profileError;

  // Increment member count
  const { error: clanError } = await supabase.rpc("increment_member_count", {
    clan_id_input: clanId,
  });
  if (clanError) {
    // Fallback: manual update
    const { data: clan } = await supabase.from("clans").select("member_count").eq("id", clanId).single();
    if (clan) {
      await supabase.from("clans").update({ member_count: clan.member_count + 1 }).eq("id", clanId);
    }
  }
}

export async function leaveClan(clanId: string, userId: string) {
  await supabase
    .from("profiles")
    .update({ clan_id: null })
    .eq("id", userId);

  const { data: clan } = await supabase.from("clans").select("member_count").eq("id", clanId).single();
  if (clan) {
    await supabase.from("clans").update({ member_count: Math.max(0, clan.member_count - 1) }).eq("id", clanId);
  }
}

export async function getClan(clanId: string): Promise<Clan | null> {
  const { data } = await supabase.from("clans").select("*").eq("id", clanId).single();
  return data;
}

export async function getAllClans(): Promise<Clan[]> {
  const { data } = await supabase
    .from("clans")
    .select("*")
    .order("territory_count", { ascending: false });
  return data ?? [];
}

export async function getClanMembers(clanId: string): Promise<Profile[]> {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("clan_id", clanId)
    .order("pixels_placed", { ascending: false });
  return data ?? [];
}

export async function sendClanMessage(clanId: string, userId: string, message: string) {
  const { error } = await supabase
    .from("clan_messages")
    .insert({ clan_id: clanId, user_id: userId, message });
  if (error) throw error;
}

export async function getClanMessages(clanId: string, limit = 50): Promise<(ClanMessage & { profiles: { username: string } })[]> {
  const { data } = await supabase
    .from("clan_messages")
    .select("*, profiles(username)")
    .eq("clan_id", clanId)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as (ClanMessage & { profiles: { username: string } })[]) ?? [];
}

export function subscribeToClanMessages(clanId: string, onMessage: (msg: ClanMessage) => void) {
  return supabase
    .channel(`clan-${clanId}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "clan_messages", filter: `clan_id=eq.${clanId}` },
      (payload) => {
        onMessage(payload.new as ClanMessage);
      }
    )
    .subscribe();
}
