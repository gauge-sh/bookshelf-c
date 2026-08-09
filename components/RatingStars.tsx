import { ratingLabel, stars } from "@/lib/rating";

export function RatingStars({
  rating,
  showEmpty = false,
}: {
  rating: number | null;
  showEmpty?: boolean;
}) {
  if (rating === null && !showEmpty) return null;

  return (
    <span className="text-sm tracking-wide text-amber-600" title={ratingLabel(rating)}>
      {stars(rating)}
    </span>
  );
}
