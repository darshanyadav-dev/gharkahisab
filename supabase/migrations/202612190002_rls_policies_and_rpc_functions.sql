-- Migration 2: Privileges, Non-recursive RLS Policies, and Atomic RPC Functions
-- Milestone 2: Authentication & Family Setup

-- 1. Lock down default privileges for anon and authenticated
REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.households FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.household_members FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.household_invitations FROM PUBLIC, anon, authenticated;

-- Grant only minimal, column-scoped privileges to authenticated users
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name) ON public.profiles TO authenticated;

GRANT SELECT ON public.households TO authenticated;
GRANT UPDATE (name) ON public.households TO authenticated;

GRANT SELECT ON public.household_members TO authenticated;

-- Never expose token_hash via SELECT to authenticated role
GRANT SELECT (
  id,
  household_id,
  invited_email,
  family_role,
  invited_by,
  status,
  expires_at,
  accepted_by,
  accepted_at,
  created_at
) ON public.household_invitations TO authenticated;

-- 2. Private SECURITY DEFINER helpers to prevent recursive RLS
CREATE OR REPLACE FUNCTION private.is_household_member(p_household_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.household_members hm
    WHERE hm.household_id = p_household_id
      AND hm.user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION private.is_household_admin(p_household_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.household_members hm
    WHERE hm.household_id = p_household_id
      AND hm.user_id = auth.uid()
      AND hm.household_role IN ('owner', 'admin')
  );
$$;

CREATE OR REPLACE FUNCTION private.shares_household_with(p_other_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.household_members hm1
    JOIN public.household_members hm2
      ON hm1.household_id = hm2.household_id
    WHERE hm1.user_id = auth.uid()
      AND hm2.user_id = p_other_user_id
  );
$$;

REVOKE ALL ON FUNCTION private.is_household_member(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.is_household_admin(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.shares_household_with(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_household_member(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_household_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION private.shares_household_with(UUID) TO authenticated;

-- 3. Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.households ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.household_invitations ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
CREATE POLICY "Users can read own profile or household members profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR private.shares_household_with(id)
  );

CREATE POLICY "Users can update only their own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- HOUSEHOLDS policies
CREATE POLICY "Household members can read their household"
  ON public.households
  FOR SELECT
  TO authenticated
  USING (private.is_household_member(id));

CREATE POLICY "Only household admins can update household"
  ON public.households
  FOR UPDATE
  TO authenticated
  USING (private.is_household_admin(id))
  WITH CHECK (private.is_household_admin(id));

-- HOUSEHOLD_MEMBERS policies
CREATE POLICY "Household members can read memberships in their household"
  ON public.household_members
  FOR SELECT
  TO authenticated
  USING (private.is_household_member(household_id));

-- HOUSEHOLD_INVITATIONS policies
CREATE POLICY "Only household admins can read household invitations"
  ON public.household_invitations
  FOR SELECT
  TO authenticated
  USING (private.is_household_admin(household_id));

-- 4. Atomic Server-Validated RPC Functions

-- 4A. Create household + creator owner membership (Son) atomically
CREATE OR REPLACE FUNCTION public.create_household_with_owner(
  p_name TEXT,
  p_family_role TEXT DEFAULT 'son'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_household_id UUID;
  v_clean_name TEXT;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  v_clean_name := pg_catalog.btrim(COALESCE(p_name, ''));
  IF pg_catalog.char_length(v_clean_name) < 2 THEN
    RAISE EXCEPTION 'Household name must be at least 2 characters';
  END IF;

  IF p_family_role NOT IN ('father', 'mother', 'son') THEN
    RAISE EXCEPTION 'Invalid family role';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.household_members hm
    WHERE hm.user_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'User already belongs to a household';
  END IF;

  INSERT INTO public.households (name, created_by)
  VALUES (v_clean_name, v_user_id)
  RETURNING id INTO v_household_id;

  INSERT INTO public.household_members (
    household_id,
    user_id,
    family_role,
    household_role
  )
  VALUES (v_household_id, v_user_id, p_family_role, 'owner');

  RETURN v_household_id;
END;
$$;

-- 4B. Create invitation (owner/admin only, stores only token hash)
CREATE OR REPLACE FUNCTION public.create_household_invitation(
  p_household_id UUID,
  p_invited_email TEXT,
  p_family_role TEXT,
  p_token_hash TEXT,
  p_expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days')
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_clean_email TEXT;
  v_invitation_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT private.is_household_admin(p_household_id) THEN
    RAISE EXCEPTION 'Only household administrators can create invitations';
  END IF;

  v_clean_email := pg_catalog.lower(pg_catalog.btrim(COALESCE(p_invited_email, '')));
  IF v_clean_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'Valid email address is required';
  END IF;

  IF p_family_role NOT IN ('father', 'mother', 'son') THEN
    RAISE EXCEPTION 'Invalid family role';
  END IF;

  IF COALESCE(pg_catalog.char_length(p_token_hash), 0) < 32 THEN
    RAISE EXCEPTION 'Invalid invitation token hash';
  END IF;

  IF p_expires_at <= NOW() THEN
    RAISE EXCEPTION 'Invitation expiry must be in the future';
  END IF;

  -- Prevent inviting for a role already filled in the household
  IF EXISTS (
    SELECT 1
    FROM public.household_members hm
    WHERE hm.household_id = p_household_id
      AND hm.family_role = p_family_role
  ) THEN
    RAISE EXCEPTION 'This family role is already filled in the household';
  END IF;

  -- Prevent inviting an existing member of the same household
  IF EXISTS (
    SELECT 1
    FROM public.household_members hm
    JOIN auth.users u ON u.id = hm.user_id
    WHERE hm.household_id = p_household_id
      AND pg_catalog.lower(pg_catalog.btrim(u.email)) = v_clean_email
  ) THEN
    RAISE EXCEPTION 'This email is already a member of the household';
  END IF;

  INSERT INTO public.household_invitations (
    household_id,
    invited_email,
    family_role,
    token_hash,
    invited_by,
    status,
    expires_at
  )
  VALUES (
    p_household_id,
    v_clean_email,
    p_family_role,
    p_token_hash,
    v_user_id,
    'pending',
    p_expires_at
  )
  RETURNING id INTO v_invitation_id;

  RETURN v_invitation_id;
END;
$$;

-- 4C. Revoke invitation (owner/admin only)
CREATE OR REPLACE FUNCTION public.revoke_household_invitation(
  p_invitation_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_household_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT i.household_id
  INTO v_household_id
  FROM public.household_invitations i
  WHERE i.id = p_invitation_id
    AND i.status = 'pending';

  IF v_household_id IS NULL THEN
    RAISE EXCEPTION 'Pending invitation not found';
  END IF;

  IF NOT private.is_household_admin(v_household_id) THEN
    RAISE EXCEPTION 'Only household administrators can revoke invitations';
  END IF;

  UPDATE public.household_invitations
  SET status = 'revoked'
  WHERE id = p_invitation_id
    AND status = 'pending';

  RETURN FOUND;
END;
$$;

-- 4D. Accept invitation atomically
CREATE OR REPLACE FUNCTION public.accept_household_invitation(
  p_token_hash TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
  v_inv RECORD;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT pg_catalog.lower(pg_catalog.btrim(u.email))
  INTO v_user_email
  FROM auth.users u
  WHERE u.id = v_user_id;

  IF v_user_email IS NULL THEN
    RAISE EXCEPTION 'Authenticated user email not found';
  END IF;

  SELECT i.*
  INTO v_inv
  FROM public.household_invitations i
  WHERE i.token_hash = p_token_hash
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid invitation link';
  END IF;

  IF v_inv.status = 'revoked' THEN
    RAISE EXCEPTION 'This invitation has been revoked';
  END IF;

  IF v_inv.status = 'accepted' THEN
    RAISE EXCEPTION 'This invitation has already been used';
  END IF;

  IF v_inv.status = 'expired' OR v_inv.expires_at <= NOW() THEN
    UPDATE public.household_invitations
    SET status = 'expired'
    WHERE id = v_inv.id
      AND status = 'pending';
    RAISE EXCEPTION 'This invitation has expired';
  END IF;

  IF v_inv.invited_email <> v_user_email THEN
    RAISE EXCEPTION 'This invitation was sent to a different email address';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.household_members hm
    WHERE hm.user_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'You already belong to a household';
  END IF;

  UPDATE public.household_invitations
  SET
    status = 'accepted',
    accepted_by = v_user_id,
    accepted_at = NOW()
  WHERE id = v_inv.id
    AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invitation could not be accepted';
  END IF;

  INSERT INTO public.household_members (
    household_id,
    user_id,
    family_role,
    household_role
  )
  VALUES (v_inv.household_id, v_user_id, v_inv.family_role, 'member');

  RETURN v_inv.household_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_household_with_owner(TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_household_invitation(UUID, TEXT, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.revoke_household_invitation(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.accept_household_invitation(TEXT) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_household_with_owner(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_household_invitation(UUID, TEXT, TEXT, TEXT, TIMESTAMPTZ) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_household_invitation(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.accept_household_invitation(TEXT) TO authenticated;
