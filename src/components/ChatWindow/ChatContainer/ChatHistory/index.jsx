import HistoricalMessage from "./HistoricalMessage";
import PromptReply from "./PromptReply";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, LoaderCircle } from "lucide-react";
import { embedderSettings } from "@/main";
import debounce from "lodash.debounce";
import { useTranslation } from "react-i18next";
import { SEND_TEXT_EVENT } from "..";
import { firstName, pickGreeting } from "@/utils/greeting";

export default function ChatHistory({ settings = {}, history = [] }) {
  const { t } = useTranslation();
  const replyRef = useRef(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const chatHistoryRef = useRef(null);
  // Picked once per open, so the question does not change while reading.
  const [question] = useState(() =>
    pickGreeting({
      named: t("chat.greeting-questions", { returnObjects: true }),
      anonymous: t("chat.greeting-questions-anonymous", {
        returnObjects: true,
      }),
      name: firstName(settings?.userName),
    })
  );

  // The first time the conversation is shown it jumps to the latest message
  // before paint, so reopening the chat does not scroll through the whole
  // history while the window animates in. Later messages scroll smoothly.
  const shownOnce = useRef(false);
  useLayoutEffect(() => {
    if (shownOnce.current || history.length === 0) return;
    shownOnce.current = true;
    scrollToBottom("auto");
  }, [history]);
  useEffect(() => {
    if (shownOnce.current) scrollToBottom();
  }, [history]);

  const handleScroll = () => {
    if (!chatHistoryRef.current) return;
    const diff =
      chatHistoryRef.current.scrollHeight -
      chatHistoryRef.current.scrollTop -
      chatHistoryRef.current.clientHeight;
    // Fuzzy margin for what qualifies as "bottom". Stronger than straight comparison since that may change over time.
    const isBottom = diff <= 40;
    setIsAtBottom(isBottom);
  };

  const debouncedScroll = debounce(handleScroll, 100);
  useEffect(() => {
    function watchScrollEvent() {
      if (!chatHistoryRef.current) return null;
      const chatHistoryElement = chatHistoryRef.current;
      if (!chatHistoryElement) return null;
      chatHistoryElement.addEventListener("scroll", debouncedScroll);
    }
    watchScrollEvent();
  }, []);

  const scrollToBottom = (behavior = "smooth") => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTo({
        top: chatHistoryRef.current.scrollHeight,
        behavior,
      });
    }
  };

  if (history.length === 0) {
    return (
      <div className="allm-h-full allm-overflow-y-auto allm-px-2 allm-py-4 allm-flex allm-flex-col allm-justify-start allm-no-scroll">
        <div className="allm-flex allm-h-full allm-flex-col allm-items-center allm-justify-center">
          {settings?.greeting ? (
            <p className="allm-m-0 allm-px-4 allm-text-balance allm-text-[#5F6368] allm-text-sm allm-leading-5 allm-font-[family-name:inherit] allm-py-4 allm-text-center">
              {/* A host greeting wins. Its line breaks are kept, so the host
                  decides where each line ends. Each line is its own block
                  because Chrome skips text-wrap: balance on a block with
                  forced line breaks. */}
              {settings.greeting.split("\n").map((line, i) => (
                <span key={i} className="allm-block">
                  {line}
                </span>
              ))}
            </p>
          ) : (
            <div className="allm-px-6 allm-py-4 allm-text-center allm-font-[family-name:inherit]">
              {/* The question speaks to the reader, as a heading in the
                  header's navy; below it (Portal grey, 6:1 on white) a
                  reminder that answers must be checked with an expert. */}
              <p className="allm-m-0 allm-text-balance allm-text-[#1B2A41] allm-text-xl allm-leading-7 allm-font-medium">
                {question}
              </p>
              <p className="allm-m-0 allm-mt-2 allm-text-balance allm-text-[#5F6368] allm-text-xs allm-leading-4">
                {t("chat.greeting-disclaimer")}
              </p>
            </div>
          )}
          <SuggestedMessages settings={settings} />
        </div>
      </div>
    );
  }

  return (
    <div
      className="allm-h-full allm-overflow-y-auto allm-px-2 allm-pt-4 allm-pb-8 allm-flex allm-flex-col allm-justify-start allm-no-scroll"
      id="chat-history"
      ref={chatHistoryRef}
    >
      <div className="allm-flex allm-flex-col allm-gap-y-4">
        {history.map((props, index) => {
          const isLastMessage = index === history.length - 1;
          const isLastBotReply =
            index === history.length - 1 && props.role === "assistant";

          if (isLastBotReply && props.animate) {
            return (
              <PromptReply
                key={props.uuid}
                ref={isLastMessage ? replyRef : null}
                uuid={props.uuid}
                reply={props.content}
                pending={props.pending}
                sources={props.sources}
                error={props.error}
                closed={props.closed}
              />
            );
          }

          return (
            <HistoricalMessage
              key={index}
              ref={isLastMessage ? replyRef : null}
              message={props.content}
              sentAt={props.sentAt || Date.now() / 1000}
              role={props.role}
              sources={props.sources}
              chatId={props.chatId}
              feedbackScore={props.feedbackScore}
              error={props.error}
              errorMsg={props.errorMsg}
            />
          );
        })}
      </div>
      {!isAtBottom && (
        <div className="allm-fixed allm-bottom-[10rem] allm-right-[50px] allm-z-50 allm-cursor-pointer allm-animate-pulse">
          <div className="allm-flex allm-flex-col allm-items-center">
            <div className="allm-rounded-full allm-border allm-border-white/10 allm-bg-black/20 hover:allm-bg-black/50 allm-w-8 allm-h-8 allm-flex allm-items-center allm-justify-center">
              <ArrowDown
                className="allm-text-white/50 allm-w-4 allm-h-4"
                onClick={() => scrollToBottom()}
                id="scroll-to-bottom-button"
                aria-label="Scroll to bottom"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ChatHistoryLoading() {
  return (
    <div className="allm-h-full allm-w-full allm-relative">
      <div className="allm-h-full allm-max-h-[82vh] allm-pb-[100px] allm-pt-[5px] allm-bg-gray-100 allm-rounded-lg allm-px-2 allm-h-full allm-mt-2 allm-gap-y-2 allm-overflow-y-scroll allm-flex allm-flex-col allm-justify-start allm-no-scroll">
        <div className="allm-flex allm-h-full allm-flex-col allm-items-center allm-justify-center">
          <LoaderCircle
            size={14}
            className="allm-text-slate-400 allm-animate-spin"
          />
        </div>
      </div>
    </div>
  );
}

function SuggestedMessages({ settings }) {
  if (!settings?.defaultMessages?.length) return null;

  return (
    <div className="allm-flex allm-flex-col allm-gap-y-2 allm-w-[75%]">
      {settings.defaultMessages.map((content, i) => (
        <button
          key={i}
          style={{
            opacity: 0,
            wordBreak: "break-word",
            backgroundColor: embedderSettings.USER_STYLES.msgBg,
            fontSize: settings.textSize,
          }}
          type="button"
          onClick={() => {
            window.dispatchEvent(
              new CustomEvent(SEND_TEXT_EVENT, { detail: { command: content } })
            );
          }}
          className={`msg-suggestion allm-border-none hover:allm-shadow-[0_4px_14px_rgba(0,0,0,0.5)] allm-cursor-pointer allm-px-2 allm-py-2 allm-rounded-lg allm-text-white allm-w-full allm-shadow-[0_4px_14px_rgba(0,0,0,0.25)]`}
        >
          {content}
        </button>
      ))}
    </div>
  );
}
