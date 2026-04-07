export type Profile = {
  id: string;
  username: string;
  email: string;
  level: number;
  experience: number;
  pixels_placed: number;
  clan_id: string | null;
  color: string;
  cooldown_seconds: number;
  created_at: string;
  updated_at: string;
};

export type Pixel = {
  x: number;
  y: number;
  color: string;
  owner_id: string | null;
  clan_id: string | null;
  placed_at: string;
};

export type Clan = {
  id: string;
  name: string;
  tag: string;
  description: string;
  color: string;
  leader_id: string;
  member_count: number;
  territory_count: number;
  created_at: string;
};

export type ClanMessage = {
  id: string;
  clan_id: string;
  user_id: string;
  message: string;
  created_at: string;
};
