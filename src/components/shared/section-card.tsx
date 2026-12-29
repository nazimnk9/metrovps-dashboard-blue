import { cn } from "cn";
import { T } from "@/components/i18n";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** A titled surface: header with optional actions, then the content. */
export function SectionCard({ title, description, actions, className, contentClassName, children }: {
  title?: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; className?: string; contentClassName?: string; children?: React.ReactNode;
}) {
  return (
    <Card className={cn("min-w-0", className)}>
      {(title || actions) && (
        <CardHeader>
          {title && <CardTitle className="leading-snug break-words"><T>{title}</T></CardTitle>}
          {description && <CardDescription><T>{description}</T></CardDescription>}
          {actions && <CardAction className="flex flex-wrap justify-end gap-2">{actions}</CardAction>}
        </CardHeader>
      )}
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}
