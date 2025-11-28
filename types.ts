export enum DiagramTheme {
  Default = 'default',
  Neutral = 'neutral',
  Dark = 'dark',
  Forest = 'forest',
  Base = 'base'
}

export interface Snippet {
  label: string;
  code: string;
  icon?: string;
  description: string;
}

export type ExportFormat = 'svg' | 'png';

export interface RenderError {
  message: string;
  str: string;
  hash: any;
}

export interface Diagram {
  id: string;
  title: string;
  code: string;
  theme: DiagramTheme;
  font?: string;
  lastModified: number;
  folderId?: string;
}

export interface Folder {
  id: string;
  name: string;
}