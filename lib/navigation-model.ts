import "server-only";
import { cache } from "react";
import { getContent } from "./content/repository";
import { getEditorialContent } from "./content/editorial";
import { editorialPath } from "./content/editorial-model";
import {
  interiorRoutesEnabled,
  interiorPublicEnabled,
} from "./interior/release";
import { projectUrl, routes, serviceRoutes } from "./interior/routes";
import {
  capsuleNavigation,
  ecosystemNavigation,
  legalNavigation,
  studioNavigation,
  type NavigationModel,
  type NavigationItem,
} from "./navigation";
import { startProjectHref } from "./contact";
import { serviceGroups } from "./navigation";
import { serviceLabels } from "./interior/routes";
import capabilities from "@/content/capabilities.json";

export const getNavigationModel = cache(async (): Promise<NavigationModel> => {
  if (!interiorRoutesEnabled())
    return {
      primary: [{ label: "Home", href: "/" }],
      utilities: [],
      footer: [],
      projectHref: startProjectHref,
      darkPaths: [],
      groups: [
        {
          id: "explore",
          label: "Explore",
          href: "/",
          shortcuts: [],
          columns: [
            [
              {
                label: "Design work",
                items: [
                  {
                    label: "Brand identity",
                    href: "/#scene-03",
                    detail: "Visual identities and school marks",
                    icon: "Shapes",
                    tone: "clay",
                  },
                  {
                    label: "Illustration",
                    href: "/#scene-01-5",
                    detail: "Characters and original artwork",
                    icon: "PenNib",
                    tone: "sand",
                  },
                  {
                    label: "Apparel",
                    href: "/#scene-04",
                    detail: "Graphics for things you wear",
                    icon: "TShirt",
                    tone: "slate",
                  },
                ],
              },
            ],
            [
              {
                label: "The studio",
                items: [
                  {
                    label: "Built here",
                    href: "/#scene-05",
                    detail: "Inside WestCose Designs",
                    icon: "HouseLine",
                    tone: "moss",
                  },
                  {
                    label: "Explore WestCose",
                    href: "/#scene-06",
                    detail: "Step inside the WestCose world",
                    icon: "GameController",
                    tone: "iris",
                  },
                ],
              },
            ],
          ],
        },
      ],
    };
  const [content, editorials] = await Promise.all([
    getContent(),
    getEditorialContent(),
  ]);
  const paths = new Set<string>([routes.home, routes.brief]);
  content.projects.forEach((p) => paths.add(projectUrl(p.slug)));
  content.services.forEach((s) => paths.add(serviceRoutes[s.slug]));
  editorials.forEach((d) => paths.add(editorialPath(d)));
  if (content.projects.length) paths.add(routes.work);
  if (content.services.length) paths.add(routes.services);
  if (!interiorPublicEnabled() || capabilities.publication === "approved") paths.add(routes.capabilities);
  const available = (items: readonly NavigationItem[]) => items.filter(item => item.href.startsWith("https://") || paths.has(item.href));
  const groups: NavigationModel["groups"][number][] = [];
  const icons = {"logo-design":"PenNib","brand-identity":"Shapes",illustration:"ScribbleLoop","web-interface":"Browser","game-artwork":"GameController","apparel-merchandise":"TShirt","packaging-labels":"Package","print-design":"Signpost"};
  if (paths.has(routes.services)) {
    const sections = serviceGroups.map(group => ({ label:group.title, items:group.services.flatMap(slug => {
      const service = content.services.find(item => item.slug === slug);
      return service ? [{label:serviceLabels[slug],detail:service.summary,href:serviceRoutes[slug],icon:icons[slug],tone:"sand"}] : [];
    })})).filter(section => section.items.length);
    groups.push({id:"services",label:"Services",href:routes.services,columns:[sections.slice(0,2),sections.slice(2)].filter(col=>col.length),shortcuts:[{label:"All services",href:routes.services}]});
  }
  if (paths.has(routes.studio)) groups.push({id:"studio",label:"Studio",href:routes.studio,columns:[
    [{label:"The studio",items:available(studioNavigation).map(item=>({...item,detail:item.detail || "",icon:"HouseLine",tone:"moss"}))}],
    [{label:"From the studio",items:available(ecosystemNavigation).map(item=>({...item,detail:item.detail || "",icon:"ArrowUpRight",tone:"sand"}))}],
  ],shortcuts:[]});
  return {
    primary: available(capsuleNavigation),
    groups,
    utilities: available([...ecosystemNavigation, ...legalNavigation]),
    footer: available([
      { label: "Work", href: routes.work },
      { label: "Services", href: routes.services },
      ...studioNavigation,

    ]),
    projectHref: routes.brief,
    darkPaths: [
      routes.work,
      routes.brief,
      routes.services,
      serviceRoutes["brand-identity"],
      serviceRoutes["game-artwork"],
      serviceRoutes["packaging-labels"],
      serviceRoutes["web-interface"],
      routes.contact,
      routes.labs,

      ...content.services
        .filter((s) => s.composition === "ink")
        .map((s) => serviceRoutes[s.slug]),
      ...content.projects
        .filter((p) => ["world", "poster"].includes(p.openingDevice))
        .map((p) => projectUrl(p.slug)),
    ],
  };
});
