# Retro Rockets design guidelines

## Agreed direction (24 December 2026)
- Preserve the retro vector aesthetic, simple landing page and autoplay looping demonstrations.
- Retain the three large flight control buttons at the bottom of the screen. Do not require tapping, swiping or dragging near the rocket.
- Prioritise thumb reach, mobile ergonomics, clear information hierarchy and touch feedback.
- Simplify mission setup; emphasise critical flight instruments.
- Provide clear crash reasons and actionable improvement advice, with instant retry using the same mission settings.
- Improve contrast and use warning symbols alongside colour.
- Keep online leaderboard integration separate from interface redesign.

## Shared design references
Use these for discussion and inspiration, not as mandatory rules. Original individual URLs/articles have not been recovered.

- Mobile Free To Play; UX Planet; Game Developer
- Game Accessibility Guidelines
- Game UI Database; Interface In Game; OpenGame
- Mobbin; Dribbble; Behance; UI Peeps; Toptal
- Laws of UX; Player Research; Celia Hodent; Games User Research
- GDC Vault; Game Maker's Toolkit

## Redesign prototype
Previous chat reported a redesigned private preview at https://retro-rockets-alpha-fr.early-wood-3287.chatgpt.site with revised briefings, setup, flight and results screens, illuminated instructional demos, alignment warnings, contextual retry and career checkpoints. Preview contents and source export are not independently verified. Alpha0.1 remains the approved repository baseline.

## Proposed review checklist
Test on Android and desktop: control reach, readable instruments, warnings, retry, career progression, accessibility and existing gameplay. Preserve approved release files; obtain user approval before promoting a new release.

## 25 December 2026 — requested changes
- Landing demos autoplay and loop continuously; remove progress line and pause demo button. Consider reduced-motion preferences separately.
- Leaderboard: career top 10 first, then mission top 10 for Tower, Drone Ship, Moon, Mars, Station and Asteroid. Offer playable ghosts of ranked runs. See LEADERBOARD_PLAN.md.
