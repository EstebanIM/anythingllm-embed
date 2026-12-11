import useGetScriptAttributes from "@/hooks/useScriptAttributes";
import useSessionId from "@/hooks/useSessionId";
import useOpenChat from "@/hooks/useOpen";
import Head from "@/components/Head";
import OpenButton from "@/components/OpenButton";
import ChatWindow from "./components/ChatWindow";
import { useEffect, useRef, useState } from "react";

// Same length as the open/close keyframes in Head.jsx.
const CHAT_ANIMATION_MS = 240;
import { I18nextProvider } from "react-i18next";
import { LucideProvider } from "lucide-react";
import i18next from "@/i18n";

export default function App() {
  const { isChatOpen, toggleOpenChat } = useOpenChat();
  const embedSettings = useGetScriptAttributes();
  const sessionId = useSessionId();

  // Closing plays the opening animation in reverse, then hides the window.
  // A timer (not animationend) ends it, so a background tab still closes.
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef(null);
  const closeChat = () => {
    if (closing) return;
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) return toggleOpenChat(false);
    setClosing(true);
    closeTimer.current = setTimeout(() => {
      setClosing(false);
      toggleOpenChat(false);
    }, CHAT_ANIMATION_MS);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (embedSettings.openOnLoad === "on") {
      toggleOpenChat(true);
    }
  }, [embedSettings.loaded]);

  if (!embedSettings.loaded) return null;

  const positionClasses = {
    "bottom-left": "allm-bottom-0 allm-left-0 allm-ml-4",
    "bottom-right": "allm-bottom-0 allm-right-0 allm-mr-4",
    "top-left": "allm-top-0 allm-left-0 allm-ml-4 allm-mt-4",
    "top-right": "allm-top-0 allm-right-0 allm-mr-4 allm-mt-4",
  };

  const position = embedSettings.position || "bottom-right";
  const windowWidth = embedSettings.windowWidth ?? "400px";
  const windowHeight = embedSettings.windowHeight ?? "700px";

  return (
    <I18nextProvider i18n={i18next}>
      {/* Lucide at the Portal GC stroke (1.5) for every icon in the widget. */}
      <LucideProvider strokeWidth={1.5}>
        <Head />
        <div
          id="anything-llm-embed-chat-container"
          className={`allm-fixed allm-inset-0 allm-z-50 allm-pointer-events-none ${isChatOpen ? "allm-block" : "allm-hidden"}`}
        >
          {/* The full-screen layer only positions the window: clicks pass
              through it so the host page stays usable with the chat open. */}
          <div
            style={{
              // Never larger than the screen minus 16px margins, so the
              // header and the field are not cut off on phones. On a fixed
              // element % is the viewport, and unlike 100vw it excludes a
              // desktop scrollbar.
              maxWidth: `min(${windowWidth}, calc(100% - 32px))`,
              maxHeight: `min(${windowHeight}, calc(100% - 32px))`,
              height: "100%",
              // The open animation grows from the launcher's corner.
              transformOrigin: position.replace("-", " "),
            }}
            className={`allm-pointer-events-auto allm-h-full allm-w-full allm-bg-white allm-fixed allm-bottom-0 allm-right-0 allm-mb-4 allm-md:mr-4 allm-rounded-2xl allm-overflow-hidden allm-border allm-border-solid allm-border-[#E3E5E8] allm-shadow-[0_8px_24px_rgba(8,36,63,0.12)] allm-flex allm-flex-col ${positionClasses[position]} ${closing ? "allm-chat-exit" : isChatOpen ? "allm-chat-enter" : ""}`}
            id="anything-llm-chat"
          >
            {isChatOpen && (
              <ChatWindow
                closeChat={closeChat}
                settings={embedSettings}
                sessionId={sessionId}
              />
            )}
          </div>
        </div>
        {!isChatOpen && (
          <div
            id="anything-llm-embed-chat-button-container"
            className={`allm-fixed allm-bottom-0 ${positionClasses[position]} allm-mb-4 allm-z-50`}
          >
            <OpenButton
              settings={embedSettings}
              isOpen={isChatOpen}
              toggleOpen={() => toggleOpenChat(true)}
            />
          </div>
        )}
      </LucideProvider>
    </I18nextProvider>
  );
}
