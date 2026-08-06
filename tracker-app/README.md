# Tracker App

A premium, modern, and highly visual financial portfolio tracker built with
**Deno** and **Fresh**.

## Features

- **Deno + Fresh Architecture:** Uses the Islands architecture to ship zero
  JavaScript to the client by default, utilizing Islands only for highly
  interactive components (like charts).
- **Glassmorphism UI:** A premium look and feel with deep dark rich backgrounds
  and glass-like components.
- **Read-Only Presentation Layer:** Strictly designed for securely presenting
  financial data.
- **Internationalization (i18n):** Built-in support for translations with flat
  JSON files in the `i18n/` directory.
- **Responsive & Accessible:** Mobile-first CSS, keyboard navigation, and
  semantic HTML to ensure accessibility for all users.

## Prerequisites

- [Deno](https://docs.deno.com/runtime/getting_started/installation) installed
  on your system.

## Available Commands

The following tasks are defined in `deno.json`:

- **Check & Lint:**
  ```bash
  deno task check
  ```
  Runs the Deno formatter (to check formatting), linter, and type checker.

- **Development Server:**
  ```bash
  deno task dev
  ```
  Starts the application in development mode with live reloading.

- **Build for Production:**
  ```bash
  deno task build
  ```
  Builds the application assets via Vite.

- **Start Server:**
  ```bash
  deno task start
  ```
  Serves the application using the pre-built `_fresh/server.js`.

- **Update Dependencies:**
  ```bash
  deno task update
  ```
  Updates the Fresh framework dependencies.

## Formatting and Linting

Before committing code, make sure the codebase complies with the formatting
rules by running:

```bash
deno fmt .
deno lint .
```

If you encounter a compilation error during `deno task check` (e.g.
`error: Found X not formatted files`), you can automatically fix formatting
issues by running `deno fmt .`.

## Styling Guidelines

This project uses **Vanilla CSS** instead of utility classes like TailwindCSS.
All styling variables are defined in `static/global.css`. Please refer to
`STYLEGUIDE.md` for complete rules on color palettes, glassmorphism, and
reusable component classes (e.g., `.glass-card`, `.btn-primary`).

## Project Structure

- `components/` - Shared UI components.
- `islands/` - Interactive Preact islands (client-side JS).
- `routes/` - Fresh file-system-based routing.
- `static/` - Static assets including `global.css`.
- `i18n/` - Localization JSON files.
- `db/` - Database schemas and configuration.
- `utils/` - Shared utilities and helper functions.
