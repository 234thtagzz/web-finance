"use client";

import { LoaderCircle, LogIn } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { FormAlert } from "@/components/ui/form-alert";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";
import {
  validateEmail,
  validateLogin,
  validateLoginPassword,
} from "@/lib/auth/validation";
import { firstFieldError, normalizeApiError } from "@/lib/utils/errors";

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginForm() {
  const { login, sessionError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function focusFirstError(errors: FieldErrors) {
    if (errors.email) {
      document.getElementById("login-email")?.focus();
      return;
    }

    if (errors.password) {
      document.getElementById("login-password")?.focus();
    }
  }

  function handleEmailBlur() {
    setFieldErrors((current) => ({ ...current, email: validateEmail(email) }));
  }

  function handlePasswordBlur() {
    setFieldErrors((current) => ({ ...current, password: validateLoginPassword(password) }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setFormError(null);

    const values = { email: email.trim(), password };
    const errors = validateLogin(values);
    setFieldErrors(errors);

    if (errors.email || errors.password) {
      focusFirstError(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      await login(values);
    } catch (error) {
      const normalized = normalizeApiError(error);
      const serverErrors: FieldErrors = {
        email: firstFieldError(normalized.fieldErrors, "email"),
        password: firstFieldError(normalized.fieldErrors, "password"),
      };
      setFieldErrors(serverErrors);
      setFormError(normalized.message);
      window.setTimeout(() => focusFirstError(serverErrors), 0);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <span className="neo-chip w-fit bg-accent-green">Masuk</span>
        <h2
          id="login-heading"
          className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
        >
          Masuk ke akunmu
        </h2>
        <p className="max-w-[42ch] text-base leading-relaxed text-muted">
          Lanjutkan pengelolaan keuanganmu dari tempat terakhir kamu berhenti.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-labelledby="login-heading"
        className="flex flex-col gap-5"
      >
        <FormAlert message={formError ?? sessionError} />

        <TextField
          id="login-email"
          name="email"
          type="email"
          label="Email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setFormError(null);
            if (fieldErrors.email) {
              setFieldErrors((current) => ({ ...current, email: undefined }));
            }
          }}
          onBlur={handleEmailBlur}
          error={fieldErrors.email}
          placeholder="nama@email.com"
          autoComplete="username"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          disabled={isSubmitting}
        />

        <PasswordField
          id="login-password"
          name="password"
          label="Kata sandi"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setFormError(null);
            if (fieldErrors.password) {
              setFieldErrors((current) => ({ ...current, password: undefined }));
            }
          }}
          onBlur={handlePasswordBlur}
          error={fieldErrors.password}
          autoComplete="current-password"
          required
          disabled={isSubmitting}
        />

        <button
          type="submit"
          className="neo-btn neo-btn-primary w-full"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          ) : (
            <LogIn aria-hidden="true" className="size-5" />
          )}
          <span>{isSubmitting ? "Memeriksa..." : "Masuk"}</span>
        </button>
      </form>

      <p className="border-t-[3px] border-ink pt-5 text-sm text-muted">
        Belum punya akun?{" "}
        <Link href="/register" className="neo-link">
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}
