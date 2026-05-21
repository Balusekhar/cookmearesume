import { ImageResponse } from "next/og";
import fs from "fs";
import path from "path";

// Image metadata
export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

// Helper to extract the primary color from globals.css
function getPrimaryColor(): string {
  try {
    const cssPath = path.join(process.cwd(), "src/app/globals.css");
    if (fs.existsSync(cssPath)) {
      const cssContent = fs.readFileSync(cssPath, "utf8");
      // Match --color-primary: #xxxxxx or --primary: #xxxxxx
      const match =
        cssContent.match(/--color-primary:\s*(#[0-9a-fA-F]+)/) ||
        cssContent.match(/--primary:\s*(#[0-9a-fA-F]+)/);
      if (match && match[1]) {
        return match[1];
      }
    }
  } catch (error) {
    console.error("Error reading primary color from globals.css:", error);
  }
  // Fallback if reading file fails
  return "#155DFC";
}

export default function Icon() {
  const primaryColor = getPrimaryColor();

  return new ImageResponse(
    (
      <div
        style={{
          background: primaryColor,
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "6px",
          padding: "4px",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            width: "80%",
            height: "80%",
          }}
        >
          <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
          <path d="M22 10v6" />
          <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
