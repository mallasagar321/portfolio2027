import { useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import { usePwa } from "../pwa/usePwa";
import Icon from "./Icon";

// Bottom-left notices: install button (where the browser supports it), offline notice, update notice.
export default function PwaStatus() {
  const { t } = useI18n();
  const { canInstall, install, offline, updateReady, applyUpdate } = usePwa();
  const [installHidden, setInstallHidden] = useState(false);
  const [offlineHidden, setOfflineHidden] = useState(false);

  const showInstall = canInstall && !installHidden;
  const showOffline = offline && !offlineHidden;
  if (!showInstall && !showOffline && !updateReady) return null;

  return (
    <div className="pwa-status">
      {updateReady && (
        <div className="pwa-note" role="status">
          <span>{t("pwa.update")}</span>
          <button type="button" className="button button-small" onClick={applyUpdate}>
            {t("pwa.reload")}
          </button>
        </div>
      )}
      {showOffline && (
        <div className="pwa-note" role="status">
          <span>{t("pwa.offline")}</span>
          <button type="button" className="button button-small" onClick={() => setOfflineHidden(true)}>
            {t("pwa.dismiss")}
          </button>
        </div>
      )}
      {showInstall && (
        <div className="pwa-note">
          <button type="button" className="button button-small button-primary" onClick={install}>
            <Icon name="download" size={15} /> {t("pwa.install")}
          </button>
          <button type="button" className="button button-small" onClick={() => setInstallHidden(true)}>
            {t("pwa.dismiss")}
          </button>
        </div>
      )}
    </div>
  );
}
