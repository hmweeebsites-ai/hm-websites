import { Link } from "@tanstack/react-router";
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`display text-2xl tracking-tight ${className}`} aria-label="HM.websites home">
      HM<span className="italic">.websites</span>
    </Link>
  );
}
