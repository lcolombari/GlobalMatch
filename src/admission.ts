export function isAdult(input: string, today = new Date()) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(input)) return false;
  const [day, month, year] = input.split("/").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    year < today.getFullYear() - 120 ||
    date.getDate() !== day ||
    date.getMonth() !== month - 1
  )
    return false;
  return new Date(year + 18, month - 1, day) <= today;
}
