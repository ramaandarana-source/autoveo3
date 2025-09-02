
export interface RecordingStep {
  type: "setViewport" | "navigate" | "click" | "change" | "keyDown" | "keyUp" | "waitForExpression";
  width?: number;
  height?: number;
  deviceScaleFactor?: number;
  isMobile?: boolean;
  hasTouch?: boolean;
  isLandscape?: boolean;
  url?: string;
  assertedEvents?: {
      type: string;
      url: string;
      title: string;
  }[];
  target?: string;
  selectors?: string[][];
  offsetY?: number;
  offsetX?: number;
  value?: string;
  key?: string;
  expression?: string;
  timeout?: number;
}

export interface Recording {
  title: string;
  steps: RecordingStep[];
}

export interface Website {
  id: number;
  title: string;
  url: string;
  description: string;
  category: string;
  isUserAdded?: boolean;
}

export interface GeneratedVideo {
  id: number;
  videoDataUrl: string;
  title: string;
  hashtags: string[];
  prompt: string;
  storageKey?: string;
}