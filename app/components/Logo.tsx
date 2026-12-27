import Image from "next/image";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`brand-logo-wrap ${className}`}>
      <Image src="/logo.png" width={150} height={75} alt="3DInsights" priority className="brand-logo-image" />
    </span>
  );
}
