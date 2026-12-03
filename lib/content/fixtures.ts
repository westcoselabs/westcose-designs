import "server-only";
import data from "@/content/editorial-fixtures.json";
import projects from "@/content/phase5-projects.json";
import services from "@/content/phase5-services.json";
import { projectSchema, serviceSchema, type ContentCollection } from "./model";
import { curateProjects } from "./curation";

export function fixtureContent(): ContentCollection {
  return {
    projects: curateProjects(
      [...data.projects, ...projects].map((value) =>
        projectSchema.parse(value),
      ),
    ),
    services: [...data.services, ...services].map((value) =>
      serviceSchema.parse(value),
    ),
  };
}
