import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import pt from "@/messages/pt.json";
import en from "@/messages/en.json";

// The preview card shown when the link is shared (LinkedIn, WhatsApp, X...)
export const alt = "José Henrique — Front-end Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const dictionaries = { pt, en };

// Same palette as the site's dark theme (globals.css)
const colors = {
  background: "#16181b",
  line: "#2c3136",
  foreground: "#e6e2d9",
  muted: "#aab0b7",
  accent: "#ff6a00",
};

// Geist, read once when the module loads
const geistRegular = readFile(join(process.cwd(), "assets/fonts/Geist-Regular.ttf"));
const geistBold = readFile(join(process.cwd(), "assets/fonts/Geist-Bold.ttf"));

// The hero's grid: a line every 64px in both directions
const gridSize = 64;
const columns = Array.from({ length: Math.ceil(size.width / gridSize) }, (_, index) => index * gridSize);
const rows = Array.from({ length: Math.ceil(size.height / gridSize) }, (_, index) => index * gridSize);

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const dict = dictionaries[locale === "en" ? "en" : "pt"];

  const photo = await readFile(join(process.cwd(), "public/foto-jose-henrique.jpg"));
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "0 90px",
          gap: 70,
          background: colors.background,
          color: colors.foreground,
          fontFamily: "Geist",
          position: "relative",
        }}
      >
        {columns.map((left) => (
          <div
            key={`c${left}`}
            style={{ position: "absolute", left, top: 0, width: 1, height: "100%", background: colors.line, opacity: 0.5 }}
          />
        ))}
        {rows.map((top) => (
          <div
            key={`r${top}`}
            style={{ position: "absolute", top, left: 0, height: 1, width: "100%", background: colors.line, opacity: 0.5 }}
          />
        ))}

        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 24, letterSpacing: 5, color: colors.accent, textTransform: "uppercase" }}>
            {`[ ${dict.hero.role.replace(".", "")} ]`}
          </div>
          <div style={{ display: "flex", fontSize: 96, fontWeight: 700, letterSpacing: -4, lineHeight: 1, marginTop: 24 }}>
            José Henrique
            <span style={{ color: colors.accent }}>.</span>
          </div>
          <div style={{ fontSize: 30, lineHeight: 1.4, color: colors.muted, marginTop: 30, maxWidth: 640 }}>
            {dict.hero.tagline}
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only supports <img> */}
        <img
          src={photoSrc}
          alt=""
          width={300}
          height={300}
          style={{ border: `3px solid ${colors.accent}`, objectFit: "cover" }}
        />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: await geistRegular, weight: 400, style: "normal" },
        { name: "Geist", data: await geistBold, weight: 700, style: "normal" },
      ],
    },
  );
}
