import type { ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import { EXERCISE_IDS, type ExerciseId } from "../../constants/exercises";

type ExerciseSelectProps = {
  value: ExerciseId;
  onSelect(exercise: ExerciseId): void;
};

function isExerciseId(value: string): value is ExerciseId {
  return (EXERCISE_IDS as string[]).includes(value);
}

export function ExerciseSelect({ value, onSelect }: ExerciseSelectProps) {
  const { t } = useTranslation();
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    if (isExerciseId(event.target.value)) {
      onSelect(event.target.value);
    }
  };
  return (
    <label className="exercise-select">
      <span className="exercise-select__label">{t("exercises.label")}</span>
      <select className="exercise-select__select" value={value} onChange={handleChange}>
        {EXERCISE_IDS.map((exercise) => (
          <option key={exercise} value={exercise}>
            {t(`exercises.names.${exercise}`)}
          </option>
        ))}
      </select>
    </label>
  );
}
