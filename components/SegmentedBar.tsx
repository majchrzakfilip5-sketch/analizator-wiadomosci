import { CATEGORIES } from "@/lib/categories";
import { CATEGORY_COLORS } from "@/lib/colors";
import type { CategoryId } from "@/lib/sources/types";

/** Jeden pasek podzielony na udziały przyczyn. Bez osi, bez etykiet. */
export function SegmentedBar({
  byCategory,
  total,
}: {
  byCategory: Record<CategoryId, number>;
  total: number;
}) {
  if (total <= 0) return <span className="segbar" />;

  return (
    <span className="segbar" aria-hidden="true">
      {CATEGORIES.filter((category) => byCategory[category.id] > 0).map((category) => (
        <span
          key={category.id}
          className="segbar__part"
          style={{
            width: `${(byCategory[category.id] / total) * 100}%`,
            background: CATEGORY_COLORS[category.id],
          }}
        />
      ))}
    </span>
  );
}
