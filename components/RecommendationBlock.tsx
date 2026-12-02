import { AiMark } from "@/components/AiMark";
import { SHIFT_LEAD, type ProductRow } from "@/lib/analytics";
import { categoryLabel } from "@/lib/categories";

/** Rekomendacja dla produktu wraz z informacją, czy i kiedy zmienią ją wiadomości z sesji. */
export function RecommendationBlock({
  row,
  variant = "panel",
}: {
  row: ProductRow;
  variant?: "panel" | "card";
}) {
  const rec = row.recommendation;
  if (!rec) return null;

  const causeCount = row.byCategory[rec.cause];
  const challenger = row.challenger;

  return (
    <div className={variant === "panel" ? "detail__fix" : undefined}>
      <span className="fix-label-row">
        <AiMark />
        <span className="fix-label-row__text">
          {rec.updated ? "Rekomendacja zaktualizowana" : "Rekomendacja"}
          {variant === "panel" ? `, przyczyna: ${categoryLabel(rec.cause).toLowerCase()}` : ""}
        </span>
      </span>
      <p className="detail__fix-head">{rec.headline}</p>
      <p className="detail__fix-body">{rec.text}</p>
      {rec.reductionFactor > 0 && (
        <p className="detail__fix-body">
          Szacunek: mniej o {row.avoidable} z {causeCount} wiadomości tej przyczyny.
        </p>
      )}

      {rec.updated && rec.previous && (
        <p className="reco-note">
          Wiadomości dodane w tej sesji zmieniły główną przyczynę z{" "}
          {categoryLabel(rec.previous.cause).toLowerCase()} na{" "}
          {categoryLabel(rec.cause).toLowerCase()}. Wcześniejsza rekomendacja: „
          {rec.previous.headline}”.
        </p>
      )}

      {!rec.updated && row.added > 0 && challenger && (
        <p className="reco-note">
          Wiadomości z tej sesji: {row.added}. Rekomendacja zmieni się, gdy inna przyczyna
          wyprzedzi główną o {SHIFT_LEAD} wiadomości. Najbliżej jest{" "}
          {categoryLabel(challenger.category).toLowerCase()}: brakuje jeszcze {challenger.needed} wiadomości.
        </p>
      )}
    </div>
  );
}
