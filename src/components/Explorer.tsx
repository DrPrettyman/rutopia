import Link from "next/link";
import type { LibraryColour } from "@/sanity/lib/types";

/** The white, sunken "large icons" area of an Explorer window. */
export function ExplorerPane({ children }: { children: React.ReactNode }) {
  return <div className="win95-sunken min-h-40 bg-white p-3 sm:p-5">{children}</div>;
}

export function IconGrid({ children }: { children: React.ReactNode }) {
  return <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">{children}</ul>;
}

/** One icon in an IconGrid: a picture with its label underneath, highlighted navy like a selected file. */
export function ExplorerIcon({
  href,
  label,
  sublabel,
  children,
}: {
  href: string;
  label: string;
  sublabel?: string;
  /** The picture; it fills the full width of the grid cell. */
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link href={href} className="group flex flex-col items-center gap-1.5 text-center outline-none">
        <span className="relative block w-full">{children}</span>
        <span className="px-1 font-bold leading-snug group-hover:bg-win-navy group-hover:text-white group-focus-visible:bg-win-navy group-focus-visible:text-white group-focus-visible:outline group-focus-visible:outline-dotted group-focus-visible:outline-offset-1 group-focus-visible:outline-black">
          {label}
        </span>
        {sublabel && <span className="text-sm text-black/70">{sublabel}</span>}
      </Link>
    </li>
  );
}

/** Explorer's "4 object(s)" status text. */
export function objectCount(n: number) {
  return `${n} object(s)`;
}

const folderColours: Record<LibraryColour, string> = {
  red: "#e03030",
  blue: "#3070e0",
  yellow: "#f8d038",
  green: "#30a050",
  purple: "#9040c8",
  orange: "#f08828",
};

/** A chunky Win95-style folder, used for libraries without their own icon. */
export function FolderIcon({ colour = "yellow" }: { colour?: LibraryColour }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className="block aspect-square w-full p-[22%]" shapeRendering="crispEdges">
      {/* tab */}
      <path d="M3 7h10l2 2h14v4H3z" fill={folderColours[colour]} stroke="black" />
      {/* body */}
      <path d="M3 11h26v16H3z" fill={folderColours[colour]} stroke="black" />
      {/* highlight and shade */}
      <path d="M4 12h24" stroke="white" strokeOpacity={0.7} />
      <path d="M4 26h24" stroke="black" strokeOpacity={0.3} />
    </svg>
  );
}
