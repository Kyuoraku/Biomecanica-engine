import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { ROOT_ELEMENT_ID } from "../constants/app";
import { createTranslator } from "../i18n/createTranslator";
import { mountScene } from "../scene/mountScene";
import { parseSceneConfig } from "../url/sceneConfig";
import { App } from "./App";
import type { SceneMounter } from "./sceneMounter";

export class MissingRootElementError extends Error {
  constructor(id: string) {
    super(`Root element #${id} not found`);
    this.name = "MissingRootElementError";
  }
}

export function mountApp(
  document: Document,
  sceneMounter: SceneMounter = (container, canvas, labels) =>
    mountScene(container, canvas, parseSceneConfig(document.location.search), labels),
  rootId: string = ROOT_ELEMENT_ID,
): Root {
  const element = document.getElementById(rootId);
  if (!element) {
    throw new MissingRootElementError(rootId);
  }
  const root = createRoot(element);
  root.render(
    <StrictMode>
      <App translator={createTranslator({ document })} mountScene={sceneMounter} />
    </StrictMode>,
  );
  return root;
}
