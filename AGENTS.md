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