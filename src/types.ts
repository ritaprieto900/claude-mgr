export type ItemType = 'plugin' | 'skill' | 'mcp' | 'hook';

export type SourceKind =
  | 'plugin-marketplace'
  | 'skillhub'
  | 'lobehub'
  | 'npm-global'
  | 'pip'
  | 'symlink'
  | 'manual'
  | 'builtin';

export interface SourceInfo {
  kind: SourceKind;
  repo?: string;
  version?: string;
  latestVersion?: string;
  installedAt?: string;
}

export type ItemStatus = 'healthy' | 'warning' | 'error';

export interface Warning {
  type: 'version-outdated' | 'source-unreachable' | 'symlink-missing-target' | 'dep-missing';
  message: string;
}

export interface ScannedError {
  type: 'broken-install' | 'missing-dependency' | 'corrupted-config';
  message: string;
}

export interface Dep {
  name: string;
  type: 'npm' | 'pip' | 'system' | 'cli';
  version?: string;
  installed: boolean;
}

export interface ScannedItem {
  id: string;
  type: ItemType;
  name: string;
  source: SourceInfo;
  status: ItemStatus;
  warnings: Warning[];
  errors: ScannedError[];
  dependencies: Dep[];
  location: string;
}

export interface ScannerResult {
  items: ScannedItem[];
  errors: string[];
}

export interface Scanner {
  name: string;
  scan(): Promise<ScannerResult>;
}
