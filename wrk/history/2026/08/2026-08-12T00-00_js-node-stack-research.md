# JS/Node Stack Research

## 2026-08-12: Multi-platform JS options and character-chat community sentiment

Nate raised the question of whether this project should be based on
Node/JS rather than Dart, on the theory that people in this space
(character.ai, janitor.ai, and similar AI companion/roleplay chat
products) prefer JS. Researched via web search to check the assumption
and survey multi-platform options.

### Strongest signal: SillyTavern

SillyTavern is the de-facto standard frontend for AI
companion/roleplay chat among power users -- 23k+ GitHub stars, 300+
contributors, connects to Character.AI-style and janitor.ai-style
backends plus every major LLM API. Stack: Node.js/Express backend,
React frontend. This is the closest direct comp to what this project
is aiming at, and it is already all-JS -- a stronger data point than
any abstract framework comparison.

### Multi-platform-without-multiple-codebases options (2026 state)

- **Web-first + wrappers** (leaning direction): core app as a
  React/Next.js web app, then thin native wrappers:
  - **Capacitor**: wraps a web codebase for iOS/Android/PWA. Mature,
    Ionic-backed, built exactly for "web devs want native app store
    presence."
  - **Tauri 2.x**: wraps a web codebase for desktop (now also
    iOS/Android). Apps run roughly 96% smaller than Electron, ~30-40MB
    idle RAM vs Electron's 100MB+. GitHub activity growing ~55% YoY
    while Electron has plateaued. Tradeoff: Rust glue code, though the
    JS/web layer itself stays untouched.
  - **Electron**: still the choice for pixel-perfect Chromium
    consistency, but heavier -- probably not the right fit for a
    mostly-text chat app.
- **React Native/Expo**: strongest option if native mobile feel
  matters more than desktop. Real edge for LLM integration -- JS SDKs
  for OpenAI/Anthropic/etc. work natively, LangChain.js works
  directly, no FFI bridging required (unlike Flutter/Dart calling into
  native ML libs).

Practical combo considered: one React codebase, Capacitor for mobile,
Tauri for desktop, deployed as a PWA for web -- three-ish platforms
from one UI layer, thin native shells only where needed.

### What janitor.ai/character.ai-adjacent users actually complain about

Complaints skew toward product issues, not framework choice -- useful
signal for where to actually invest effort:

- Mobile experience is a known pain point: janitor.ai's app is
  reported as "not optimized for phones" and "clunky." This is
  exactly the gap a well-done Capacitor/RN wrapper would close.
- Context/memory limits and response quality dropping over long
  conversations -- a backend/model problem, not a framework one.
- Users actively prefer platforms that let them bring their own API
  key/model. Janitor.ai's rise over Character.AI is explicitly
  attributed to this: Character.AI is a closed engine, janitor.ai lets
  you connect external models.
- Community sentiment is genuinely split: creative/engaging roleplay
  praised, but filtering, response consistency, and server reliability
  are recurring gripes.

### Outcome

Nate's JS assumption holds up given the SillyTavern precedent. Follow-up
(copying Bakelorium's `scripts/tasks/*` and `scripts/makefiles/*`
structure into this project as a starting point) was requested and then
called off in the same conversation -- Nate wants to look at SillyTavern
first before deciding on project structure.
