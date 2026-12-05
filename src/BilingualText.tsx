import { bilingualEntries, type BilingualText, type SupportLang } from './text.js';

export function SupportCopy({
  text,
  supportLang,
  className = '',
}: {
  text?: BilingualText;
  supportLang: SupportLang;
  className?: string;
}) {
  const entries = bilingualEntries(text, supportLang);
  if (!entries.length) return null;
  if (entries.length === 1) {
    return (
      <span className={className} lang={entries[0].lang}>
        {entries[0].value}
      </span>
    );
  }
  return (
    <span className={`bilingual-stack ${className}`}>
      {entries.map((entry) => (
        <span key={entry.lang} className="bilingual-row" lang={entry.lang}>
          <span className="support-tag">{entry.label}</span>
          {entry.value}
        </span>
      ))}
    </span>
  );
}

export function ReadingAids({
  latinApprox,
  cyrillicApprox,
  showLatin,
  showCyrillic,
}: {
  latinApprox?: string;
  cyrillicApprox?: string;
  showLatin: boolean;
  showCyrillic: boolean;
}) {
  if ((!showLatin || !latinApprox) && (!showCyrillic || !cyrillicApprox)) return null;
  return (
    <>
      {showLatin && latinApprox && (
        <span className="aid-line">Latin (approx.): {latinApprox}</span>
      )}
      {showCyrillic && cyrillicApprox && (
        <span className="aid-line" lang="ru">
          Cyrillic (approx.): {cyrillicApprox}
        </span>
      )}
    </>
  );
}
