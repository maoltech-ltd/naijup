// Signed as well as coloured, so the direction does not rely on colour alone.
const ChangeText = ({ value, digits = 1 }: { value: number | null; digits?: number }) => {
  if (value === null) return <span className="text-gray-500 dark:text-light/60">n/a</span>;
  const color =
    value > 0
      ? "text-green-700 dark:text-green-400"
      : value < 0
        ? "text-red-700 dark:text-red-400"
        : "text-gray-600 dark:text-light/70";
  return (
    <span className={`font-semibold tabular-nums ${color}`}>
      {value > 0 ? "+" : value < 0 ? "−" : ""}
      {Math.abs(value).toFixed(digits)}%
    </span>
  );
};

export default ChangeText;
