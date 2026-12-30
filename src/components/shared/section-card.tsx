import { cn } from "cn";
import { T, Title } from "@/components/i18n";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** A titled panel: a short stretch of the current line marks the heading. */
export function SectionCard({ title, description, actions, className, contentClassName, children }: {
  title?: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; className?: string; contentClassName?: string; children?: React.ReactNode;
}) {
  return (
    <Card className={cn("min-w-0 animate-rise", className)}>
      {(title || actions) && (
        <CardHeader className="grid-rows-[auto] items-center">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
            {title && (
              <CardTitle className="flex min-w-0 items-center gap-2.5 leading-snug">
                <span aria-hidden className="h-4 w-1.5 shrink-0 rounded-full bg-primary" />
                <span className="min-w-0"><Title>{title}</Title></span>
              </CardTitle>
            )}
            {description && <CardDescription className="min-w-0 break-words"><T>{description}</T></CardDescription>}
          </div>
          {actions && <CardAction className="row-span-1 self-center flex flex-wrap justify-end gap-2">{actions}</CardAction>}
        </CardHeader>
      )}
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}
