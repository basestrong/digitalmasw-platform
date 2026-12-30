import Link from "next/link";

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 group">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-400 via-purple-600 to-indigo-700 shadow-md shadow-purple-500/30 ring-1 ring-white/40 transition-transform group-hover:scale-105">
        <div className="absolute inset-x-1.5 top-1 h-2 rounded-full bg-white/40 blur-[1px]" />
        <span className="relative text-sm font-black tracking-tight text-white">DM</span>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`text-base font-extrabold tracking-tight ${dark ? "text-white" : "text-[#180b29]"}`}>
          DigitalMasW
        </span>
        <span className={`text-[10px] font-semibold uppercase tracking-widest ${dark ? "text-purple-300" : "text-purple-600"}`}>
          Agency OS
        </span>
      </div>
    </Link>
  );
}
