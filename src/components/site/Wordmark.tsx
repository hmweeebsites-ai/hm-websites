import { Link } from "@tanstack/react-router";
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link to="/" dir="ltr" className={`display text-2xl tracking-tight ${className}`} aria-label="HM.websites home" style={{ fontFamily: '"Instrument Serif", serif', lineHeight: 1 }}>
      HM<span className="italic" style={{ fontStyle: "italic" }}>.websites</span>
    </Link>
  );
}
