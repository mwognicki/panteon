import type {
  consumeBrowserArtifacts,
  failureNodeOutcomes,
  produceNodeArtifacts,
  referenceNodeOutcomes,
} from "../node/interoperability";

declare module "vitest/browser" {
  interface BrowserCommands {
    produceNodeArtifacts: typeof produceNodeArtifacts;
    consumeBrowserArtifacts: typeof consumeBrowserArtifacts;
    referenceNodeOutcomes: typeof referenceNodeOutcomes;
    failureNodeOutcomes: typeof failureNodeOutcomes;
  }
}
