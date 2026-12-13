# Guild workspace refinement

Scope: current production d94c50e, task board and Agent page only. No database/auth/API changes; no invented task listings.
Source rules reviewed as text (not installed/executed):
- https://github.com/Leonxlnx/taste-skill/blob/952435f63ace/skills/taste-skill/SKILL.md — plain product copy, one design system, real product UI.
- https://github.com/anthropics/skills/blob/c82f95bc9d46/skills/frontend-design/SKILL.md — intentional subject-specific visual identity and type hierarchy.
- https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/a1f412b42178/.claude/skills/ui-ux-pro-max/SKILL.md — contrast, 44px touch targets, keyboard focus, responsive layout.
- https://github.com/vercel-labs/agent-skills/blob/18e8440f8e9e/skills/web-design-guidelines/SKILL.md — interface review; visual and functional QA separate from code checks.
Decision: dark green as existing Agent page; compact navigation and task search rather than marketing hero, no fake stats or images. Agent setup is a structured three-step guide. Explicit public search failures rather than false empty result. No claim of Muse OAuth verification.
