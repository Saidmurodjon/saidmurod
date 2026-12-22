// Ichida maxfiylik sahifasiga havola bo'lgan jumla. So'z tartibi tillarda har
// xil, shuning uchun havola o'rni tarjimadagi {privacy} bilan belgilanadi.
import { Link } from "react-router-dom";
import { useLocale } from "../../i18n/LocaleContext";
import { inlineLink } from "./styles";

export function PrivacyText({ textKey }: { textKey: string }) {
  const { t, linkLocale } = useLocale();
  const [before, after] = t(textKey).split("{privacy}");
  return (
    <>
      {before}
      {/* Yangi oynada: to'ldirilgan forma yo'qolmasin. */}
      <Link to={`/${linkLocale}/privacy`} target="_blank" className={inlineLink}>
        {t("auth.privacyLink")}
      </Link>
      {after}
    </>
  );
}
