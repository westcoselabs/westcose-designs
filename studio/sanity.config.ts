import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemaTypes";
import { editorialActions } from "./editorial-actions";
const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET;
if (!projectId || !dataset)
  throw new Error(
    "Set SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET in studio/.env.local. See docs/14-westcose-designs-cms.md.",
  );
export default defineConfig({
  name: "westcose",
  title: "WestCose editorial",
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Studio content")
          .items([
            S.listItem()
              .title("Feature case studies")
              .child(
                S.documentList()
                  .title("Features")
                  .filter('_type == "project" && kind == "feature"'),
              ),
            S.listItem()
              .title("Visual projects")
              .child(
                S.documentList()
                  .title("Visual projects")
                  .filter('_type == "project" && kind == "plate"'),
              ),
            S.documentTypeListItem("service").title("Services"),
          ]),
    }),
  ],
  schema: { types: schemaTypes },
  document: { actions: editorialActions },
});
