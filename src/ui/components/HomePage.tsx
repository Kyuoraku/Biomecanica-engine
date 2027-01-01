import { ExercisePanel } from "./ExercisePanel";
import { SceneCanvas } from "./SceneCanvas";
import { SiteHeader } from "./SiteHeader";

export function HomePage() {
  return (
    <div className="home">
      <SiteHeader />
      <main className="home__content">
        <SceneCanvas />
        <ExercisePanel />
      </main>
    </div>
  );
}
