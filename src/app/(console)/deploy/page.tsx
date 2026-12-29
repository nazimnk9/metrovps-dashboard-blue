import { randomBytes } from "node:crypto";
import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { OrderForm } from "@/features/services/order-form";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Order New Service" };

export default async function Page() {
  const { sshKeys } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="Deploy your VPS" description="Pick a region, plan and image — your server is ready in under a minute." />
      <OrderForm sshKeys={sshKeys} hostname={`server-${randomBytes(3).toString("hex")}.example.com`} />
    </>
  );
}
