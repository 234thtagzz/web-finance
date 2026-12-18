# PROJECT AI AGENT RULES

You are working on Personal Finance Management, a full-stack monorepo project.

## 1. Mandatory Skill Usage

Before implementing, modifying, reviewing, or debugging code:

1. Inspect available Agent Skills.
2. Read and apply all relevant SKILL.md instructions.
3. Use multiple skills when a task spans multiple engineering disciplines.
4. Do not ignore an applicable skill simply because it is not explicitly mentioned by the user.
5. Never claim to have used a skill that was not actually loaded.

## 2. Skill Selection Rules

### Frontend Development
Use:
- frontend-design
- modern-web-guidance
- clean-code

### Backend Development
Use:
- rest-api-best-practices
- ddd-best-practices
- clean-code
- tdd-best-practices

### Database Development
Use:
- database-architecture
- ddd-best-practices
- clean-code
- tdd-best-practices

### API Integration
Use:
- rest-api-best-practices
- clean-code
- tdd-best-practices

### UI/UX Development
Use:
- frontend-design
- modern-web-guidance

### Debugging and Refactoring
Use:
- refactoring-best-practices
- clean-code
- tdd-best-practices

## 3. Engineering Standards

- Follow existing project architecture.
- Avoid unnecessary dependencies.
- Write modular, maintainable code.
- Apply separation of concerns.
- Validate all user inputs.
- Follow security best practices.
- Protect user-specific financial data.
- Maintain consistent API response structures.
- Write tests for critical functionality.
- Verify changes before reporting completion.

## 4. Monorepo Awareness

Project structure:

- finance-frontend: Next.js, TypeScript, Tailwind CSS.
- finance-backend: Laravel REST API, PHP 8.3.
- MySQL: finance_db.

Always identify which application layer is affected before modifying files.

Maintain compatibility between frontend API services, Laravel endpoints, and database schemas.

Never modify unrelated project files.

## 5. Execution Workflow

For substantial development tasks:

1. Analyze the requirements.
2. Load relevant Agent Skills.
3. Inspect existing implementation.
4. Prepare an implementation plan.
5. Implement incrementally.
6. Run relevant tests.
7. Review code quality and security.
8. Report completed work and remaining issues.

Do not skip verification.

## 6. Documentation

Keep project documentation synchronized with actual implementation.

Update relevant documentation whenever architecture, database schema, API contracts, or major features change.

## Documentation Maintenance Policy

Documentation is an integral part of the software development lifecycle.

Whenever a task changes application behavior, architecture, database schema, API contracts, authentication, security, or development workflows:

1. Identify all affected documentation.
2. Update relevant documentation in the same task.
3. Keep OpenAPI specifications synchronized with actual API implementations.
4. Keep database diagrams synchronized with migrations.
5. Update ADRs when significant architectural decisions are introduced.
6. Update CHANGELOG.md when changes are ready to be recorded.
7. Verify internal links and technical examples.

Never leave documentation describing outdated application behavior.

The source code is the primary source of truth for implementation details. Explicit project requirements are the source of truth for intended but not yet implemented behavior.

Clearly distinguish implemented, planned, and proposed functionality.

# UI/UX DESIGN POLICY — MANDATORY

## Primary Design Identity

The entire Personal Finance Management application MUST use Neo-Brutalism as its primary visual identity.

## Mandatory Agent Skills

Whenever developing, modifying, reviewing, or improving frontend interfaces:

1. Load and follow the `neobrutalism` skill.
2. Load and follow the `frontend-design` skill.
3. Apply `design-taste-frontend` for visual quality and design judgment.

The neobrutalism skill has the highest priority for visual styling.

Other skills must complement the Neo-Brutalism identity, not replace it.

## Design Principles

- Bold visual hierarchy.
- Thick black borders.
- Hard offset shadows.
- High-contrast color palette.
- Expressive typography.
- Intentional asymmetric compositions.
- Strong spacing and alignment.
- Distinctive interactive components.
- Responsive layouts.
- Accessible color contrast and keyboard navigation.

## Anti-Generic UI Rules

DO NOT:
- Generate generic SaaS dashboard layouts.
- Use excessive rounded cards.
- Use glassmorphism as the primary visual style.
- Use random gradients.
- Use inconsistent spacing.
- Create repetitive card-based layouts without purpose.
- Use generic AI-generated visual patterns.
- Change the established design identity between pages.

## Design System Consistency

Create and maintain centralized:

- Color tokens.
- Typography tokens.
- Spacing scale.
- Border styles.
- Shadow styles.
- Button variants.
- Input variants.
- Card variants.
- Navigation components.
- Responsive breakpoints.

All frontend pages must reuse the same design system.

## Visual Quality Gate

Before considering a frontend task complete:

1. Review the visual hierarchy.
2. Check typography consistency.
3. Check spacing and alignment.
4. Verify Neo-Brutalism characteristics.
5. Verify responsive behavior.
6. Verify interactive states.
7. Verify accessibility.
8. Remove generic or unnecessary UI elements.

Do not claim visual verification unless the actual interface has been inspected.