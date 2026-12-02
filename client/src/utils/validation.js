export const isValidPhone = (value) => {
  if (typeof value !== "string" || !/^\+?[\d\s().-]+$/.test(value.trim())) {
    return false;
  }

  const digitCount = value.replace(/\D/g, "").length;
  return digitCount >= 8 && digitCount <= 15;
};
