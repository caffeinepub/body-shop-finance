import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Category } from '../backend';
import { categoryLabels, allCategories } from '../types/categories';

interface CategoryFilterProps {
  selectedCategory: Category | 'all';
  onCategoryChange: (category: Category | 'all') => void;
}

export default function CategoryFilter({ selectedCategory, onCategoryChange }: CategoryFilterProps) {
  return (
    <div className="flex items-center gap-4">
      <Label htmlFor="category-filter" className="text-sm font-medium">
        Filter by Category:
      </Label>
      <Select value={selectedCategory} onValueChange={(value) => onCategoryChange(value as Category | 'all')}>
        <SelectTrigger id="category-filter" className="w-[240px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          {allCategories.map((cat) => (
            <SelectItem key={cat} value={cat}>
              {categoryLabels[cat]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
