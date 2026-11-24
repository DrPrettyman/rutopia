import Image from "next/image";
import Link from "next/link";
import type { LibraryColour } from "@/sanity/lib/types";

/** The white icon-view area of a Finder window. */
export function FinderPane({ children }: { children: React.ReactNode }) {
  return <div className="min-h-40 border border-black bg-white p-3 sm:p-5">{children}</div>;
}

export function IconGrid({ children }: { children: React.ReactNode }) {
  return <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">{children}</ul>;
}

/**
 * One icon in an IconGrid: a picture with its name underneath. Hovered or focused, it looks
 * selected the Mac OS 9 way: name in white on the highlight colour, picture darkened.
 */
export function FinderIcon({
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
        <span className="relative block w-full transition-[filter] group-hover:brightness-75 group-focus-visible:brightness-75">
          {children}
        </span>
        <span className="px-1 font-chicago leading-snug group-hover:bg-mac-accent group-hover:text-white group-focus-visible:bg-mac-accent group-focus-visible:text-white group-focus-visible:outline-2 group-focus-visible:outline-offset-1 group-focus-visible:outline-mac-accent">
          {label}
        </span>
        {sublabel && <span className="text-sm text-black/70">{sublabel}</span>}
      </Link>
    </li>
  );
}

/** The Finder's "4 items" count. */
export function itemCount(n: number) {
  return n === 1 ? "1 item" : `${n} items`;
}

/**
 * The Mac OS 9 folder, label-coloured, for libraries without their own icon. The 32px bitmap is
 * scaled by a whole number (3×, 4× or 5×) so its pixels stay square. Tinted copies are made by
 * scripts/build-folder-icons.py.
 */
export function FolderIcon({ colour }: { colour?: LibraryColour }) {
  return (
    <span className="grid aspect-square w-full place-items-center">
      <Image
        src={colour ? `/macos9/folder-${colour}-32.png` : "/macos9/folder-32.png"}
        alt=""
        width={32}
        height={32}
        className="size-24 [image-rendering:pixelated] sm:size-32 lg:size-40"
      />
    </span>
  );
}
