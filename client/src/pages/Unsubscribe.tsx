import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/useSeo";
import { api, errorMessage } from "@/lib/api";

export default function Unsubscribe() {
  useSeo({ title: "Unsubscribe", noindex: true });
  const token = useSearchParams()[0].get("token");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const run = async () => {
    setState("loading");
    try {
      const res = await api.post<{ message: string }>("/newsletter/unsubscribe", { token });
      setMessage(res.message);
      setState("done");
    } catch (err) {
      setMessage(errorMessage(err));
      setState("error");
    }
  };

  return (
    <section className="container grid min-h-[60vh] place-content-center gap-4 text-center">
      <h1 className="text-4xl font-extrabold">Unsubscribe</h1>
      {!token ? (
        <p className="text-muted-foreground">This link is missing its token. Use the link from the email.</p>
      ) : state === "done" ? (
        <p role="status" className="text-muted-foreground">{message}</p>
      ) : (
        <>
          <p className="text-muted-foreground">Stop receiving new post emails?</p>
          <div>
            <Button onClick={run} disabled={state === "loading"}>
              {state === "loading" ? "Working…" : "Yes, unsubscribe me"}
            </Button>
          </div>
          {state === "error" && <p role="alert" className="text-sm text-destructive">{message}</p>}
        </>
      )}
      <Link to="/" className="text-sm text-primary underline-offset-4 hover:underline">
        Back to home
      </Link>
    </section>
  );
}
