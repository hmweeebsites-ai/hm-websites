import { useContact } from "@/lib/agency-context";
import { Link } from "@tanstack/react-router";
export function Wordmark({ className = "" }: { className?: string }) {
  const settings=useContact();
  return (
    <Link to="/" dir="ltr" className={`display text-2xl tracking-tight ${className}`} aria-label="HM.websites home" style={{ fontFamily: '"Instrument Serif", serif', lineHeight: 1 }}>
      {settings.logo?<img src={settings.logo} width={120} height={40} alt={settings.name??"HM.websites"} className="h-10 max-w-32 object-contain"/>:settings.name&&settings.name!=="HM.websites"?settings.name:<>HM<span className="italic" style={{ fontStyle: "italic" }}>.websites</span></>}
    </Link>
  );
}
