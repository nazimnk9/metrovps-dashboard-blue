import type { Metadata } from "next";
import { CircleCheck } from "lucide-react";
import { T } from "@/components/i18n";
import { AuthCard } from "@/features/auth/auth-card";
import { LoginForm } from "@/features/auth/forms";
import { env } from "@/server/env";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: PageProps<"/login">) {
  const { reset } = await searchParams;
  const demoAvailable = env().ALLOW_DEMO === "true" && !!env().DEMO_EMAIL;
  return (
    <AuthCard title="Welcome back" description="Sign in to open your MetroVPS console.">
      {reset === "1" && (
        <p role="status" className="mb-4 flex items-start gap-2 rounded-2xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
          <CircleCheck className="mt-0.5 size-4 shrink-0" /><T>Password updated. Sign in with your new password.</T>
        </p>
      )}
      <LoginForm demoAvailable={demoAvailable} />
    </AuthCard>
  );
}
