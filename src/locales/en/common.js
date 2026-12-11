const TRANSLATIONS = {
  chat: {
    "send-message": "Send a message",
    "reset-chat": "Reset Chat",
    "close-chat": "Close Chat",
    "message-copied": "Copied!",
    "session-id": "Session ID",
    "email-support": "Email Support",
    "error-title": "Could not respond to message.",
    "error-detail": "Server error",
    "open-chat": "Chat with the expert",
    "built-by": "Built by",
    // One is picked at random each time the chat opens. {{name}} is the
    // reader's first name (data-user-name); without it the anonymous list is used.
    "greeting-questions": [
      "What do you want to learn today, {{name}}?",
      "Where should we start today, {{name}}?",
      "What would you like to ask, {{name}}?",
      "What's on your mind, {{name}}?",
      "What brings you here today, {{name}}?",
    ],
    "greeting-questions-anonymous": [
      "What do you want to learn today?",
      "Where should we start today?",
      "What would you like to ask?",
      "What's on your mind?",
      "What brings you here today?",
    ],
    "greeting-disclaimer":
      "Remember, AI can make mistakes. Always check the information with an expert in the field.",
  },
};

export default TRANSLATIONS;
