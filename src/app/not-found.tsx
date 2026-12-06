import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-24 text-center">
      <p className="text-[11px] uppercase tracking-[0.2em] text-gold">404</p>
      <h1 className="mt-3 font-display text-4xl text-gold">Page not found</h1>
      <p className="mt-4 text-muted">This path is outside the NFR universe.</p>
      <Button href="/" className="mt-8">
        RETURN HOME
      </Button>
    </div>
  );
}
