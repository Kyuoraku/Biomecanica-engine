import { createContext, useContext } from "react";
import { createStore, type StoreApi, useStore } from "zustand";
import type { ExerciseId } from "../../constants/exercises";
import {
  defaultExerciseParams,
  type ExerciseParams,
  exerciseLoad,
  exerciseRange,
} from "../../exercise/exerciseParams";

export type SceneStoreState = {
  exercise: ExerciseParams | null;
  start(params: ExerciseParams): void;
  selectExercise(exercise: ExerciseId): void;
  setRange(range: number): void;
  setLoad(load: number): void;
};

export type SceneStore = StoreApi<SceneStoreState>;

export function createSceneStore(): SceneStore {
  const update = (
    state: SceneStoreState,
    change: (current: ExerciseParams) => ExerciseParams,
  ): Partial<SceneStoreState> => (state.exercise ? { exercise: change(state.exercise) } : {});
  return createStore<SceneStoreState>()((set) => ({
    exercise: null,
    start: (params) => set({ exercise: params }),
    selectExercise: (exercise) => set({ exercise: defaultExerciseParams(exercise) }),
    setRange: (range) =>
      set((state) =>
        update(state, (current) => ({
          ...current,
          range: exerciseRange(current.exercise, range),
        })),
      ),
    setLoad: (load) =>
      set((state) =>
        update(state, (current) => ({ ...current, load: exerciseLoad(current.exercise, load) })),
      ),
  }));
}

export const SceneStoreContext = createContext<SceneStore | null>(null);

export function useSceneStore<T>(selector: (state: SceneStoreState) => T): T {
  const store = useContext(SceneStoreContext);
  if (!store) {
    throw new Error("SceneStoreContext missing");
  }
  return useStore(store, selector);
}
