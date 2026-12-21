import Image from "next/image";
import { site } from "@/config/site";

export function Wordmark({ className = "" }: { className?: string }) {
  if (site.logo) {
    return <Image src={site.logo} alt={site.name} width={140} height={32} className={className} priority />;
  }
  return <span className={`text-[1.05rem] font-semibold tracking-[-0.01em] ${className}`}>{site.name}</span>;
}
