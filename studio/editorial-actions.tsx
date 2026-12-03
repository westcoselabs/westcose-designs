import type { DocumentActionComponent, DocumentActionsResolver } from "sanity";

function approved(value: unknown): boolean {
  if (!value || typeof value !== "object") return true;
  if (Array.isArray(value)) return value.every(approved);
  const item = value as Record<string, unknown>;
  if (
    item._type === "artwork" &&
    (item.approval !== "approved" || item.source !== "sanity")
  )
    return false;
  if (item._type === "reviewMotion") return false;
  return Object.values(item).every(approved);
}
const OpenPreview: DocumentActionComponent = ({ draft, published, type }) => {
  const doc = draft || published;
  const slug = (doc?.slug as { current?: string } | undefined)?.current;
  const origin = process.env.SANITY_STUDIO_PREVIEW_ORIGIN;
  return {
    label: "Open private preview",
    disabled: !slug || !origin,
    title: origin ? undefined : "Configure SANITY_STUDIO_PREVIEW_ORIGIN",
    onHandle: () => {
      if (!origin || !slug) return;
      const url = new URL("/preview/", origin);
      url.searchParams.set("type", type);
      url.searchParams.set("slug", slug);
      window.open(url.toString(), "_blank", "noopener,noreferrer");
    },
  };
};
export const editorialActions: DocumentActionsResolver = (previous) => [
  ...previous.map((Action) => {
    if (Action.action !== "publish") return Action;
    const ApprovedPublish: DocumentActionComponent = (props) => {
      const action = Action(props);
      const doc = props.draft || props.published;
      const ready = doc?.publication === "approved" && approved(doc);
      return action
        ? {
            ...action,
            disabled: action.disabled || !ready,
            title: !ready
              ? "Approve the document and its assets. Private review media cannot be published."
              : action.title,
          }
        : null;
    };
    ApprovedPublish.action = "publish";
    return ApprovedPublish;
  }),
  OpenPreview,
];
