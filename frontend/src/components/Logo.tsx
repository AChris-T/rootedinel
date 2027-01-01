import Image from "next/image";

/** The two O's as joined rings, with a flower rooted where they meet. `light` is for dark backgrounds. */
export function Logo({ light = false, className }: { light?: boolean; className: string }) {
  return <Image src={light ? "/logo-light.svg" : "/logo.svg"} alt="" width={184} height={148} unoptimized loading="eager" className={className} />;
}
