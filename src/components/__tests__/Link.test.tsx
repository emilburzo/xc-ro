import { render } from "@testing-library/react";
import NextLink from "next/link";
import Link from "../Link";

jest.mock("next/link", () => ({ __esModule: true, default: jest.fn(() => null) }));

describe("Link", () => {
  it("does not prefetch", () => {
    render(<Link href="/pilots">Pilots</Link>);
    expect((NextLink as unknown as jest.Mock).mock.calls[0][0]).toMatchObject({ href: "/pilots", prefetch: false });
  });
});
