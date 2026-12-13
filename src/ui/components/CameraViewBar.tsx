import { useTranslation } from "react-i18next";
import { CAMERA_VIEW_IDS, type CameraViewId } from "../../constants/cameraViews";

type CameraViewBarProps = {
  active: CameraViewId;
  onSelect(view: CameraViewId): void;
};

export function CameraViewBar({ active, onSelect }: CameraViewBarProps) {
  const { t } = useTranslation();
  return (
    <fieldset className="camera-views">
      <legend className="camera-views__legend">{t("views.label")}</legend>
      {CAMERA_VIEW_IDS.map((view) => (
        <button
          key={view}
          type="button"
          className="camera-views__button"
          aria-pressed={view === active}
          data-view-button={view}
          onClick={() => onSelect(view)}
        >
          {t(`views.names.${view}`)}
        </button>
      ))}
    </fieldset>
  );
}
