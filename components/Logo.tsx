// Official English Talks wordmark (from the brand assets). "light" = warm-white words for dark grounds.
export function Logo({ size = 28, tone = "ink" }: { size?: number; tone?: "ink" | "paper" }) {
  // The artwork is 900×469: height follows from the cap size we want.
  const height = size * 1.75;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={tone === "ink" ? "/brand/logo.png" : "/brand/logo-light.png"}
      alt="English Talks"
      style={{ height, width: (height * 824) / 430, maxWidth: "none" }}
      className="block select-none"
      draggable={false}
    />
  );
}
