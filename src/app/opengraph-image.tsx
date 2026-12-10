import { ImageResponse } from "next/og";

export const alt = "MODZ STOP LTD — Car Window Tinting, Wrapping & Styling in Derby";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 80% 20%, rgba(56,189,248,0.22), transparent 50%), linear-gradient(145deg, #050507 0%, #0d121c 100%)",
          color: "#f8fafc",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "54px",
              height: "54px",
              borderRadius: "12px",
              border: "2px solid rgba(56,189,248,0.5)",
              background: "rgba(56,189,248,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "22px",
              fontWeight: 800,
              color: "#38bdf8",
            }}
          >
            MS
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontSize: "26px",
                fontWeight: 800,
                letterSpacing: "4px",
              }}
            >
              MODZ STOP LTD
            </span>
            <span style={{ fontSize: "16px", color: "#94a3b8" }}>
              NORMANTON ROAD, DERBY · DE23 6RH
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-1px",
            }}
          >
            Precision Window Tinting, Car Wrapping &amp; Styling
          </div>
          <div style={{ fontSize: "24px", color: "#cbd5e1" }}>
            Window Tinting · Full &amp; Roof Wraps · PPF · Body Kits · De-Chroming · Steering Wheels
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#38bdf8",
          }}
        >
          <span>Open 7 Days · 9:00 AM – 8:00 PM</span>
          <span>Book on WhatsApp: 07784 513997</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
