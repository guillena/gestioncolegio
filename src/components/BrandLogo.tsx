import type { SVGProps } from "react";

interface BrandLogoProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

export function BrandLogo({
  size = 36,
  className,
  ...props
}: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      role="img"
      aria-label="Logo de Sin Planilla"
      data-testid="brand-logo"
      className={className}
      {...props}
    >
      {/* Barra superior azul (#0A58A8) */}
      <path
        d="M 10.8 53.4 L 74.8 6.4 A 12 12 0 0 1 89.2 25.6 L 25.2 72.6 A 12 12 0 0 1 10.8 53.4 Z"
        fill="#0A58A8"
      />
      {/* Banda intermedia verde (#7CCB2B) */}
      <path
        d="M 20.7 61.6 C 38 51 64 41 86 27 C 70 42 50 61 33.3 78.4 A 10.5 10.5 0 0 1 20.7 61.6 Z"
        fill="#7CCB2B"
      />
      {/* Barra inferior roja (#E53935) */}
      <path
        d="M 37.3 76.4 L 76.3 47.4 A 9.5 9.5 0 0 1 87.7 62.6 L 48.7 91.6 A 9.5 9.5 0 0 1 37.3 76.4 Z"
        fill="#E53935"
      />
    </svg>
  );
}
