// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RouteColourField } from "./route-colour-field";
import {
  routeDetailsFormSchema,
  type RouteDetailsFormValues,
} from "@/features/console/schemas/route-details.schema";

const BASE: RouteDetailsFormValues = {
  shortName: "A1",
  longName: "Line",
  desc: "",
  url: "",
  type: 3,
  color: "",
  textColor: "",
  operatorCode: "",
  continuousPickup: null,
  continuousDropOff: null,
};

function Harness({ color }: Readonly<{ color: string }>) {
  const form = useForm<RouteDetailsFormValues>({
    resolver: zodResolver(routeDetailsFormSchema),
    defaultValues: { ...BASE, color },
    mode: "onChange",
  });
  const value = useWatch({ control: form.control, name: "color" });
  return (
    <>
      <RouteColourField form={form} />
      <output data-testid="value">{value}</output>
    </>
  );
}

afterEach(cleanup);

describe("RouteColourField", () => {
  it("writes a preset swatch into the field and marks it selected", () => {
    render(<Harness color="" />);
    fireEvent.click(screen.getByRole("button", { name: "Use colour #15803D" }));
    expect(screen.getByTestId("value").textContent).toBe("15803D");
    expect((screen.getByLabelText("Route colour hex") as HTMLInputElement).value).toBe("15803D");
  });

  it("highlights the preset that matches the typed value, ignoring # and case", () => {
    render(<Harness color="#d97706" />);
    const preset = screen.getByRole("button", { name: "Use colour #D97706" });
    expect(preset.className).toContain("ring-2");
    expect(screen.getByRole("button", { name: "Use colour #15803D" }).className).not.toContain("ring-2");
  });

  it("shows a validation message for a bad hex", async () => {
    render(<Harness color="" />);
    fireEvent.change(screen.getByLabelText("Route colour hex"), { target: { value: "red" } });
    expect(await screen.findByText("Use a 6-digit hex colour, e.g. D97706")).toBeTruthy();
  });
});
