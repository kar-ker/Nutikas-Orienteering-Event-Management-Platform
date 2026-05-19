"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { colors, patterns } from "@/lib/styleConfig";
import type { ApiRequestError } from "@/lib/api/transport";

type AuthMode = "login" | "register";

type FormErrors = {
  email?: string;
  password?: string;
  firstname?: string;
  lastname?: string;
};

type AuthFormProps = {
  mode: AuthMode;
  nextPath?: string;
};

function normalizeError(error: unknown) {
  if (error instanceof Error) {
    const apiError = error as ApiRequestError;
    return apiError.messages?.length ? apiError.messages.join(" ") : error.message;
  }

  return "Something went wrong.";
}

export function AuthForm({ mode, nextPath = "/contests" }: AuthFormProps) {
  const router = useRouter();
  const { login, register } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});


  const submitLabel = mode === "login" ? "Log in" : "Register";
  const ctaHref = mode === "login" ? "/register" : "/login";
  const ctaLabel = mode === "login" ? "Create an account" : "Back to login";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setFormErrors({});

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "").trim();
    const firstname = String(formData.get("firstname") ?? "").trim();
    const lastname = String(formData.get("lastname") ?? "").trim();

    const nextErrors: FormErrors = {};

    if (!email) nextErrors.email = "Email is required.";
    if (!password) nextErrors.password = "Password is required.";
    if (mode === "register") {
      if (!firstname) nextErrors.firstname = "First name is required.";
      if (!lastname) nextErrors.lastname = "Last name is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    try {
      setIsSubmitting(true);

      if (mode === "login") {
        await login({ email, password });
      } else {
        await register({ email, password, firstname, lastname });
      }

      router.replace(nextPath);
    } catch (error) {
      setServerError(normalizeError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label className={patterns.label} htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className={patterns.input}
        />
        {formErrors.email ? <p className="text-sm text-red-600">{formErrors.email}</p> : null}
      </div>

      <div className="space-y-2">
        <label className={patterns.label} htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className={patterns.input}
        />
        {formErrors.password ? <p className="text-sm text-red-600">{formErrors.password}</p> : null}
      </div>

      {mode === "register" && (
        <>
          <div className="space-y-2">
            <label className={patterns.label} htmlFor="firstname">
              First name
            </label>
            <input
              id="firstname"
              name="firstname"
              type="text"
              className={patterns.input}
            />
            {formErrors.firstname ? <p className="text-sm text-red-600">{formErrors.firstname}</p> : null}
          </div>

          <div className="space-y-2">
            <label className={patterns.label} htmlFor="lastname">
              Last name
            </label>
            <input
              id="lastname"
              name="lastname"
              type="text"
              className={patterns.input}
            />
            {formErrors.lastname ? <p className="text-sm text-red-600">{formErrors.lastname}</p> : null}
          </div>
        </>
      )}

      {serverError ? (
        <div className={`rounded-2xl border ${colors.alert.warning.border} ${colors.alert.warning.background} px-4 py-3 text-sm ${colors.alert.warning.text}`}>
          {serverError}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className={`inline-flex w-full items-center justify-center rounded-2xl ${colors.button.primary.background} px-4 py-3 text-sm font-semibold ${colors.button.primary.text} transition ${colors.button.primary.hover} disabled:cursor-not-allowed disabled:opacity-70`}
      >
        {isSubmitting ? "Please wait..." : submitLabel}
      </button>

      <div className={`text-center text-sm ${colors.text.primary}`}>
        {mode === "login" ? "Need an account?" : "Already registered?"} {" "}
        <a className="font-semibold underline underline-offset-4" href={ctaHref}>
          {ctaLabel}
        </a>
      </div>
    </form>
  );
}
