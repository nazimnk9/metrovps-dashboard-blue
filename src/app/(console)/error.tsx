"use client";
import { CircleAlert } from "lucide-react";
import { useT } from "@/components/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useT();
  return (
    <Card className="mx-auto mt-10 max-w-lg text-center">
      <CardContent className="space-y-3">
        <CircleAlert className="mx-auto size-10 text-destructive" />
        <h1 className="text-xl font-semibold tracking-tight">{t("Something went wrong")}</h1>
        <p className="text-sm text-muted-foreground">{t("The details were logged on the server. Try again, or open a support ticket if it keeps happening.")}</p>
        <Button onClick={reset}>{t("Try again")}</Button>
      </CardContent>
    </Card>
  );
}
