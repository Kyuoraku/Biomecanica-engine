import type { i18n } from "i18next";
import { useState } from "react";
import { I18nextProvider } from "react-i18next";
import { HomePage } from "./components/HomePage";
import { type SceneMounter, SceneMounterContext } from "./sceneMounter";
import { createSceneStore, SceneStoreContext } from "./state/sceneStore";

type AppProps = {
  translator: i18n;
  mountScene: SceneMounter;
};

export function App({ translator, mountScene }: AppProps) {
  const [store] = useState(createSceneStore);
  return (
    <I18nextProvider i18n={translator}>
      <SceneMounterContext.Provider value={mountScene}>
        <SceneStoreContext.Provider value={store}>
          <HomePage />
        </SceneStoreContext.Provider>
      </SceneMounterContext.Provider>
    </I18nextProvider>
  );
}
