import { T } from "@/components/i18n";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AuthCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle><h1 className="text-lg font-semibold tracking-tight"><T>{title}</T></h1></CardTitle>
        <CardDescription><T>{description}</T></CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
