import { createRequire } from "node:module";

import { consumeArtifacts, produceArtifacts } from "../support/interchange.ts";
import { failureOutcomes, referenceOutcomes } from "../support/reference-outcomes.ts";

// This uses Node's require export condition, outside Vite's browser module loader.
const NODE_API = createRequire(import.meta.url)(
  "@panteon/rejewski",
) as typeof import("@panteon/rejewski");

export const produceNodeArtifacts = () => produceArtifacts(NODE_API);
export const consumeBrowserArtifacts = (artifacts: Parameters<typeof consumeArtifacts>[1]) =>
  consumeArtifacts(NODE_API, artifacts);
export const referenceNodeOutcomes = () => referenceOutcomes(NODE_API);
export const failureNodeOutcomes = () => failureOutcomes(NODE_API);
