import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/auth-card";
import { RegisterForm } from "@/features/auth/forms";

export const metadata: Metadata = { title: "Create account" };

export default async function Page({ searchParams }: PageProps<"/register">) {
  const { ref } = await searchParams;
  return (
    <AuthCard title="Create your account" description="Launch servers, register domains and manage billing — it takes about a minute.">
      <RegisterForm referral={typeof ref === "string" ? ref.slice(0, 40) : undefined} />
    </AuthCard>
  );
}
