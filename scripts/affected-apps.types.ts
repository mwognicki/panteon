export interface IWorkspace {
  name: string;
  directory: string;
  dependencies: string[];
}

export interface IWorkspaceManifest {
  name: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

export interface IChangeEvent {
  before?: string;
  after?: string;
  pull_request?: {
    base: { sha: string };
    head: { sha: string };
  };
}
