"use client";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/**
 * Tabbed sections. Panels stay mounted so form input survives switching.
 * `vertical` gives the settings layout: navigation on the left, content on the right.
 */
export function PageTabs({ tabs, vertical }: { tabs: { label: string; icon?: React.ReactNode; content: React.ReactNode }[]; vertical?: boolean }) {
  const t = useT();
  return (
    <Tabs defaultValue={tabs[0]?.label} orientation="horizontal" className={cn("gap-4", vertical && "lg:gap-8 lg:data-[orientation=horizontal]:flex-row")}>
      <div className={cn("w-full overflow-x-auto", vertical && "lg:w-52 lg:shrink-0")}>
        <TabsList className={cn(vertical && "lg:w-full lg:group-data-[orientation=horizontal]/tabs:h-auto lg:flex-col lg:items-stretch lg:bg-transparent lg:p-0")}>
          {tabs.map(({ label, icon }) => (
            <TabsTrigger key={label} value={label} className={cn("px-3", vertical && "lg:h-9 lg:flex-none lg:justify-start lg:data-[state=active]:bg-muted lg:data-[state=active]:shadow-none")}>
              {icon}{t(label)}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map((tab) => <TabsContent key={tab.label} value={tab.label} forceMount className="min-w-0 data-[state=inactive]:hidden">{tab.content}</TabsContent>)}
    </Tabs>
  );
}
