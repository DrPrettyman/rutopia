/** Message shown inside an empty Finder pane. */
export function EmptyState({ children }: { children: React.ReactNode }) {
  return <p className="py-10 text-center">{children}</p>;
}
