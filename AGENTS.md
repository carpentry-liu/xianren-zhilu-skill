# Repository guidance

This repository contains the `$xianren-zhilu` Agent Skill and its local-first pose-routing web tool.

- Keep `SKILL.md` concise; route production detail and identity boundaries to `references/`.
- Describe public figures through scene language, pose, framing, styling categories, and delivery rhythm. Do not add face-swap or voice-cloning behavior.
- Preserve the uploaded person's identity in edit prompts and clearly label homage/parody outputs.
- Do not add celebrity photos, voice samples, brand assets, private images, or copied catchphrase collections.
- The static site must not upload images, use analytics, or make runtime network requests.
- Render user text with DOM text APIs. Maintain keyboard access, visible focus, mobile layouts, and reduced-motion behavior.
- Keep production dependencies at zero. New `core.js` behavior requires observable tests.

