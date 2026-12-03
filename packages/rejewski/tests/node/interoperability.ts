import { createRequire } from "node:module";

import { consumeArtifacts, produceArtifacts } from "../support/interchange.ts";
import { failureOutcomes, referenceOutcomes } from "../support/reference-outcomes.ts";

// This uses Node's require export condition, outside Vite's browser module loader.
const NODE_API = createRequire(import.meta.url)(
  "@panteon/rejewski",
) as typeof import("@panteon/rejewski");

export const produceNodeArtifacts = async () => produceArtifacts(NODE_API);
export const consumeBrowserArtifacts = async (artifacts: Parameters<typeof consumeArtifacts>[1]) =>
  consumeArtifacts(NODE_API, artifacts);
export const referenceNodeOutcomes = async () => referenceOutcomes(NODE_API);
export const failureNodeOutcomes = async () => failureOutcomes(NODE_API);
