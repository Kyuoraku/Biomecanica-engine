import type { i18n } from "i18next";
import { I18nextProvider } from "react-i18next";
import { HomePage } from "./components/HomePage";
import { type SceneMounter, SceneMounterContext } from "./sceneMounter";

type AppProps = {
  translator: i18n;
  mountScene: SceneMounter;
};

export function App({ translator, mountScene }: AppProps) {
  return (
    <I18nextProvider i18n={translator}>
      <SceneMounterContext.Provider value={mountScene}>
        <HomePage />
      </SceneMounterContext.Provider>
    </I18nextProvider>
  );
}
