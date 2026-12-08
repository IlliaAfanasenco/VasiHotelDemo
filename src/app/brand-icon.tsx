import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/** App icon: the hotel wordmark on brand charcoal. */
export async function brandIcon(size: number) {
  const logo = await readFile(join(process.cwd(), "public/brand/logo.png"), "base64");
  const width = Math.round(size * 0.74);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#14171a" }}>
        <img alt="" src={`data:image/png;base64,${logo}`} width={width} height={Math.round((width * 121) / 300)} />
      </div>
    ),
    { width: size, height: size },
  );
}
