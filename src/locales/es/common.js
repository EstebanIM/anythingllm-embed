// Anything with "null" requires a translation. Contribute to translation via a PR!
const TRANSLATIONS = {
  chat: {
    "send-message": "Enviar un mensaje",
    "reset-chat": "Restablecer chat",
    "close-chat": "Cerrar chat",
    "message-copied": "¡Copiado!",
    "session-id": "ID de sesión",
    "email-support": "Soporte por correo",
    "error-title": "No se pudo responder al mensaje.",
    "error-detail": "Error del servidor",
    "open-chat": "Chatea con el experto",
    "built-by": "Desarrollado por",
    // One is picked at random each time the chat opens. {{name}} is the
    // reader's first name (data-user-name); without it the anonymous list is used.
    "greeting-questions": [
      "¿Qué quieres aprender hoy, {{name}}?",
      "¿Por dónde comenzamos hoy, {{name}}?",
      "¿Qué te gustaría preguntar, {{name}}?",
      "¿Qué tienes en mente, {{name}}?",
      "¿Qué te trae por aquí hoy, {{name}}?",
    ],
    "greeting-questions-anonymous": [
      "¿Qué quieres aprender hoy?",
      "¿Por dónde comenzamos hoy?",
      "¿Qué te gustaría preguntar?",
      "¿Qué tienes en mente?",
      "¿Qué te trae por aquí hoy?",
    ],
    "greeting-disclaimer":
      "Recuerda, la IA puede cometer errores. Verifica siempre la información con un experto del área.",
  },
};

export default TRANSLATIONS;
