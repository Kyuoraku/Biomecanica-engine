import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PROTOTYPE_SOURCE_FILE } from "../../build/constants/prototype";
import { PROTOTYPE_PATH } from "../../src/constants/routes";
import { createTranslator } from "../../src/i18n/createTranslator";
import en from "../../src/locales/en.json";
import es from "../../src/locales/es.json";
import { App } from "../../src/ui/App";
import { PROTOTYPE_SCENE_MARKERS } from "../constants/prototype";
import { noopSceneMounter } from "../helpers/scene";

describe("U-08 Acceso al prototipo", () => {
  it('[U-08.1][feliz] el encabezado tiene un link "Ver prototipo" que lleva a /prototipo/, también en inglés', () => {
    const { unmount } = render(
      <App translator={createTranslator({ language: "es" })} mountScene={noopSceneMounter} />,
    );
    expect(screen.getByRole("link", { name: es.home.prototypeLink }).getAttribute("href")).toBe(
      PROTOTYPE_PATH,
    );
    unmount();
    render(<App translator={createTranslator({ language: "en" })} mountScene={noopSceneMounter} />);
    expect(screen.getByRole("link", { name: en.home.prototypeLink }).getAttribute("href")).toBe(
      PROTOTYPE_PATH,
    );
  });

  it("[U-08.1][triste] el link no queda con el texto del otro idioma", () => {
    render(<App translator={createTranslator({ language: "en" })} mountScene={noopSceneMounter} />);
    expect(screen.queryByRole("link", { name: es.home.prototypeLink })).toBeNull();
  });

  it("[U-08.2][feliz] el archivo que se sirve en /prototipo/ es el prototipo original con su escena 3D", () => {
    const source = readFileSync(PROTOTYPE_SOURCE_FILE, "utf-8");
    for (const marker of PROTOTYPE_SCENE_MARKERS) {
      expect(source).toContain(marker);
    }
  });

  it("[U-08.2][triste] el sitio nuevo no es el prototipo: su página no trae la escena del prototipo", () => {
    const site = readFileSync("index.html", "utf-8");
    for (const marker of PROTOTYPE_SCENE_MARKERS) {
      expect(site).not.toContain(marker);
    }
  });
});
