"use client";

import { useActionState, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Send } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import {
  initialContactState,
  type ContactErrorCode,
  type ContactField,
} from "@/lib/contact";
import { submitContact } from "@/lib/contact-actions";

type ContactFormProps = {
  locale?: Locale;
  className?: string;
};

const inputClass =
  "w-full rounded-md border border-border bg-surface px-4 py-3 text-body-sm text-foreground placeholder:text-muted/60 transition-colors duration-200 ease-sg-out focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-heritage-500 aria-[invalid=true]:border-heritage-400";

/**
 * ContactForm — a validated, integration-ready enquiry form.
 *
 * Submissions are validated by a shared Zod schema inside a server action, so
 * the browser and the server agree on the rules. Failures come back as codes
 * and are localised here; the club's inbox is not connected yet, so a valid
 * message reports the explicit `unconfigured` outcome instead of pretending to
 * send. Mounting is keyed so "try again" restores a pristine form.
 */
export function ContactForm({ locale = defaultLocale, className }: ContactFormProps) {
  const [instance, setInstance] = useState(0);
  return (
    <ContactFormInstance
      key={instance}
      locale={locale}
      className={className}
      onReset={() => setInstance((value) => value + 1)}
    />
  );
}

type ContactFormInstanceProps = ContactFormProps & {
  onReset: () => void;
};

function ContactFormInstance({
  locale = defaultLocale,
  className,
  onReset,
}: ContactFormInstanceProps) {
  const dict = getDictionary(locale);
  const [state, formAction, pending] = useActionState(
    submitContact,
    initialContactState,
  );

  const textFields: {
    name: Extract<ContactField, "name" | "email" | "subject">;
    label: string;
    type: "text" | "email";
    autoComplete: string;
    placeholder: string;
  }[] = [
    {
      name: "name",
      label: dict.contact.nameLabel,
      type: "text",
      autoComplete: "name",
      placeholder: dict.contact.nameLabel,
    },
    {
      name: "email",
      label: dict.contact.emailLabel,
      type: "email",
      autoComplete: "email",
      placeholder: dict.contact.emailLabel,
    },
    {
      name: "subject",
      label: dict.contact.subjectLabel,
      type: "text",
      autoComplete: "off",
      placeholder: dict.contact.subjectLabel,
    },
  ];

  const errorFor = (field: ContactField): string | null => {
    const code = state.errors[field] as ContactErrorCode | undefined;
    return code ? dict.contact.errors[code] : null;
  };

  const hasFieldErrors = Object.keys(state.errors).length > 0;
  const showSuccess = state.status === "success";
  const showUnconfigured = state.status === "unconfigured";
  const showGenericError = state.status === "error" && !hasFieldErrors;

  return (
    <div className={cn("mx-auto flex w-full max-w-3xl flex-col gap-8", className)}>
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-title font-semibold text-foreground">
          {dict.contact.formTitle}
        </h2>
        <p className="text-body text-muted">{dict.contact.formDescription}</p>
      </div>

      {showSuccess || showUnconfigured ? (
        <Card
          role="status"
          aria-live="polite"
          className={cn(
            "items-start gap-4 p-8",
            showSuccess
              ? "border-club-400/40 bg-club-400/10"
              : "border-dashed bg-surface-muted",
          )}
        >
          <span
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-pill",
              showSuccess
                ? "bg-club-400 text-charcoal-900"
                : "bg-heritage-500/15 text-heritage-300",
            )}
          >
            {showSuccess ? (
              <CheckCircle2 aria-hidden className="h-6 w-6" />
            ) : (
              <Info aria-hidden className="h-6 w-6" />
            )}
          </span>
          <h3 className="font-display text-title-sm font-semibold text-foreground">
            {showSuccess
              ? dict.contact.successTitle
              : dict.contact.unconfiguredTitle}
          </h3>
          <p className="text-body text-muted">
            {showSuccess
              ? dict.contact.successBody
              : dict.contact.unconfiguredBody}
          </p>
          <Button type="button" variant="outline" onClick={onReset}>
            {dict.contact.sendAnother}
          </Button>
        </Card>
      ) : (
        <form action={formAction} noValidate className="flex flex-col gap-6">
          {showGenericError ? (
            <p
              role="alert"
              className="flex items-start gap-3 rounded-md border border-heritage-500/40 bg-heritage-500/12 px-4 py-3 text-body-sm text-heritage-200"
            >
              <AlertTriangle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
              {dict.contact.errorBody}
            </p>
          ) : null}

          {textFields.map((field) => {
            const message = errorFor(field.name);
            const errorId = `${field.name}-error`;
            return (
              <div key={field.name} className="flex flex-col gap-2">
                <label
                  htmlFor={field.name}
                  className="text-caption font-semibold uppercase tracking-[0.1em] text-muted"
                >
                  {field.label}
                  <span aria-hidden className="ml-1 text-heritage-400">
                    *
                  </span>
                </label>
                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  required
                  defaultValue={state.values[field.name]}
                  aria-invalid={message ? true : undefined}
                  aria-describedby={message ? errorId : undefined}
                  placeholder={field.placeholder}
                  className={inputClass}
                />
                {message ? (
                  <p id={errorId} role="alert" className="text-caption text-club-400">
                    {message}
                  </p>
                ) : null}
              </div>
            );
          })}

          <div className="flex flex-col gap-2">
            <label
              htmlFor="message"
              className="text-caption font-semibold uppercase tracking-[0.1em] text-muted"
            >
              {dict.contact.messageLabel}
              <span aria-hidden className="ml-1 text-heritage-400">
                *
              </span>
            </label>
            <textarea
              id="message"
              name="message"
              rows={6}
              required
              defaultValue={state.values.message}
              aria-invalid={errorFor("message") ? true : undefined}
              aria-describedby={errorFor("message") ? "message-error" : undefined}
              placeholder={dict.contact.messageLabel}
              className={cn(inputClass, "min-h-36 resize-y")}
            />
            {errorFor("message") ? (
              <p id="message-error" role="alert" className="text-caption text-club-400">
                {errorFor("message")}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-caption text-muted">{dict.contact.requiredNote}</p>
            <Button type="submit" size="lg" disabled={pending}>
              <Send aria-hidden className="h-4 w-4" />
              {pending ? dict.contact.sending : dict.contact.submit}
            </Button>
          </div>

          <p
            role="note"
            className="flex items-start gap-3 rounded-md bg-surface-muted px-4 py-3 text-caption text-muted"
          >
            <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            {dict.contact.integrationNotice}
          </p>
        </form>
      )}
    </div>
  );
}
