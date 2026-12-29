"use client";
import { useState } from "react";
import { useT } from "@/components/i18n";
import { CopyButton } from "@/components/shared/copy-button";
import { DetailList } from "@/components/shared/detail-list";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { chmod, password, subnet } from "./calc";

export function Toolbox() {
  const t = useT();
  const [length, setLength] = useState(20);
  const [secret, setSecret] = useState("");
  const [cidr, setCidr] = useState("192.168.1.10/24");
  const [mode, setMode] = useState("755");
  const net = subnet(cidr);
  const perms = chmod(mode);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-3">
      <SectionCard title="Password generator" description="Made in your browser and never sent anywhere" contentClassName="space-y-3">
        <Label htmlFor="pw-length">{t("Length")}</Label>
        <Input id="pw-length" type="number" min={12} max={64} value={length} onChange={(e) => setLength(Number(e.target.value))} />
        <Button type="button" className="w-full" onClick={() => setSecret(password(length))}>{t("Generate")}</Button>
        {secret && <div className="flex gap-2"><Input readOnly value={secret} aria-label="Generated password" className="font-mono" /><CopyButton value={secret} /></div>}
      </SectionCard>
      <SectionCard title="Subnet calculator" description="IPv4 address with a prefix length" contentClassName="space-y-3">
        <Label htmlFor="cidr">{t("CIDR")}</Label>
        <Input id="cidr" value={cidr} onChange={(e) => setCidr(e.target.value)} className="font-mono" />
        {net ? <DetailList items={net.map(([k, v]) => [k, v, "font-mono"] as const)} /> : <p role="alert" className="text-sm text-destructive">{t("Enter something like 10.0.0.0/24")}</p>}
      </SectionCard>
      <SectionCard title="File permissions" description="What a chmod number means" contentClassName="space-y-3">
        <Label htmlFor="mode">{t("Mode")}</Label>
        <Input id="mode" value={mode} maxLength={3} inputMode="numeric" onChange={(e) => setMode(e.target.value)} className="font-mono" />
        {perms ? <DetailList items={perms.map(([k, v]) => [k, v] as const)} /> : <p role="alert" className="text-sm text-destructive">{t("Use three digits from 0 to 7")}</p>}
      </SectionCard>
    </div>
  );
}
