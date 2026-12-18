export type MoltenPlayer = {
  show(): void;
  update(progress: number): void;
  dispose(): void;
};
export function mountMolten(
  stage: HTMLElement,
  ready: () => void,
  failed: (error: unknown) => void,
): MoltenPlayer;
