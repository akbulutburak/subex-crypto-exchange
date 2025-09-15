# Contributing to SubEx Crypto Exchange

Thank you for your interest in contributing to SubEx! This document provides guidelines and information for contributors.

## 📋 Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Code Standards](#code-standards)
- [Testing Requirements](#testing-requirements)
- [Pull Request Process](#pull-request-process)
- [Issue Guidelines](#issue-guidelines)

## Code of Conduct

This project adheres to a [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started

### Prerequisites
- Node.js 18.17.0 or higher
- npm or yarn
- Git

### Fork and Clone
1. Fork the repository on GitHub
2. Clone your fork locally:
```bash
git clone https://github.com/YOUR_USERNAME/subex-crypto-exchange.git
cd subex-crypto-exchange
```

3. Add the original repository as upstream:
```bash
git remote add upstream https://github.com/ORIGINAL_OWNER/subex-crypto-exchange.git
```

### Local Development Setup
1. Install dependencies:
```bash
npm install
```

2. Copy environment variables:
```bash
cp .env.example .env.local
```

3. Start the development servers:
```bash
# Terminal 1: API Server
npm run json-server

# Terminal 2: Next.js App
npm run dev
```

## Development Workflow

### Branch Naming
Use descriptive branch names with prefixes:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test improvements

Examples:
```bash
feature/trading-dashboard
fix/order-form-validation
docs/api-documentation
refactor/hooks-optimization
```

### Commit Messages
We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Test additions or modifications
- `chore`: Maintenance tasks

Examples:
```bash
feat(trading): add stop-loss order functionality
fix(auth): resolve session persistence issue
docs(api): update endpoint documentation
refactor(hooks): optimize useMarketData performance
```

## Code Standards

### TypeScript
- Use strict TypeScript configuration
- Define proper interfaces and types
- Avoid `any` type usage
- Use meaningful variable and function names

### React Components
- Use functional components with hooks
- Implement proper prop types
- Follow single responsibility principle
- Use meaningful component names

### Custom Hooks
- Prefix with `use`
- Return objects with meaningful property names
- Implement proper cleanup
- Include proper TypeScript types

### Styling
- Use Tailwind CSS classes
- Follow mobile-first responsive design
- Maintain consistent spacing and typography
- Use CSS variables for theme values

### Performance
- Implement proper memoization (useMemo, useCallback)
- Optimize React Query configurations
- Avoid unnecessary re-renders
- Use code splitting where appropriate

## Testing Requirements

### Unit Tests
- Write tests for all custom hooks
- Test component rendering and interactions
- Achieve minimum 80% code coverage
- Use descriptive test names

```bash
# Run unit tests
npm test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### End-to-End Tests
- Test critical user flows
- Cover authentication scenarios
- Test trading functionality
- Verify responsive design

```bash
# Run e2e tests
npm run test:e2e

# Run with UI
npm run test:e2e:ui
```

### Testing Guidelines
- Test behavior, not implementation
- Use meaningful test descriptions
- Mock external dependencies
- Test error scenarios

## Pull Request Process

### Before Submitting
1. **Sync with upstream**:
```bash
git fetch upstream
git checkout main
git merge upstream/main
```

2. **Run all tests**:
```bash
npm run test:all
```

3. **Check code quality**:
```bash
npm run lint
npm run build
```

### Pull Request Requirements
- Descriptive title and description
- Reference related issues
- Include screenshots for UI changes
- Update documentation if needed
- Pass all CI checks

### PR Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] E2E tests pass
- [ ] Manual testing completed

## Screenshots (if applicable)
[Add screenshots here]

## Related Issues
Closes #123
```

### Review Process
1. Automated CI checks must pass
2. At least one code review approval
3. No merge conflicts
4. Documentation updated if needed

## Issue Guidelines

### Bug Reports
Include:
- Clear bug description
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details
- Screenshots if applicable

### Feature Requests
Include:
- Clear feature description
- Use case explanation
- Proposed implementation approach
- Alternative solutions considered

### Issue Labels
- `bug`: Something isn't working
- `enhancement`: New feature request
- `documentation`: Documentation improvements
- `good first issue`: Good for newcomers
- `help wanted`: Extra attention needed
- `priority: high`: High priority issues

## Development Environment

### Recommended VS Code Extensions
- TypeScript and JavaScript Language Features
- Tailwind CSS IntelliSense
- ESLint
- Prettier
- Auto Rename Tag
- Bracket Pair Colorizer

### Useful Commands
```bash
# Development
npm run dev              # Start development server
npm run json-server      # Start API server

# Testing
npm test                 # Run unit tests
npm run test:e2e        # Run e2e tests
npm run test:all        # Run all tests

# Code Quality
npm run lint            # Run ESLint
npm run build          # Build production app

# Analysis
npm run analyze        # Bundle analysis
```

## Getting Help

- **Discord**: [Join our Discord server](https://discord.gg/subex)
- **GitHub Discussions**: [Ask questions here](https://github.com/owner/subex-crypto-exchange/discussions)
- **Email**: support@subex.com

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Special recognition for significant contributions

Thank you for contributing to SubEx! 🚀