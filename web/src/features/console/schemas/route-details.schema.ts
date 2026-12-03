import { z } from "zod";
import { OPERATOR_CODES } from "@/lib/operators";

/** 6-digit hex, with or without the leading "#"; empty means "no override". */
const optionalHex = z
  .string()
  .trim()
  .refine((v) => v === "" || /^#?[0-9A-Fa-f]{6}$/.test(v), "Use a 6-digit hex colour, e.g. D97706");

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || URL.canParse(v), "Enter a full URL, e.g. https://…");

const continuousFlag = z.number().int().min(0).max(3).nullable();

/**
 * What the Details form holds while it is being edited. The server action
 * (`routeEditSchema`) stays the authority; this only catches what the operator
 * can fix before pressing Save, so the error shows beside the field instead of
 * in the banner.
 */
export const routeDetailsFormSchema = z.object({
  shortName: z.string().trim().min(1, "Short name is required").max(64),
  longName: z.string().trim().min(1, "Long name is required").max(255),
  desc: z.string().trim().max(1000),
  url: optionalUrl,
  type: z.number().int(),
  color: optionalHex,
  textColor: optionalHex,
  operatorCode: z.enum(["", ...OPERATOR_CODES]),
  continuousPickup: continuousFlag,
  continuousDropOff: continuousFlag,
});

export type RouteDetailsFormValues = z.infer<typeof routeDetailsFormSchema>;
