import type { StructureResolver } from "sanity/structure";
import { BellIcon } from "@sanity/icons/Bell";

/** Studio sidebar: Libraries → Series → Comics, browsing comics by series, then the bulletin messages. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Rutopia")
    .items([
      S.documentTypeListItem("library").title("Libraries"),
      S.documentTypeListItem("series").title("Series"),
      S.listItem()
        .title("Comics by series")
        .child(
          S.documentTypeList("series")
            .title("Pick a series")
            .child((seriesId) =>
              S.documentList()
                .title("Comics")
                .filter('_type == "comic" && series._ref == $seriesId')
                .params({ seriesId })
                .initialValueTemplates([S.initialValueTemplateItem("comic-in-series", { seriesId })]),
            ),
        ),
      S.documentTypeListItem("comic").title("All comics"),
      S.divider(),
      S.listItem()
        .id("bulletin")
        .title("Bulletin")
        .icon(BellIcon)
        .schemaType("message")
        .child(
          S.documentTypeList("message")
            .id("bulletin-messages")
            .title("Bulletin messages")
            .defaultOrdering([{ field: "date", direction: "desc" }])
            .initialValueTemplates([S.initialValueTemplateItem("message")]),
        ),
    ]);
