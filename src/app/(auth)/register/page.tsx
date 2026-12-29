import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/auth-card";
import { RegisterForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <AuthCard title="Create your account" description="Launch servers, register domains and manage billing — it takes about a minute.">
      <RegisterForm />
    </AuthCard>
  );
}
