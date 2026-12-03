import { useTranslation } from "react-i18next";
import { PROTOTYPE_PATH } from "../../constants/routes";

export function PrototypeLink() {
  const { t } = useTranslation();
  return (
    <a className="prototype-link" href={PROTOTYPE_PATH}>
      {t("home.prototypeLink")}
    </a>
  );
}
