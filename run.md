# AniVerse — Project Execution & Run Commands

### 1. Run the Development Server (Start the App)
```powershell
npm run dev
```
> Opens the Next.js application at **http://localhost:3000** with hot reloading and live Neon authentication.

---

### 2. Full Verification Suite (Typecheck, Lint & Tests)
```powershell
npm run typecheck && npm run lint && npm test
```

Or individually:
```powershell
npm run typecheck   # Strict TypeScript checks (tsc --noEmit)
npm run lint        # Next.js & ESLint verification (0 warnings/errors)
npm test            # 41 Vitest test suites (213 tests passing)
```

---

### 3. Production Build & Run
```powershell
npm run build       # Creates optimized production build
npm run start       # Starts the production server
```

---

### 4. Background & End-to-End Testing
```powershell
npm run test:watch  # Interactive Vitest test runner
npm run test:e2e    # Playwright browser end-to-end tests
npm run test:e2e:ui # Interactive visual Playwright test runner
```

---

### 5. Quick Reference Table

| Action | Command |
|---|---|
| Run dev server | `npm run dev` |
| Run backend & frontend concurrently | `npm run dev:all` |
| TypeScript check | `npm run typecheck` |
| Linting | `npm run lint` |
| Vitest test suite | `npm test` |
| Playwright E2E | `npm run test:e2e` |