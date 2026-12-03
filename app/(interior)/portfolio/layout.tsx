import type { ReactNode } from "react";

export default function PortfolioLayout({ children, showcase }: { children: ReactNode; showcase: ReactNode }) {
  return <>{children}{showcase}</>;
}
