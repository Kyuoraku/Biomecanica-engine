import { useTranslation } from "react-i18next";
import { EXERCISES, RANGE_STEP, RANGE_UNIT_SIZE } from "../../constants/exercises";
import { LOAD_RANGE, LOAD_STEP } from "../../constants/load";
import { isLoaded } from "../../exercise/exerciseParams";
import { activeLanguage } from "../../i18n/createTranslator";
import { formatNumber } from "../../i18n/formatNumber";
import { useSceneStore } from "../state/sceneStore";
import { ExerciseSelect } from "./ExerciseSelect";
import { ParameterSlider } from "./ParameterSlider";

const WHOLE_NUMBER_DIGITS = 0;

export function ExercisePanel() {
  const { t, i18n } = useTranslation();
  const params = useSceneStore((state) => state.exercise);
  const selectExercise = useSceneStore((state) => state.selectExercise);
  const setRange = useSceneStore((state) => state.setRange);
  const setLoad = useSceneStore((state) => state.setLoad);
  if (!params) {
    return null;
  }
  const { range } = EXERCISES[params.exercise];
  const rangeSize = RANGE_UNIT_SIZE[range.unit];
  const percentSize = RANGE_UNIT_SIZE.percent;
  const format = (value: number) => formatNumber(value, activeLanguage(i18n), WHOLE_NUMBER_DIGITS);
  return (
    <section className="exercise-panel" aria-label={t("exercises.panel")}>
      <ExerciseSelect value={params.exercise} onSelect={selectExercise} />
      <ParameterSlider
        name="range"
        label={t(`exercises.range.${range.parameter}`)}
        valueText={t(`units.${range.unit}`, { value: format(params.range / rangeSize) })}
        value={Math.round(params.range / rangeSize)}
        min={Math.round(range.limits.min / rangeSize)}
        max={Math.round(range.limits.max / rangeSize)}
        step={Math.round(RANGE_STEP[range.unit] / rangeSize)}
        onChange={(value) => setRange(value * rangeSize)}
      />
      {isLoaded(params.exercise) && (
        <ParameterSlider
          name="load"
          label={t("exercises.load")}
          valueText={t("units.percent", { value: format(params.load / percentSize) })}
          value={Math.round(params.load / percentSize)}
          min={Math.round(LOAD_RANGE.min / percentSize)}
          max={Math.round(LOAD_RANGE.max / percentSize)}
          step={Math.round(LOAD_STEP / percentSize)}
          onChange={(value) => setLoad(value * percentSize)}
        />
      )}
    </section>
  );
}
