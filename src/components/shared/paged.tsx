"use client";
import { Children, useState } from "react";
import { Pagination } from "./pagination";

/** A list that shows `size` of its children at a time. The pager appears once there is a second page. */
export function Paged({ children, size = 5, as: Tag = "ul", className }: { children: React.ReactNode; size?: number; as?: "ul" | "div"; className?: string }) {
  const [page, setPage] = useState(0);
  const items = Children.toArray(children);
  const pages = Math.max(1, Math.ceil(items.length / size));
  // Removing the last item of the last page steps back a page.
  const current = Math.min(page, pages - 1);
  return (
    <div className="space-y-4">
      <Tag className={className}>{items.slice(current * size, (current + 1) * size)}</Tag>
      {pages > 1 && <Pagination page={current} pages={pages} total={items.length} size={size} onPage={setPage} />}
    </div>
  );
}
