export const PASSWORD_MIN_LENGTH = 8;
export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 255;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface LoginValues {
  email: string;
  password: string;
}

export interface RegisterValues {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}

export type LoginFieldErrors = Partial<Record<"email" | "password", string>>;
export type RegisterFieldErrors = Partial<
  Record<"name" | "email" | "password" | "passwordConfirmation", string>
>;

export function validateEmail(value: string): string | undefined {
  const email = value.trim();

  if (email.length === 0) {
    return "Email wajib diisi.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    return "Format email tidak valid.";
  }

  return undefined;
}

export function validateLoginPassword(value: string): string | undefined {
  if (value.length === 0) {
    return "Kata sandi wajib diisi.";
  }

  return undefined;
}

export function validateNewPassword(value: string): string | undefined {
  if (value.length === 0) {
    return "Kata sandi wajib diisi.";
  }

  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter.`;
  }

  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
    return "Kata sandi harus mengandung setidaknya satu huruf dan satu angka.";
  }

  return undefined;
}

export function validateName(value: string): string | undefined {
  const name = value.trim();

  if (name.length === 0) {
    return "Nama lengkap wajib diisi.";
  }

  if (name.length < NAME_MIN_LENGTH) {
    return `Nama lengkap minimal ${NAME_MIN_LENGTH} karakter.`;
  }

  if (name.length > NAME_MAX_LENGTH) {
    return `Nama lengkap maksimal ${NAME_MAX_LENGTH} karakter.`;
  }

  return undefined;
}

export function validateLogin(values: LoginValues): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  const emailError = validateEmail(values.email);
  const passwordError = validateLoginPassword(values.password);

  if (emailError) {
    errors.email = emailError;
  }

  if (passwordError) {
    errors.password = passwordError;
  }

  return errors;
}

export function validateRegister(values: RegisterValues): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {};
  const nameError = validateName(values.name);
  const emailError = validateEmail(values.email);
  const passwordError = validateNewPassword(values.password);

  if (nameError) {
    errors.name = nameError;
  }

  if (emailError) {
    errors.email = emailError;
  }

  if (passwordError) {
    errors.password = passwordError;
  }

  if (values.passwordConfirmation.length === 0) {
    errors.passwordConfirmation = "Konfirmasi kata sandi wajib diisi.";
  } else if (values.passwordConfirmation !== values.password) {
    errors.passwordConfirmation = "Konfirmasi kata sandi tidak cocok.";
  }

  return errors;
}
