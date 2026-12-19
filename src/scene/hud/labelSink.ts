import type { ProjectedLabel } from "./projectLabels";

export interface LabelSink {
  show(labels: readonly ProjectedLabel[]): void;
}

export const NO_LABEL_SINK: LabelSink = { show() {} };
