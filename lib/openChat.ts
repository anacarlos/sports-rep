// Lets any part of the site open the chat window, with a question already started.
export const OPEN_CHAT = "podium:open-chat";

export function openChat(draft = "") {
  window.dispatchEvent(new CustomEvent<string>(OPEN_CHAT, { detail: draft }));
}
