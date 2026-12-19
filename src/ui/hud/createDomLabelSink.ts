import type { i18n } from "i18next";
import {
  SCENE_LABEL_ACTOR_ATTRIBUTE,
  SCENE_LABEL_ATTRIBUTE,
  SCENE_LABEL_FRACTION_DIGITS,
  SCENE_LABEL_VALUE_ATTRIBUTE,
} from "../../constants/sceneLabels";
import { activeLanguage } from "../../i18n/createTranslator";
import { formatNumber } from "../../i18n/formatNumber";
import type { LabelSink } from "../../scene/hud/labelSink";
import type { ProjectedLabel } from "../../scene/hud/projectLabels";

function labelKey(label: ProjectedLabel): string {
  return `${label.actor}:${label.id}`;
}

export function labelText(label: ProjectedLabel, translator: i18n): string {
  const value = formatNumber(
    label.value,
    activeLanguage(translator),
    SCENE_LABEL_FRACTION_DIGITS[label.unit],
  );
  return translator.t(`sceneLabels.${label.id}`, { value });
}

export function createDomLabelSink(layer: HTMLElement, translator: i18n): LabelSink {
  const elements = new Map<string, HTMLElement>();
  const elementFor = (label: ProjectedLabel) => {
    const key = labelKey(label);
    const existing = elements.get(key);
    if (existing) {
      return existing;
    }
    const element = layer.ownerDocument.createElement("span");
    element.className = `scene-label scene-label--${label.id} scene-label--actor-${label.actor}`;
    element.setAttribute(SCENE_LABEL_ATTRIBUTE, label.id);
    element.setAttribute(SCENE_LABEL_ACTOR_ATTRIBUTE, String(label.actor));
    layer.append(element);
    elements.set(key, element);
    return element;
  };
  return {
    show(labels) {
      const shown = new Set<string>();
      for (const label of labels) {
        const element = elementFor(label);
        shown.add(labelKey(label));
        element.hidden = !label.visible;
        element.textContent = labelText(label, translator);
        element.setAttribute(SCENE_LABEL_VALUE_ATTRIBUTE, String(label.value));
        element.style.transform = `translate(${label.x}px, ${label.y}px)`;
      }
      for (const [key, element] of elements) {
        if (!shown.has(key)) {
          element.remove();
          elements.delete(key);
        }
      }
    },
  };
}
