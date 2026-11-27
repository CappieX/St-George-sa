"use server";

import { getServerEnv } from "@/config/env.server";
import {
  collectContactErrors,
  contactSchema,
  readContactValues,
  type ContactFormState,
} from "./contact";

/**
 * Validates and (when configured) delivers a contact message.
 *
 * The club's inbox is not yet connected. When `CONTACT_FORM_ENDPOINT` is unset
 * the action still validates the submission and reports an explicit
 * `unconfigured` outcome rather than silently pretending to deliver — the
 * interface then tells the visitor the message could not be delivered yet.
 * Setting the env var to a webhook activates real delivery with no code change.
 */
export async function submitContact(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const values = readContactValues(formData);
  const parsed = contactSchema.safeParse(values);

  if (!parsed.success) {
    return {
      status: "error",
      errors: collectContactErrors(parsed.error),
      values,
    };
  }

  const endpoint = getServerEnv().CONTACT_FORM_ENDPOINT;
  if (!endpoint) {
    return { status: "unconfigured", errors: {}, values };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    if (!response.ok) return { status: "error", errors: {}, values };
    return { status: "success", errors: {}, values };
  } catch {
    return { status: "error", errors: {}, values };
  }
}
