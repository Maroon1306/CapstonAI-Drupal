import { useTranslation } from "react-i18next";

interface BoostMessageProps {
  score: number;
}

function getMessageKey(score: number): string {
  if (score < 25) return "boost.msgLow";
  if (score < 50) return "boost.msgMedLow";
  if (score < 75) return "boost.msgMedHigh";
  return "boost.msgHigh";
}

export function BoostMessage({ score }: BoostMessageProps) {
  const { t } = useTranslation();

  return (
    <p className="text-sm text-gray-500">{t(getMessageKey(score))}</p>
  );
}
