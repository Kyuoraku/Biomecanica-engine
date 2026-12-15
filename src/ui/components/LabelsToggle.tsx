import { useTranslation } from "react-i18next";

type LabelsToggleProps = {
  shown: boolean;
  onToggle(): void;
};

export function LabelsToggle({ shown, onToggle }: LabelsToggleProps) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      className="camera-views__button scene__labels-toggle"
      aria-pressed={shown}
      onClick={onToggle}
    >
      {t("labelsToggle")}
    </button>
  );
}
