import type { ViewerCatalog } from "@/lib/content/portfolio-viewer/catalog";

export function mountViewer(
  dialog: HTMLDialogElement,
  catalog: ViewerCatalog,
  slug: string,
  onDismiss: () => void,
  onProject: (slug: string) => void,
): () => void;
