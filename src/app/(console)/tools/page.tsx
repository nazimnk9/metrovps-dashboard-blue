import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Toolbox } from "@/features/tools/toolbox";

export const metadata: Metadata = { title: "Toolbox" };

export default function Page() {
  return (
    <>
      <PageHeader title="Toolbox" description="Everyday helpers for running servers." />
      <Toolbox />
    </>
  );
}
