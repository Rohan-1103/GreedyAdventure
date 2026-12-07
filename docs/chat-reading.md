# Chat readability and response navigation

User messages are right-aligned charcoal bubbles labeled “You.” Assistant responses are left-aligned on white, labeled “Greedy Adventures.” Neutral brand tokens and keyboard focus styles are preserved.

Each new message is anchored once inside the conversation pane. Streaming growth, completion and card expansion do not automatically scroll to the bottom. A short latest response reserves enough space to place its beginning at the top. The overflow indicator measures actual message content, excluding that reserved blank space.

A small downward arrow appears only when content remains below the viewport. Clicking or keyboard-activating it advances roughly three quarters of a visible page. It disappears when the end is visible and does not appear for replies that fit. Readers can scroll manually without subsequent streaming chunks moving their position. Pane resizing and image/video loads refresh overflow detection.

Run `npm run verify:chat-reading` with the dev server running. It uses a local delayed SSE fixture at desktop/mobile widths to verify speaker distinction, response-start anchoring, no completion jump, manual-scroll preservation during streaming, keyboard paging, and short-response/end-of-content behavior. No live model call or customer write is made by this check. Screenshots are under `output/verification/chat-reading-*.png`.
