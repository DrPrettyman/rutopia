import { BellIcon } from "@sanity/icons/Bell";
import { defineField, defineType } from "sanity";

export const message = defineType({
  name: "message",
  title: "Bulletin message",
  type: "document",
  icon: BellIcon,
  description: "A bulletin message. The newest three (or the pinned one plus the newest two) show on the homepage.",
  fields: [
    defineField({
      name: "body",
      title: "Message",
      type: "text",
      rows: 4,
      description: "Line breaks are kept.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "date",
      type: "date",
      description: "Shown at the top right. Newest messages come first.",
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (r) => r.required(),
    }),
    defineField({
      name: "urgent",
      type: "boolean",
      description: "Puts URGENT in red before the message.",
      initialValue: false,
    }),
    defineField({
      name: "pinned",
      type: "boolean",
      description: "Keeps this message in the top slot, showing “Pinned” instead of the date. Only one message can be pinned.",
      initialValue: false,
      validation: (r) =>
        r.custom(async (pinned, context) => {
          if (!pinned) return true;
          const id = context.document?._id.replace(/^drafts\./, "");
          const other = await context
            .getClient({ apiVersion: "2025-10-01" })
            .fetch<string | null>(
              `*[_type == "message" && pinned == true && !(_id in path("drafts.**")) && !(_id in path("versions.**")) && _id != $id][0].body`,
              { id },
            );
          return other
            ? `Another message is already pinned (“${other.slice(0, 40)}…”). Unpin that one first.`
            : true;
        }),
    }),
  ],
  orderings: [{ title: "Newest first", name: "newest", by: [{ field: "date", direction: "desc" }] }],
  preview: {
    select: { body: "body", date: "date", urgent: "urgent", pinned: "pinned" },
    prepare: ({ body, date, urgent, pinned }) => ({
      title: `${urgent ? "URGENT: " : ""}${body ?? "(empty)"}`,
      subtitle: pinned ? `Pinned · ${date ?? ""}` : date,
    }),
  },
});
