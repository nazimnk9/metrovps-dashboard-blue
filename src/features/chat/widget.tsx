"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { cn } from "cn";
import { useT, Title } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Account } from "@/lib/types";
import { sendChat } from "./actions";

export function ChatWidget({ messages }: { messages: Account["chat"] }) {
  const [open, setOpen] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const t = useT();
  useEffect(() => { if (open) end.current?.scrollIntoView({ block: "nearest" }); }, [open, messages.length]);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button size="icon" aria-label={t("Live chat")} title={t("Live chat")} className="no-print fixed right-4 bottom-24 z-30 size-13 rounded-full lg:right-6 lg:bottom-6">
          <MessageCircle className="size-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-[min(22rem,calc(100vw-2rem))]" aria-label={t("Live chat")}>
        <h2 className="font-semibold"><Title>Live chat</Title></h2>
        <p className="text-xs text-muted-foreground">{t("Demo: replies are automatic. No agent is connected.")}</p>
        <div className="my-3 max-h-[40dvh] space-y-2 overflow-y-auto">
          {!messages.length && <p className="w-fit rounded-2xl rounded-bl-md bg-muted px-3 py-2 text-sm">{t("Hello. How can we help?")}</p>}
          {messages.map((m) => (
            <p key={m.id} className={cn("w-fit max-w-[85%] rounded-2xl px-3.5 py-2 text-sm break-words", m.from === "you" ? "ml-auto rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted")}>{m.from === "you" ? m.body : t(m.body)}</p>
          ))}
          <div ref={end} />
        </div>
        <ActionForm action={sendChat} submit="Send" reset fields={[{ name: "body", placeholder: "Write a message", wide: true }]} />
      </PopoverContent>
    </Popover>
  );
}
