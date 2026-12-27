import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { SegmentedControl } from "./SegmentedControl";

const options = [
  { value: "a", label: "Opção A" },
  { value: "b", label: "Opção B" },
  { value: "c", label: "Opção C", disabled: true },
];

describe("SegmentedControl", () => {
  it("marks the active option as selected", () => {
    render(
      <SegmentedControl ariaLabel="teste" value="b" onChange={() => {}} options={options} />,
    );
    expect(screen.getByRole("tab", { name: "Opção B" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Opção A" })).toHaveAttribute("aria-selected", "false");
  });

  it("calls onChange with the option value on click", async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl ariaLabel="teste" value="a" onChange={onChange} options={options} />,
    );
    await userEvent.click(screen.getByRole("tab", { name: "Opção B" }));
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("does not fire onChange for a disabled option", async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl ariaLabel="teste" value="a" onChange={onChange} options={options} />,
    );
    await userEvent.click(screen.getByRole("tab", { name: "Opção C" }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
