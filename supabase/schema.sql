-- =============================================
-- PIXEL DOMINATION - Database Schema
-- Run this in Supabase SQL Editor
-- =============================================

-- Clans table
CREATE TABLE public.clans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  tag TEXT NOT NULL UNIQUE CHECK (char_length(tag) BETWEEN 2 AND 5),
  description TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '#e94e77',
  leader_id UUID NOT NULL,
  member_count INT NOT NULL DEFAULT 1,
  territory_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User profiles (linked to Supabase Auth)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE CHECK (char_length(username) BETWEEN 3 AND 20),
  email TEXT NOT NULL,
  level INT NOT NULL DEFAULT 1,
  experience INT NOT NULL DEFAULT 0,
  pixels_placed INT NOT NULL DEFAULT 0,
  clan_id UUID REFERENCES public.clans(id) ON DELETE SET NULL,
  color TEXT NOT NULL DEFAULT '#3b82f6',
  cooldown_seconds INT NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add foreign key from clans.leader_id to profiles
ALTER TABLE public.clans
  ADD CONSTRAINT fk_clan_leader FOREIGN KEY (leader_id) REFERENCES public.profiles(id);

-- Pixel map (the game board)
CREATE TABLE public.pixels (
  x INT NOT NULL,
  y INT NOT NULL,
  color TEXT NOT NULL DEFAULT '#1a1a2e',
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  clan_id UUID REFERENCES public.clans(id) ON DELETE SET NULL,
  placed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (x, y)
);

-- Clan chat messages
CREATE TABLE public.clan_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clan_id UUID NOT NULL REFERENCES public.clans(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 1 AND 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_pixels_owner ON public.pixels(owner_id);
CREATE INDEX idx_pixels_clan ON public.pixels(clan_id);
CREATE INDEX idx_profiles_clan ON public.profiles(clan_id);
CREATE INDEX idx_clan_messages_clan ON public.clan_messages(clan_id);
CREATE INDEX idx_clan_messages_created ON public.clan_messages(created_at DESC);

-- =============================================
-- Row Level Security (RLS)
-- =============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pixels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clan_messages ENABLE ROW LEVEL SECURITY;

-- Profiles: anyone can read, users can update their own
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Pixels: anyone can read, authenticated users can insert/update
CREATE POLICY "pixels_select" ON public.pixels FOR SELECT USING (true);
CREATE POLICY "pixels_insert" ON public.pixels FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "pixels_update" ON public.pixels FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Clans: anyone can read, authenticated can create, leader can update
CREATE POLICY "clans_select" ON public.clans FOR SELECT USING (true);
CREATE POLICY "clans_insert" ON public.clans FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "clans_update" ON public.clans FOR UPDATE USING (auth.uid() = leader_id);
CREATE POLICY "clans_delete" ON public.clans FOR DELETE USING (auth.uid() = leader_id);

-- Clan messages: clan members can read/write
CREATE POLICY "clan_messages_select" ON public.clan_messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND clan_id = clan_messages.clan_id)
);
CREATE POLICY "clan_messages_insert" ON public.clan_messages FOR INSERT WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND clan_id = clan_messages.clan_id)
);

-- =============================================
-- Realtime subscriptions
-- =============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.pixels;
ALTER PUBLICATION supabase_realtime ADD TABLE public.clan_messages;

-- =============================================
-- Functions
-- =============================================

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update clan territory count
CREATE OR REPLACE FUNCTION public.update_clan_territory()
RETURNS TRIGGER AS $$
BEGIN
  -- Update old clan count
  IF OLD.clan_id IS NOT NULL THEN
    UPDATE public.clans SET territory_count = (
      SELECT COUNT(*) FROM public.pixels WHERE clan_id = OLD.clan_id
    ) WHERE id = OLD.clan_id;
  END IF;
  -- Update new clan count
  IF NEW.clan_id IS NOT NULL THEN
    UPDATE public.clans SET territory_count = (
      SELECT COUNT(*) FROM public.pixels WHERE clan_id = NEW.clan_id
    ) WHERE id = NEW.clan_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_pixel_clan_change
  AFTER UPDATE OF clan_id ON public.pixels
  FOR EACH ROW EXECUTE FUNCTION public.update_clan_territory();

-- Level up function
CREATE OR REPLACE FUNCTION public.add_experience(user_id UUID, xp_amount INT)
RETURNS public.profiles AS $$
DECLARE
  profile public.profiles;
  xp_needed INT;
BEGIN
  SELECT * INTO profile FROM public.profiles WHERE id = user_id;
  profile.experience := profile.experience + xp_amount;
  profile.pixels_placed := profile.pixels_placed + 1;

  -- Level up check (100 * 1.2^(level-1))
  xp_needed := FLOOR(100 * POWER(1.2, profile.level - 1));
  WHILE profile.experience >= xp_needed LOOP
    profile.experience := profile.experience - xp_needed;
    profile.level := profile.level + 1;
    -- Reduce cooldown every 5 levels (min 1 second)
    IF profile.level % 5 = 0 THEN
      profile.cooldown_seconds := GREATEST(1, profile.cooldown_seconds - 1);
    END IF;
    xp_needed := FLOOR(100 * POWER(1.2, profile.level - 1));
  END LOOP;

  UPDATE public.profiles SET
    experience = profile.experience,
    level = profile.level,
    pixels_placed = profile.pixels_placed,
    cooldown_seconds = profile.cooldown_seconds,
    updated_at = now()
  WHERE id = user_id;

  RETURN profile;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
