import { NotFoundContent } from "@/components/interior/not-found-content";
import { InteriorChoreography } from "@/components/interior/motion/interior-choreography";
import { InteriorNavTheme } from "@/components/navigation/interior-nav-theme";
import "@/styles/interiors.css";
import "@/styles/interior-editorial.css";
import "@/styles/interior-motion.css";
import "@/styles/interior-premium.css";
import "@/styles/interior-refinement.css";

export default function NotFoundPage() {
  return <main id="main-content" tabIndex={-1} className="wc-interior" data-nav-surface="dark">
    <NotFoundContent />
    <InteriorChoreography />
    <InteriorNavTheme />
  </main>;
}
