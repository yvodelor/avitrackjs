export const formatDateInput = (
  date: string | Date | null | undefined
): string => {
  if (!date) return "";

  const value = String(date);

  // Date ISO retournée par l'API
  if (value.includes("T")) {
    const parsedDate = new Date(value);

    const year = parsedDate.getFullYear();
    const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
    const day = String(parsedDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  return value.substring(0, 10);
};


export const formatDate = (
  value: string | Date | null | undefined
): string => {
  if (!value) return "";

  const dateString = String(value).substring(0, 10);
  const [year, month, day] = dateString.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  if (isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};