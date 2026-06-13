import Link from "next/link";

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
        padding: "2rem",
        background: "radial-gradient(1200px 600px at 50% -10%, #1e2a4a 0%, #0b1020 55%, #070a16 100%)",
        color: "#f5f7ff",
        textAlign: "center",
        fontFamily: "var(--bio-inter), ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <div style={{ fontSize: "3rem", fontWeight: 800, letterSpacing: "-0.03em" }}>404</div>
      <p style={{ color: "#a7b0cc", maxWidth: "32ch", lineHeight: 1.5 }}>
        No page lives at this handle. It may have been renamed, or never existed.
      </p>
      <Link
        href="/dashboard"
        style={{
          marginTop: "0.5rem",
          padding: "0.7rem 1.2rem",
          borderRadius: "9999px",
          border: "1.5px solid rgba(255,255,255,0.2)",
          color: "#f5f7ff",
          textDecoration: "none",
          fontWeight: 600,
        }}
      >
        Go to dashboard →
      </Link>
    </div>
  );
}
