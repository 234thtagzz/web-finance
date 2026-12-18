import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk",
};

export default function LoginPage() {
  return (
    <AuthLayout
      eyebrow="Masuk"
      title={
        <>
          UANGMU.
          <br />
          ATURANMU.
        </>
      }
      description="Kendalikan keuanganmu. Bangun kebiasaan finansial yang lebih baik mulai hari ini."
    >
      <LoginForm />
    </AuthLayout>
  );
}
