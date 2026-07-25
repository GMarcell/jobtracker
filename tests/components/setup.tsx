import "@testing-library/jest-dom/vitest";
import { vi, beforeEach } from "vitest";

// ─── Mock next/navigation ──────────────────────────────────────────────────

const mockRouter = {
  push: vi.fn(),
  refresh: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
};

vi.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
  Link: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

// ─── Mock sonner toast ─────────────────────────────────────────────────────

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
  },
  Toaster: () => null,
}));

// ─── Mock @/lib/utils (pure functions, keep real implementation) ────────────

// These are pure functions — we keep them real rather than mocking.
// Imports will resolve normally via the vitest alias.

// ─── Mock global fetch ─────────────────────────────────────────────────────

const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

// ─── Default mock responses ────────────────────────────────────────────────

export function mockFetchSuccess(data: unknown) {
  mockFetch.mockResolvedValueOnce({
    ok: true,
    json: () => Promise.resolve(data),
  });
}

export function mockFetchError(status: number, errorMessage: string) {
  mockFetch.mockResolvedValueOnce({
    ok: false,
    status,
    json: () => Promise.resolve({ error: errorMessage }),
  });
}

// ─── Reset all mocks before each test ──────────────────────────────────────

beforeEach(() => {
  vi.clearAllMocks();
});

// ─── Export mock router for assertions ─────────────────────────────────────

export { mockRouter };
