import { defineMessages } from "../../../message";

export const messages = defineMessages("status.host", {
  "status.host.registered": "Registered this Friday for WebRTC access.",
  "status.host.keyRotated": "Server key changed. Paired devices stay paired.",
  "status.host.identityUpdated": "Server identity updated.",
  "status.host.starting": "Starting the WebRTC host…",
  "status.host.ready": "This Friday is ready for WebRTC connections.",
  "status.host.signalLost": "Other devices cannot reach this Friday now. It connects again.",
  "status.host.stopping": "Making this Friday private…",
  "status.host.private": "This Friday is private.",
  "status.host.removed": "This Friday was removed from your account. Publish it again to share it.",
});
