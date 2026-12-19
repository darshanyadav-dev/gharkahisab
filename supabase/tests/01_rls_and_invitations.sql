-- pgTAP RLS & Authorization Tests for GharKaHisab Milestone 2
-- Run with `supabase test db` when local Supabase / Docker is available.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;
SELECT plan(14);

INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'son@example.test', '{"full_name":"Son Test"}', 'authenticated', 'authenticated'),
  ('22222222-2222-2222-2222-222222222222', 'father@example.test', '{"full_name":"Father Test"}', 'authenticated', 'authenticated'),
  ('33333333-3333-3333-3333-333333333333', 'mother@example.test', '{"full_name":"Mother Test"}', 'authenticated', 'authenticated'),
  ('44444444-4444-4444-4444-444444444444', 'stranger@example.test', '{"full_name":"Stranger Test"}', 'authenticated', 'authenticated');

-- 1. Signup trigger creates profiles
SELECT is(
  (SELECT count(*)::int FROM public.profiles WHERE id IN (
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    '33333333-3333-3333-3333-333333333333',
    '44444444-4444-4444-4444-444444444444'
  )),
  4,
  'Signup trigger creates profiles for all registered users'
);

-- 2. Son creates household and becomes owner
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);

SELECT lives_ok(
  $$ SELECT public.create_household_with_owner('Sharma Family', 'son') $$,
  'Son can create household and become owner'
);

SELECT is(
  (SELECT household_role FROM public.household_members WHERE user_id = '11111111-1111-1111-1111-111111111111'),
  'owner',
  'Son is assigned household_role owner'
);

-- 3. Son invites Father and Mother
SELECT lives_ok(
  $$ SELECT public.create_household_invitation(
    (SELECT id FROM public.households LIMIT 1),
    'father@example.test',
    'father',
    repeat('a', 64)
  ) $$,
  'Son (owner) can invite Father'
);

SELECT lives_ok(
  $$ SELECT public.create_household_invitation(
    (SELECT id FROM public.households LIMIT 1),
    'mother@example.test',
    'mother',
    repeat('b', 64)
  ) $$,
  'Son (owner) can invite Mother'
);

-- 4. Father accepts his invitation
SELECT set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);

SELECT lives_ok(
  $$ SELECT public.accept_household_invitation(repeat('a', 64)) $$,
  'Father can accept his valid invitation'
);

-- 5. Token reuse is rejected
SELECT throws_ok(
  $$ SELECT public.accept_household_invitation(repeat('a', 64)) $$,
  'This invitation has already been used',
  'Reusing an accepted invitation token is rejected'
);

-- 6. Wrong email cannot accept Mother invitation
SELECT throws_ok(
  $$ SELECT public.accept_household_invitation(repeat('b', 64)) $$,
  'This invitation was sent to a different email address',
  'Father cannot accept Mother invitation'
);

-- 7. Ordinary member (Father) cannot create invitations
SELECT throws_ok(
  $$ SELECT public.create_household_invitation(
    (SELECT id FROM public.households LIMIT 1),
    'extra@example.test',
    'mother',
    repeat('c', 64)
  ) $$,
  'Only household administrators can create invitations',
  'Non-admin member cannot create invitations'
);

-- 8. Ordinary member cannot promote themselves to owner/admin
SELECT throws_ok(
  $$ UPDATE public.household_members SET household_role = 'owner' WHERE user_id = '22222222-2222-2222-2222-222222222222' $$,
  'permission denied for table household_members',
  'Member cannot promote themselves to administrator'
);

-- 9. Mother accepts her invitation
SELECT set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', true);
SELECT lives_ok(
  $$ SELECT public.accept_household_invitation(repeat('b', 64)) $$,
  'Mother can accept her valid invitation'
);

-- 10. All 3 see the same household
SELECT is(
  (SELECT count(*)::int FROM public.household_members),
  3,
  'All 3 family members belong to and can read the same household'
);

-- 11. Stranger cannot see household or memberships
SELECT set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', true);
SELECT is(
  (SELECT count(*)::int FROM public.households),
  0,
  'Unrelated user cannot read household data'
);

SELECT is(
  (SELECT count(*)::int FROM public.household_members),
  0,
  'Unrelated user cannot read household memberships'
);

SELECT * FROM finish();
ROLLBACK;
