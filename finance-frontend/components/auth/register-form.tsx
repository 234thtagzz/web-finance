"use client";

import { LoaderCircle, UserPlus } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { FormAlert } from "@/components/ui/form-alert";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";
import {
  PASSWORD_MIN_LENGTH,
  validateEmail,
  validateName,
  validateNewPassword,
  validateRegister,
} from "@/lib/auth/validation";
import { firstFieldError, normalizeApiError } from "@/lib/utils/errors";

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  passwordConfirmation?: string;
}

export function RegisterForm() {
  const { register, sessionError } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function focusFirstError(errors: FieldErrors) {
    if (errors.name) {
      document.getElementById("register-name")?.focus();
      return;
    }

    if (errors.email) {
      document.getElementById("register-email")?.focus();
      return;
    }

    if (errors.password) {
      document.getElementById("register-password")?.focus();
      return;
    }

    if (errors.passwordConfirmation) {
      document.getElementById("register-password-confirmation")?.focus();
    }
  }

  function handleConfirmationBlur() {
    if (passwordConfirmation.length > 0 && passwordConfirmation !== password) {
      setFieldErrors((current) => ({
        ...current,
        passwordConfirmation: "Konfirmasi kata sandi tidak cocok.",
      }));
      return;
    }

    setFieldErrors((current) => ({ ...current, passwordConfirmation: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setFormError(null);

    const values = {
      name: name.trim(),
      email: email.trim(),
      password,
      passwordConfirmation,
    };
    const errors = validateRegister(values);
    setFieldErrors(errors);

    if (
      errors.name ||
      errors.email ||
      errors.password ||
      errors.passwordConfirmation
    ) {
      focusFirstError(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        name: values.name,
        email: values.email,
        password: values.password,
        password_confirmation: values.passwordConfirmation,
      });
    } catch (error) {
      const normalized = normalizeApiError(error);
      const serverErrors: FieldErrors = {
        name: firstFieldError(normalized.fieldErrors, "name"),
        email: firstFieldError(normalized.fieldErrors, "email"),
        password: firstFieldError(normalized.fieldErrors, "password"),
        passwordConfirmation: firstFieldError(normalized.fieldErrors, "password_confirmation"),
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
        <span className="neo-chip w-fit bg-accent-blue">Daftar</span>
        <h2
          id="register-heading"
          className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
        >
          Buat akun baru
        </h2>
        <p className="max-w-[42ch] text-base leading-relaxed text-muted">
          Mulai bangun kebiasaan keuangan yang lebih tertata dengan akun pribadimu.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-labelledby="register-heading"
        className="flex flex-col gap-5"
      >
        <FormAlert message={formError ?? sessionError} />

        <TextField
          id="register-name"
          name="name"
          type="text"
          label="Nama lengkap"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setFormError(null);
            if (fieldErrors.name) {
              setFieldErrors((current) => ({ ...current, name: undefined }));
            }
          }}
          onBlur={() =>
            setFieldErrors((current) => ({ ...current, name: validateName(name) }))
          }
          error={fieldErrors.name}
          placeholder="Nama lengkapmu"
          autoComplete="name"
          maxLength={255}
          required
          disabled={isSubmitting}
        />

        <TextField
          id="register-email"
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
          onBlur={() =>
            setFieldErrors((current) => ({ ...current, email: validateEmail(email) }))
          }
          error={fieldErrors.email}
          placeholder="nama@email.com"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          disabled={isSubmitting}
        />

        <PasswordField
          id="register-password"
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
          onBlur={() =>
            setFieldErrors((current) => ({
              ...current,
              password: validateNewPassword(password),
            }))
          }
          error={fieldErrors.password}
          hint={`Minimal ${PASSWORD_MIN_LENGTH} karakter, mengandung huruf dan angka.`}
          autoComplete="new-password"
          required
          disabled={isSubmitting}
        />

        <PasswordField
          id="register-password-confirmation"
          name="password_confirmation"
          label="Konfirmasi kata sandi"
          value={passwordConfirmation}
          onChange={(event) => {
            setPasswordConfirmation(event.target.value);
            setFormError(null);
            if (fieldErrors.passwordConfirmation) {
              setFieldErrors((current) => ({ ...current, passwordConfirmation: undefined }));
            }
          }}
          onBlur={handleConfirmationBlur}
          error={fieldErrors.passwordConfirmation}
          autoComplete="new-password"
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
            <UserPlus aria-hidden="true" className="size-5" />
          )}
          <span>{isSubmitting ? "Membuat akun..." : "Buat akun"}</span>
        </button>
      </form>

      <p className="border-t-[3px] border-ink pt-5 text-sm text-muted">
        Sudah punya akun?{" "}
        <Link href="/login" className="neo-link">
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
