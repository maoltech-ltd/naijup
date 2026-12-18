import type { ReactNode } from "react";

// Plain, server-rendered layout for trust pages (disclaimer, editorial policy).
export default function PolicyPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <main className="px-5 py-12 text-dark dark:text-light sm:px-10 md:px-24 sxl:px-32">
      <article className="prose prose-lg mx-auto max-w-3xl dark:prose-invert prose-a:text-accent dark:prose-a:text-accentDark">
        <h1>{title}</h1>
        <p className="text-sm text-gray dark:text-light/60">Last updated: {updated}</p>
        {children}
      </article>
    </main>
  );
}
