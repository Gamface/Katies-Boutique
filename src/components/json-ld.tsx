import { graph } from "@/lib/schema";

/** Renders one JSON-LD <script> with an @graph of the given nodes. */
export function JsonLd({ nodes }: { nodes: object[] }) {
  const json = JSON.stringify(graph(...nodes)).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
