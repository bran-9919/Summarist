import type { CSSProperties } from "react";

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  marginBottom?: string | number;
  className?: string;
  style?: CSSProperties;
}

export default function Skeleton({
  width = "100%",
  height = 16,
  borderRadius = 4,
  marginBottom,
  className = "",
  style,
}: SkeletonProps) {
  return (
    <div
      className={`skeleton ${className}`.trim()}
      style={{
        width,
        height,
        borderRadius,
        marginBottom,
        ...style,
      }}
      aria-hidden="true"
    />
  );
}
