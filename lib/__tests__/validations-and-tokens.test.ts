import test from "node:test";
import assert from "node:assert/strict";
import {
  emailSchema,
  loginSchema,
  passwordSchema,
  signupSchema,
} from "../validations/auth.ts";
import {
  createHouseholdSchema,
  createInvitationSchema,
  familyRoleSchema,
  invitableRoleSchema,
  invitationTokenSchema,
  isInvitationExpired,
} from "../validations/household.ts";
import {
  generateInvitationToken,
  getEffectiveInvitationStatus,
  hashInvitationToken,
} from "../invitations/tokens.ts";
import { getSafeRedirectPath } from "../utils/redirect.ts";

test("emailSchema normalizes whitespace and case, and rejects invalid emails", () => {
  assert.equal(emailSchema.parse("  Father@Example.COM "), "father@example.com");
  assert.equal(emailSchema.safeParse("not-an-email").success, false);
  assert.equal(emailSchema.safeParse("").success, false);
});

test("passwordSchema and signupSchema enforce minimum length and password match", () => {
  assert.equal(passwordSchema.safeParse("short").success, false);
  assert.equal(passwordSchema.safeParse("ValidPass123").success, true);

  const mismatch = signupSchema.safeParse({
    fullName: "Mother Sharma",
    email: "mother@example.com",
    password: "Password123",
    confirmPassword: "DifferentPassword",
  });
  assert.equal(mismatch.success, false);

  const valid = signupSchema.safeParse({
    fullName: "Mother Sharma",
    email: "mother@example.com",
    password: "Password123",
    confirmPassword: "Password123",
  });
  assert.equal(valid.success, true);

  assert.equal(
    loginSchema.safeParse({ email: "a@b.com", password: "secret" }).success,
    true
  );
});

test("familyRoleSchema and invitableRoleSchema enforce allowed roles", () => {
  assert.equal(familyRoleSchema.safeParse("father").success, true);
  assert.equal(familyRoleSchema.safeParse("mother").success, true);
  assert.equal(familyRoleSchema.safeParse("son").success, true);
  assert.equal(familyRoleSchema.safeParse("uncle").success, false);

  assert.equal(invitableRoleSchema.safeParse("father").success, true);
  assert.equal(invitableRoleSchema.safeParse("mother").success, true);
  assert.equal(invitableRoleSchema.safeParse("son").success, false);

  assert.equal(
    createHouseholdSchema.safeParse({ name: "Sharma Family" }).success,
    true
  );
  assert.equal(createHouseholdSchema.safeParse({ name: "A" }).success, false);
});

test("createInvitationSchema validates parent email and role", () => {
  assert.equal(
    createInvitationSchema.safeParse({
      email: "  MOTHER@example.com ",
      familyRole: "mother",
    }).success,
    true
  );
  assert.equal(
    createInvitationSchema.safeParse({
      email: "bad-email",
      familyRole: "father",
    }).success,
    false
  );
});

test("invitation token generation, hashing, and format validation", () => {
  const token1 = generateInvitationToken();
  const token2 = generateInvitationToken();
  assert.notEqual(token1, token2);
  assert.equal(invitationTokenSchema.safeParse(token1).success, true);
  assert.equal(invitationTokenSchema.safeParse("short-token").success, false);

  const hash1 = hashInvitationToken(token1);
  const hash1Again = hashInvitationToken(token1);
  assert.equal(hash1.length, 64);
  assert.equal(hash1, hash1Again);
  assert.notEqual(hash1, token1);
});

test("invitation expiry and effective status transitions", () => {
  const now = new Date("2026-12-19T12:00:00Z");
  assert.equal(isInvitationExpired("2026-12-20T12:00:00Z", now), false);
  assert.equal(isInvitationExpired("2026-12-19T12:00:00Z", now), true);
  assert.equal(isInvitationExpired("2026-12-18T12:00:00Z", now), true);

  assert.equal(
    getEffectiveInvitationStatus(
      { status: "pending", expires_at: "2026-12-26T12:00:00Z" },
      now
    ),
    "pending"
  );
  assert.equal(
    getEffectiveInvitationStatus(
      { status: "pending", expires_at: "2026-12-18T12:00:00Z" },
      now
    ),
    "expired"
  );
  assert.equal(
    getEffectiveInvitationStatus(
      { status: "accepted", expires_at: "2026-12-18T12:00:00Z" },
      now
    ),
    "accepted"
  );
  assert.equal(
    getEffectiveInvitationStatus(
      { status: "revoked", expires_at: "2026-12-26T12:00:00Z" },
      now
    ),
    "revoked"
  );
});

test("getSafeRedirectPath blocks open redirects", () => {
  assert.equal(getSafeRedirectPath("/dashboard"), "/dashboard");
  assert.equal(
    getSafeRedirectPath("/invite/accept?token=abc"),
    "/invite/accept?token=abc"
  );
  assert.equal(getSafeRedirectPath("https://evil.com"), "/dashboard");
  assert.equal(getSafeRedirectPath("//evil.com"), "/dashboard");
  assert.equal(getSafeRedirectPath("/\\evil.com"), "/dashboard");
  assert.equal(getSafeRedirectPath(null), "/dashboard");
});
