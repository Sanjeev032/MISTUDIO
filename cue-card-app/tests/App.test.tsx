import "@testing-library/jest-dom";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { App } from "../src/client/App";

describe("App", () => {
  it("renders the home screen with duration options", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /how long will you speak/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "1 min" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "3 min" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "5 min" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "10 min" })).toBeInTheDocument();
  });

  it("has a start button that is disabled initially", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: /turn on camera/i })).toBeDisabled();
  });

  it("enables start button when duration is selected", () => {
    render(<App />);
    const radio = screen.getByRole("radio", { name: "3 min" });
    radio.click();
    expect(screen.getByRole("button", { name: /turn on camera/i })).not.toBeDisabled();
  });
});