"use client";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/**
 * Sections as stops on a short line. Panels stay mounted so form input survives switching.
 * `vertical` gives the settings layout: stops on the left, content on the right.
 */
export function PageTabs({ tabs, vertical }: { tabs: { label: string; icon?: React.ReactNode; content: React.ReactNode }[]; vertical?: boolean }) {
  const t = useT();
  return (
    <Tabs defaultValue={tabs[0]?.label} orientation="horizontal" className={cn("gap-5", vertical && "lg:gap-6 lg:data-[orientation=horizontal]:flex-row")}>
      <div className={cn("w-full overflow-x-auto pb-1", vertical && "lg:w-60 lg:shrink-0")}>
        <TabsList className={cn(
          "h-auto! w-max gap-1 rounded-full border bg-card p-1.5 shadow-soft",
          vertical && "lg:w-full lg:flex-col lg:items-stretch lg:rounded-3xl lg:p-2",
        )}>
          {tabs.map(({ label, icon }) => (
            <TabsTrigger key={label} value={label} className={cn(
              "group/stop h-10! flex-none gap-2 rounded-full border-0 px-4 after:hidden data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:shadow-soft",
              vertical && "lg:justify-start lg:rounded-2xl",
            )}>
              <span aria-hidden className="size-2.5 shrink-0 rounded-full border-2 border-current group-data-[state=active]/stop:bg-current" />
              {icon}{t(label)}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map((tab) => <TabsContent key={tab.label} value={tab.label} forceMount className="min-w-0 data-[state=inactive]:hidden">{tab.content}</TabsContent>)}
    </Tabs>
  );
}
