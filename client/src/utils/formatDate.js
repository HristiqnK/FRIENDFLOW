import { format } from "date-fns";

export const formatDate = (value) => {
  if (!value) return "??? ????";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "????????? ????";
  return format(date, "dd.MM.yyyy HH:mm");
};
