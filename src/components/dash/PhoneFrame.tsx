"use client";

/** A phone-shaped frame that clips the live preview, so the owner sees the page
 *  exactly as a visitor on mobile would. Scrolls internally. */
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="mx-auto"
      style={{
        width: "100%",
        maxWidth: 360,
        borderRadius: 38,
        padding: 10,
        background: "linear-gradient(145deg, #2a2435, #15121d)",
        boxShadow: "0 18px 50px rgba(0,0,0,0.28), inset 0 0 0 1px rgba(255,255,255,0.06)",
      }}
    >
      <div
        style={{
          position: "relative",
          borderRadius: 30,
          overflow: "hidden",
          background: "#000",
          aspectRatio: "9 / 18",
          height: "min(72vh, 640px)",
        }}
      >
        {/* notch */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: 110,
            height: 22,
            background: "#15121d",
            borderBottomLeftRadius: 14,
            borderBottomRightRadius: 14,
            zIndex: 10,
          }}
        />
        <div style={{ width: "100%", height: "100%", overflowY: "auto", overflowX: "hidden" }}>
          {children}
        </div>
      </div>
    </div>
  );
}
