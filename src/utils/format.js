export const formatNumber = (num) => {
  if (!num) return "-";
  return num.toLocaleString("en-IN");
};
