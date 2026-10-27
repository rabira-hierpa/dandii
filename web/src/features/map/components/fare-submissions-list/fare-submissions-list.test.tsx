// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { FareSubmissionsList } from "@/features/map/components/fare-submissions-list";
import type { SubmissionItem } from "@/lib/account";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));
afterEach(cleanup);

const submission = (id: number, status: SubmissionItem["status"]) =>
  ({
    id: `s${id}`,
    status,
    routeShortName: `R${id}`,
    routeLongName: `Route ${id}`,
    proposedLabel: `Flat 1${id} ETB`,
  }) as SubmissionItem;

describe("FareSubmissionsList", () => {
  it("explains what appears here when there are none", () => {
    render(<FareSubmissionsList submissions={[]} />);
    expect(screen.getByText(/appear here after review/)).toBeTruthy();
  });

  it("labels each submission with its review status", () => {
    render(<FareSubmissionsList submissions={[submission(1, "PENDING"), submission(2, "APPROVED"), submission(3, "REJECTED"), submission(4, "SUPERSEDED")]} />);
    for (const label of ["Pending", "Approved", "Rejected", "Superseded"]) {
      expect(screen.getByText(label)).toBeTruthy();
    }
    expect(screen.getByText("Flat 12 ETB")).toBeTruthy();
  });

  it("shows only the twelve most recent", () => {
    const many = Array.from({ length: 15 }, (_, i) => submission(i, "PENDING"));
    render(<FareSubmissionsList submissions={many} />);
    expect(screen.getAllByText("Pending")).toHaveLength(12);
  });

  it("links to the full list on the profile page", () => {
    render(<FareSubmissionsList submissions={[]} />);
    expect(screen.getByRole("link", { name: "All" }).getAttribute("href")).toBe("/profile#submissions");
  });
});
