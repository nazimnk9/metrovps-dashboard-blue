import type { Metadata } from "next";
import { DomainSearch } from "@/features/domains/search";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Domain Registration" };

export default async function Page() {
  const { data } = await loadAccount();
  return <DomainSearch owned={data.domains.map((d) => d.name)} />;
}
