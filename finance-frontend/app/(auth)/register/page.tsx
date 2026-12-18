import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Daftar",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      eyebrow="Daftar"
      title={
        <>
          MULAI
          <br />
          TERATUR.
        </>
      }
      description="Buat akun pribadi dan siapkan fondasi yang rapi untuk kebiasaan keuanganmu."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
