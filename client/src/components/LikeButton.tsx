import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { useLike } from "@/lib/queries";
import { cn } from "@/lib/utils";

export function LikeButton({ slug }: { slug: string }) {
  const { state, toggle } = useLike(slug);
  const liked = state.data?.liked ?? false;
  const count = state.data?.likes ?? 0;

  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={liked}
      disabled={toggle.isPending || state.isLoading}
      onClick={() => toggle.mutate(undefined, { onError: (e) => toast.error(errorMessage(e)) })}
    >
      <Heart className={cn(liked && "fill-primary text-primary")} />
      {liked ? "Liked" : "Like"} ({count})
    </Button>
  );
}
