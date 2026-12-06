export type SearchableCalculator = {
  id: string;
  title: string;
  shortDescription: string;
  category: string;
  searchKeywords: readonly string[];
};

export function calculatorMatchesQuery(
  calculator: SearchableCalculator,
  query: string,
): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  return [
    calculator.title,
    calculator.shortDescription,
    calculator.category,
    ...calculator.searchKeywords,
  ].some((value) => value.toLowerCase().includes(normalized));
}

export function filterCalculatorEntries<T extends SearchableCalculator>(
  calculators: readonly T[],
  query: string,
  categoryId = 'all',
): T[] {
  return calculators.filter(
    (calculator) =>
      (categoryId === 'all' || calculator.category === categoryId) &&
      calculatorMatchesQuery(calculator, query),
  );
}
