import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/auth-card";
import { ForgotForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Reset password" };

export default function Page() {
  return (
    <AuthCard title="Reset password" description="Enter your account email and we'll generate a 6-digit reset code.">
      <ForgotForm />
    </AuthCard>
  );
}
