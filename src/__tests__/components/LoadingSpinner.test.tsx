import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";

describe("LoadingSpinner Component", () => {
  it("should render spinner with role status", () => {
    const { container } = render(<LoadingSpinner />);
    const spinner = container.querySelector('[role="status"]');
    expect(spinner).toBeInTheDocument();
  });

  it("should render spinner with custom message", () => {
    const { container } = render(<LoadingSpinner message="Please wait..." />);
    expect(container.textContent).toContain("Please wait...");
  });

  it("should render spinner without message when not provided", () => {
    const { container } = render(<LoadingSpinner />);
    const message = container.querySelector(".spinner__message");
    expect(message).not.toBeInTheDocument();
  });

  it("should render small size spinner", () => {
    const { container } = render(<LoadingSpinner size="sm" />);
    const spinnerContainer = container.querySelector(".spinner-container--sm");
    expect(spinnerContainer).toBeInTheDocument();
  });

  it("should render medium size spinner by default", () => {
    const { container } = render(<LoadingSpinner />);
    const spinnerContainer = container.querySelector(".spinner-container--md");
    expect(spinnerContainer).toBeInTheDocument();
  });

  it("should render large size spinner", () => {
    const { container } = render(<LoadingSpinner size="lg" />);
    const spinnerContainer = container.querySelector(".spinner-container--lg");
    expect(spinnerContainer).toBeInTheDocument();
  });

  it("should render three animated rings", () => {
    const { container } = render(<LoadingSpinner />);
    const rings = container.querySelectorAll(".spinner__ring");
    expect(rings.length).toBe(3);
  });

  it("should have proper aria-label for accessibility", () => {
    const { container } = render(<LoadingSpinner />);
    const spinner = container.querySelector('[role="status"]');
    expect(spinner).toHaveAttribute("aria-label", "Loading");
  });

  it("should support custom aria-label", () => {
    const { container } = render(
      <LoadingSpinner aria-label="Custom loading" />,
    );
    const spinner = container.querySelector('[role="status"]');
    expect(spinner).toHaveAttribute("aria-label", "Custom loading");
  });
});
