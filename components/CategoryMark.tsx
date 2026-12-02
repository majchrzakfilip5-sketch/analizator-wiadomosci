import { categoryLabel } from "@/lib/categories";
import { CATEGORY_COLORS } from "@/lib/colors";
import type { CategoryId } from "@/lib/sources/types";

export function CategoryMark({ category, label }: { category: CategoryId; label?: string }) {
  return (
    <span className="cat-mark">
      <span className="cat-mark__dot" style={{ background: CATEGORY_COLORS[category] }} />
      {label ?? categoryLabel(category)}
    </span>
  );
}
