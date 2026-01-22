import dayjs from "dayjs";

export const formatDate = (date: string): string => {
  return dayjs(date).format("MMM D, YYYY");
};

export const formatMonth = (date: string): string => {
  return dayjs(date).format("MMMM YYYY");
};

export const getMonthKey = (date: string): string => {
  return dayjs(date).format("YYYY-MM");
};

export const getYear = (date: string): number => {
  return dayjs(date).year();
};

export const getCurrentMonthKey = (): string => {
  return dayjs().format("YYYY-MM");
};

export const getCurrentYear = (): number => {
  return dayjs().year();
};

export const isInMonth = (date: string, monthKey: string): boolean => {
  return getMonthKey(date) === monthKey;
};

export const isInYear = (date: string, year: number): boolean => {
  return getYear(date) === year;
};

export const sortByDateDesc = (a: string, b: string): number => {
  return dayjs(b).diff(dayjs(a));
};

export const getMonthName = (monthKey: string): string => {
  return dayjs(monthKey, "YYYY-MM").format("MMMM YYYY");
};

export const getAllMonthsInYear = (year: number): string[] => {
  const months: string[] = [];
  for (let i = 0; i < 12; i++) {
    months.push(dayjs().year(year).month(i).format("YYYY-MM"));
  }
  return months;
};
