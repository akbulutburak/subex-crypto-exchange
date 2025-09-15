# Testing Guide - SubEx Crypto Exchange

## Overview
Comprehensive testing setup for the SubEx crypto exchange application using Vitest for unit tests and Playwright for end-to-end testing.

## Test Structure

```
tests/
├── e2e/
│   └── auth.spec.ts          # Authentication flow E2E tests
├── pages/
│   ├── LoginPage.ts          # Login page object model
│   └── MarketsPage.ts        # Markets page object model
├── hooks/
│   ├── useLocalStorage.test.ts
│   ├── useSession.test.ts
│   └── useMarketData.test.ts
├── components/
│   └── Button.test.tsx
└── setup.ts                 # Test environment setup
```

## Running Tests

### Unit Tests (Vitest)
```bash
# Run all unit tests
npm run test

# Run in watch mode
npm run test:watch

# Run with UI interface
npm run test:ui

# Run with coverage report
npm run test:coverage
```

### E2E Tests (Playwright)
```bash
# Run all E2E tests
npm run test:e2e

# Run with UI interface
npm run test:e2e:ui

# Run in debug mode
npm run test:e2e:debug

# Run all tests (unit + E2E)
npm run test:all
```

## Test Features

### Unit Tests
- **Custom Hooks Testing**: Comprehensive tests for useLocalStorage, useSession, useMarketData
- **Component Testing**: React components with React Testing Library
- **Mock Setup**: Browser APIs, localStorage, fetch, DOM APIs
- **TypeScript Support**: Full type safety in tests

### E2E Tests
- **Authentication Flow**: Login, logout, validation, error handling
- **Cross-browser Testing**: Chrome, Firefox, Safari, Mobile
- **Page Object Model**: Maintainable test structure
- **Real User Scenarios**: Complete user journeys
- **Accessibility Testing**: ARIA attributes and keyboard navigation

### Test Scenarios Covered

#### Authentication Flow
1. ✅ Successful login redirects to markets
2. ✅ Invalid credentials show error messages
3. ✅ Form validation for empty submissions
4. ✅ Language switching functionality
5. ✅ Theme switching persistence
6. ✅ Logout functionality
7. ✅ Protected route access control
8. ✅ Market search and filtering

#### Hook Testing
1. ✅ localStorage operations with JSON serialization
2. ✅ Session management with expiration
3. ✅ Market data fetching with caching
4. ✅ Error handling and loading states

## Configuration

### Vitest Configuration
- React plugin for JSX support
- Path aliases matching project structure
- Global test utilities
- DOM environment simulation

### Playwright Configuration
- Multi-browser testing (Chrome, Firefox, Safari)
- Mobile device simulation
- Parallel test execution
- Automatic server startup
- Screenshot and video recording on failure

## Browser Support
- **Desktop**: Chrome, Firefox, Safari
- **Mobile**: Mobile Chrome, Mobile Safari
- **Responsive**: All major viewport sizes

## Development Workflow

1. **Write Unit Tests First**: Test hooks and components in isolation
2. **Integration Testing**: Test component interactions
3. **E2E Testing**: Test complete user flows
4. **Continuous Testing**: Use watch mode during development

## Test Data
Uses JSON Server backend with:
- Authentication endpoints
- Market data simulation
- User session management
- Realistic response delays

## Coverage Goals
- **Unit Tests**: >90% code coverage
- **E2E Tests**: All critical user paths
- **Component Tests**: All interactive components
- **Hook Tests**: All custom hooks

## Best Practices
1. Use Page Object Model for E2E tests
2. Mock external dependencies in unit tests
3. Test user behavior, not implementation details
4. Keep tests independent and isolated
5. Use meaningful test descriptions
6. Group related tests with describe blocks

## Debugging Tests
```bash
# Debug specific test file
npx vitest hooks/useSession.test.ts

# Debug E2E test with browser
npm run test:e2e:debug

# Run specific E2E test
npx playwright test auth.spec.ts
```

## Performance Considerations
- Parallel test execution enabled
- Efficient mock setup
- Optimized browser configurations
- Smart test isolation
- Resource cleanup between tests