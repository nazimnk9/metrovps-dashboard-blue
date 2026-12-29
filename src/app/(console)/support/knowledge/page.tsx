import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Articles } from "@/features/support/articles";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Knowledge Base" };

export default async function Page() {
  await loadAccount();
  return (
    <>
      <PageHeader title="Knowledge base" description="Quick answers for common tasks.">
        <Button asChild><Link href="/support/new"><T>Ask support</T></Link></Button>
      </PageHeader>
      <Articles />
    </>
  );
}
