export const formatDate = (date) => {
  return new Date(date).toLocaleDateString();
};

export const formatTime = (time) => {
  return time;
};

export const normalizeText = (text) => {
  if (!text) return "";
  return text.trim().toLowerCase();
};
