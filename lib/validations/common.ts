import { z } from "zod";

/**
 * Shared Zod validation primitives prepared for future milestones.
 */
export const nonEmptyTextSchema = z
  .string()
  .trim()
  .min(1, "This field is required");

export const optionalNoteSchema = z
  .string()
  .trim()
  .max(500, "Note must be 500 characters or fewer")
  .optional();
