# Packaging and CI Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make VSIX contents deterministic and ensure CI fails when packaging fails, without changing extension runtime behavior.

**Architecture:** Add repository-level `.vscodeignore` rules that retain compiled runtime assets and required metadata while excluding source, tests, and repository files. Update the existing CI workflow only by making the VSIX packaging step fail-fast; preserve the current Node 18/20 matrix and action versions.

**Tech Stack:** VS Code extension manifest, `.vscodeignore`, GitHub Actions YAML, npm, `@vscode/vsce`.

## Global Constraints

- No changes to TypeScript runtime behavior.
- No unsafe `@vscode/vsce` downgrade.
- No Antigravity runtime activation, signing, marketplace publication, or live deployment.
- No version release or tag creation.
- Preserve the existing dependency remediation and test infrastructure commits.
- Packaging must use `@vscode/vsce package --no-dependencies`.

---

### Task 1: Define deterministic VSIX contents

**Files:**
- Create: `.vscodeignore`
- Inspect: `package.json` packaging metadata and current dry-run file list

**Interfaces:**
- Produces packaging rules consumed automatically by `@vscode/vsce`.
- Required retained paths: `out/**`, `resources/**`, `package.json`, `README.md`, `CHANGELOG.md`, `LICENSE`.
- Excluded paths: `src/**`, `test/**`, `.git/**`, `.github/**`, `docs/**`, `node_modules/**`, `*.ts`, `tsconfig.json`, `jest.config.js`, `.eslintrc.json`, `*.vsix`.

- [ ] **Step 1: Capture the current package file list**

Run from the project root:

```powershell
npx @vscode/vsce ls --no-dependencies
```

Record whether source, tests, repository metadata, or generated artifacts are currently included.

- [ ] **Step 2: Create `.vscodeignore`**

Write these rules, keeping runtime output and distributable documentation available:

```text
.vscode/**
.github/**
.git/**
docs/**
src/**
test/**
node_modules/**
out/**/*.map
*.ts
*.test.*
tsconfig.json
jest.config.js
.eslintrc.json
*.vsix
npm-debug.log*
```

- [ ] **Step 3: Inspect the filtered package list**

Run:

```powershell
npx @vscode/vsce ls --no-dependencies
```

Expected: `out/**`, `resources/**`, `package.json`, `README.md`, `CHANGELOG.md`, and `LICENSE` remain; source/tests/repository metadata are absent.

- [ ] **Step 4: Commit the packaging boundary**

```powershell
git add .vscodeignore
git commit -m "build: define VSIX packaging contents"
```

---

### Task 2: Make CI packaging fail-fast

**Files:**
- Modify: `.github/workflows/ci.yml:33-35`

**Interfaces:**
- Consumes the VSIX packaging boundary from `.vscodeignore`.
- Produces a CI failure when `npx @vscode/vsce package --no-dependencies` exits non-zero.

- [ ] **Step 1: Remove ignored-failure behavior**

Change:

```yaml
      - name: Package VSIX
        run: npx @vscode/vsce package --no-dependencies
        continue-on-error: true
```

to:

```yaml
      - name: Package VSIX
        run: npx @vscode/vsce package --no-dependencies
```

- [ ] **Step 2: Check workflow syntax and diff**

Run:

```powershell
git diff --check
git diff -- .github/workflows/ci.yml
```

Expected: only `continue-on-error: true` is removed.

- [ ] **Step 3: Commit the CI hardening**

```powershell
git add .github/workflows/ci.yml
git commit -m "ci: fail when VSIX packaging fails"
```

---

### Task 3: Run complete local validation

**Files:**
- No source changes expected.
- Validate: package manifest, `.vscodeignore`, `.github/workflows/ci.yml`.

- [ ] **Step 1: Run tests**

```powershell
npm test
```

Expected: all existing tests pass.

- [ ] **Step 2: Compile and lint**

```powershell
npm run compile
npm run lint
```

Expected: both commands pass.

- [ ] **Step 3: Run dependency audit**

```powershell
npm audit --audit-level=moderate
```

Expected: no moderate, high, or critical vulnerabilities.

- [ ] **Step 4: Run packaging dry-run**

```powershell
npm pack --dry-run --ignore-scripts --json
npx @vscode/vsce package --no-dependencies
```

Expected: packaging succeeds and the generated VSIX contains only intended distributable files.

- [ ] **Step 5: Confirm repository state**

```powershell
git diff --check
git status --short --branch
git log --oneline -6
```

Expected: no uncommitted changes other than any explicitly generated package artifact, which must not be committed.

- [ ] **Step 6: Report CI follow-up**

Push only after local validation passes, then inspect the Node 18 and Node 20 workflow jobs. Do not publish the VSIX or create a release/tag.
