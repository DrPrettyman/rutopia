export type SanityImage = {
  _type?: "image";
  asset: {
    _id: string;
    url: string;
    metadata?: { lqip?: string; dimensions?: { width: number; height: number; aspectRatio: number } };
  };
  crop?: unknown;
  hotspot?: unknown;
  alt?: string;
};

export type LibraryColour = "red" | "blue" | "yellow" | "green" | "purple" | "orange";

export type LibrarySummary = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  colour?: LibraryColour;
  icon?: SanityImage;
};

export type SeriesSummary = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  icon?: SanityImage;
};

export type ComicSummary = {
  _id: string;
  title: string;
  slug: string;
  issueNumber?: number;
  publishedAt?: string;
  cover?: SanityImage;
};

export type LibraryWithSeries = LibrarySummary & { series: SeriesSummary[] };

export type SeriesWithComics = SeriesSummary & {
  library: { title: string; slug: string };
  comics: ComicSummary[];
};

export type ComicPage =
  | { _key: string; _type: "comicImage"; image: SanityImage; alt?: string; transcript?: string }
  | { _key: string; _type: "comicVideo"; url: string; mimeType?: string; poster?: SanityImage; caption?: string };

export type Comic = {
  _id: string;
  title: string;
  slug: string;
  issueNumber?: number;
  description?: string;
  series: { title: string; slug: string };
  library: { title: string; slug: string };
  /** All comics in the same series (this one included), in reading order. */
  seriesComics: { title: string; slug: string }[];
  pages: ComicPage[];
};

export type Message = {
  _id: string;
  body: string;
  /** YYYY-MM-DD */
  date: string;
  urgent?: boolean;
  pinned?: boolean;
};

export type HomeMessages = { pinned: Message | null; recent: Message[]; total: number };

export type HomeLinks = {
  libraries: { title: string; slug: string }[];
  series: { title: string; slug: string; library: { title: string; slug: string } }[];
};
