import { JSX } from "preact";

export function Navbar() {
  return (
    <nav class="border-b border-border bg-glass-bg backdrop-blur-md sticky top-0 z-50">
      <div class="container mx-auto px-4 py-4 flex justify-between items-center">
        <a
          href="/"
          class="text-xl font-bold text-primary no-underline hover:text-white transition-colors"
        >
          Finance Advisor
        </a>
        <div style="display: flex; gap: 1.5rem;">
          <a
            href="/"
            class="text-secondary hover:text-white no-underline transition-colors font-medium"
          >
            Dashboard
          </a>
          <a
            href="/analytics"
            class="text-secondary hover:text-white no-underline transition-colors font-medium"
          >
            Analytics
          </a>
          <a
            href="/activity"
            class="text-secondary hover:text-white no-underline transition-colors font-medium"
          >
            Activity
          </a>
        </div>
      </div>
    </nav>
  );
}
