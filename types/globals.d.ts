// Globals injected by third-party scripts loaded in app/layout.tsx.
export {};

declare global {
  interface Window {
    pdfjsLib?: unknown;
    htmlDocx?: unknown;
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (
            element: HTMLElement,
            options: Record<string, unknown>,
          ) => void;
        };
      };
    };
  }
}
