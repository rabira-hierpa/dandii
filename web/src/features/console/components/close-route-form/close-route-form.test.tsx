// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ClosureForm } from "@/features/console/hooks/use-closure-form";

vi.mock("@/components/application/date-picker/date-time-picker", () => ({
  DateTimePicker: (props: { label: string; isInvalid?: boolean }) => (
    <div data-testid={`picker-${props.label}`} data-invalid={String(Boolean(props.isInvalid))} />
  ),
}));
vi.mock("@/features/console/components/partial-range-fields", () => ({
  PartialRangeFields: () => <div>partial range fields</div>,
}));

const { CloseRouteForm } = await import("./close-route-form");

function formStub(overrides: Partial<ClosureForm> = {}): ClosureForm {
  return {
    reason: "MAINTENANCE",
    setReason: vi.fn(),
    note: "",
    setNote: vi.fn(),
    startsAt: new Date(),
    endsAt: new Date(),
    nowFloor: new Date(),
    endMin: new Date(),
    changeStart: vi.fn(),
    changeEnd: vi.fn(),
    dateError: null,
    invalidField: null,
    scope: "whole",
    setScope: vi.fn(),
    kind: "SEVERED",
    setKind: vi.fn(),
    fromStopId: "",
    setFromStopId: vi.fn(),
    toStopId: "",
    setToStopId: vi.fn(),
    previewSentence: null,
    partialReady: true,
    ...overrides,
  } as unknown as ClosureForm;
}

function renderForm(form: ClosureForm, props: { isMaintainer?: boolean; isPending?: boolean; onSubmit?: () => void } = {}) {
  return render(
    <CloseRouteForm
      form={form}
      isMaintainer={props.isMaintainer ?? true}
      isPending={props.isPending ?? false}
      routeStops={[]}
      stopsLoading={false}
      onSubmit={props.onSubmit ?? vi.fn()}
    />,
  );
}

afterEach(cleanup);

describe("CloseRouteForm", () => {
  it("submits through the button", () => {
    const onSubmit = vi.fn();
    renderForm(formStub(), { onSubmit });
    fireEvent.click(screen.getByRole("button", { name: "Close route" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("only shows the range fields for a partial scope and relabels the button", () => {
    const { unmount } = renderForm(formStub());
    expect(screen.queryByText("partial range fields")).toBeNull();
    unmount();
    renderForm(formStub({ scope: "partial" }));
    expect(screen.getByText("partial range fields")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Close this section" })).toBeTruthy();
  });

  it("switches scope from the radios", () => {
    const form = formStub();
    renderForm(form);
    fireEvent.click(screen.getByLabelText("Part of the route"));
    expect(form.setScope).toHaveBeenCalledWith("partial");
  });

  it("disables submit while pending or when the range is incomplete", () => {
    const { unmount } = renderForm(formStub(), { isPending: true });
    expect((screen.getByRole("button", { name: "Closing…" }) as HTMLButtonElement).disabled).toBe(true);
    unmount();
    renderForm(formStub({ scope: "partial", partialReady: false }));
    expect((screen.getByRole("button", { name: "Close this section" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("offers every reason to admins but fewer to maintainers", () => {
    const { unmount } = renderForm(formStub(), { isMaintainer: false });
    const adminCount = screen.getAllByRole("option").length;
    unmount();
    renderForm(formStub(), { isMaintainer: true });
    expect(screen.getAllByRole("option").length).toBeLessThan(adminCount);
  });

  it("shows the date error and marks the matching picker invalid", () => {
    renderForm(formStub({ dateError: "End cannot be in the past", invalidField: "end" }));
    expect(screen.getByText("End cannot be in the past")).toBeTruthy();
    expect(screen.getByTestId("picker-Until").getAttribute("data-invalid")).toBe("true");
    expect(screen.getByTestId("picker-From").getAttribute("data-invalid")).toBe("false");
  });
});
