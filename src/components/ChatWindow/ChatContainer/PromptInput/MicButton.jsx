import { Mic } from "lucide-react";
import { useTranslation } from "react-i18next";

/**
 * Round 32px button next to Send. While listening it turns red and a dot
 * pulses on the icon; pressing it again ends the dictation.
 */
export default function MicButton({ listening, disabled, onStart, onStop }) {
  const { t } = useTranslation();
  const label = listening
    ? t("chat.dictation-stop")
    : t("chat.dictation-start");

  return (
    <button
      type="button"
      onClick={listening ? onStop : onStart}
      disabled={disabled}
      aria-pressed={listening}
      aria-label={label}
      title={label}
      id="dictation-button"
      className={`allm-flex-none allm-w-8 allm-h-8 allm-p-0 allm-border-none allm-rounded-full allm-flex allm-items-center allm-justify-center allm-transition-colors enabled:hover:allm-cursor-pointer disabled:allm-opacity-50 focus-visible:allm-outline focus-visible:allm-outline-2 focus-visible:allm-outline-offset-2 focus-visible:allm-outline-[#1A73E8] ${
        listening
          ? "allm-bg-[#FCE8E6] allm-text-[#C5221F]"
          : "allm-bg-transparent allm-text-[#5F6368] enabled:hover:allm-bg-[#F4F5F6] enabled:hover:allm-text-[#1B2A41]"
      }`}
    >
      <span className="allm-relative allm-flex">
        <Mic size={16} aria-hidden="true" />
        {listening && (
          <span
            aria-hidden="true"
            className="allm-absolute allm--top-[2px] allm--right-[3px] allm-w-[6px] allm-h-[6px] allm-rounded-full allm-bg-[#C5221F] allm-animate-pulse"
          />
        )}
      </span>
    </button>
  );
}
