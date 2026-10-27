// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useForm, useWatch } from "react-hook-form";
import { FlagStopFields } from "./flag-stop-fields";
import type { RouteDetailsFormValues } from "@/features/console/schemas/route-details.schema";

function Harness({ pickup }: Readonly<{ pickup: number | null }>) {
  const form = useForm<RouteDetailsFormValues>({
    defaultValues: {
      shortName: "A1",
      longName: "Line",
      desc: "",
      url: "",
      type: 3,
      color: "",
      textColor: "",
      operatorCode: "",
      continuousPickup: pickup,
      continuousDropOff: null,
    },
  });
  const dropOff = useWatch({ control: form.control, name: "continuousDropOff" });
  return (
    <>
      <FlagStopFields form={form} />
      <output data-testid="dropoff">{String(dropOff)}</output>
    </>
  );
}

afterEach(cleanup);

describe("FlagStopFields", () => {
  it("starts on the stored values", () => {
    render(<Harness pickup={2} />);
    expect((screen.getByLabelText("Pickup") as HTMLSelectElement).value).toBe("2");
    expect((screen.getByLabelText("Drop-off") as HTMLSelectElement).value).toBe("");
  });

  it("stores a chosen code as a number and 'not set' as null", () => {
    render(<Harness pickup={null} />);
    fireEvent.change(screen.getByLabelText("Drop-off"), { target: { value: "0" } });
    expect(screen.getByTestId("dropoff").textContent).toBe("0");
    fireEvent.change(screen.getByLabelText("Drop-off"), { target: { value: "" } });
    expect(screen.getByTestId("dropoff").textContent).toBe("null");
  });
});
