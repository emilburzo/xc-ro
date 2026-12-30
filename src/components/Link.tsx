import type { ComponentProps } from "react";
import NextLink from "next/link";

// Crawlers that run JavaScript trigger every prefetch on a page, ~30 requests each
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
