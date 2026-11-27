import { z } from "zod";

/**
 * Contact form contract, shared by the client form and the server action.
 *
 * Validation failures are returned as *codes*, not prose, so the client can
 * render them in the active locale. The message keys line up exactly with
 * `Dictionary["contact"]["errors"]`.
 */

export const contactFields = ["name", "email", "subject", "message"] as const;
export type ContactField = (typeof contactFields)[number];

export type ContactErrorCode =
  | "nameRequired"
  | "emailRequired"
  | "emailInvalid"
  | "subjectRequired"
  | "messageRequired"
  | "messageMin";

export type ContactFormStatus = "idle" | "success" | "unconfigured" | "error";

export type ContactFormValues = Record<ContactField, string>;

export type ContactFormState = {
  status: ContactFormStatus;
  errors: Partial<Record<ContactField, ContactErrorCode>>;
  /** Echoed back so a failed validation does not discard what was typed. */
  values: ContactFormValues;
};

export const emptyContactValues: ContactFormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export const initialContactState: ContactFormState = {
  status: "idle",
  errors: {},
  values: emptyContactValues,
};

/** Reads one value per field from a submission, trimming nothing (Zod does). */
export function readContactValues(formData: FormData): ContactFormValues {
  const values = { ...emptyContactValues };
  for (const field of contactFields) {
    values[field] = String(formData.get(field) ?? "");
  }
  return values;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "nameRequired"),
  email: z
    .string()
    .trim()
    .min(1, "emailRequired")
    .refine((value) => EMAIL_PATTERN.test(value), "emailInvalid"),
  subject: z.string().trim().min(1, "subjectRequired"),
  message: z
    .string()
    .trim()
    .min(1, "messageRequired")
    .min(10, "messageMin"),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** Collapses a Zod error into one code per field, in first-failure order. */
export function collectContactErrors(
  error: z.ZodError,
): Partial<Record<ContactField, ContactErrorCode>> {
  const errors: Partial<Record<ContactField, ContactErrorCode>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      typeof field === "string" &&
      (contactFields as readonly string[]).includes(field)
    ) {
      const key = field as ContactField;
      if (!errors[key]) errors[key] = issue.message as ContactErrorCode;
    }
  }
  return errors;
}
