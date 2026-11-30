import { Link } from "react-router-dom";
import { useSeo } from "@/hooks/useSeo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  useSeo({ title: "Page not found", noindex: true });
  return (
    <section className="container grid min-h-[60vh] place-content-center gap-4 text-center">
      <h1 className="text-6xl font-extrabold">404</h1>
      <p className="text-muted-foreground">That page doesn't exist or has moved.</p>
      <div>
        <Button asChild>
          <Link to="/">Back to home</Link>
        </Button>
      </div>
    </section>
  );
}
