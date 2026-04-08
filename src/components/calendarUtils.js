export function getMonthCells(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, i) => {
    const day = i - firstDay + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });
}

export function getDateKey(year, monthIndex, day) {
  const month = String(monthIndex + 1).padStart(2, "0");
  const dayText = String(day).padStart(2, "0");
  return `${year}-${month}-${dayText}`;
}

export function getDayNoteIntensity(notes) {
  if (!notes || notes.length === 0) {
    return 0;
  }

  const charWeight = notes.reduce((sum, note) => sum + note.trim().length, 0);
  return notes.length * 24 + charWeight;
}

export function getMoodLevelFromIntensity(intensity) {
  if (intensity === 0) {
    return "none";
  }

  if (intensity < 70) {
    return "green";
  }

  if (intensity < 180) {
    return "amber";
  }

  return "red";
}

function toLuminanceChannel(channel) {
  const normalized = channel / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

function getRelativeLuminance(rgb) {
  const [r, g, b] = rgb;
  return (
    0.2126 * toLuminanceChannel(r) +
    0.7152 * toLuminanceChannel(g) +
    0.0722 * toLuminanceChannel(b)
  );
}

function getContrastRatio(rgbA, rgbB) {
  const luminanceA = getRelativeLuminance(rgbA);
  const luminanceB = getRelativeLuminance(rgbB);
  const brightest = Math.max(luminanceA, luminanceB);
  const darkest = Math.min(luminanceA, luminanceB);
  return (brightest + 0.05) / (darkest + 0.05);
}

export function pickAccessibleTextColor(backgroundRgb) {
  const white = [255, 255, 255];
  const black = [0, 0, 0];
  const whiteContrast = getContrastRatio(backgroundRgb, white);
  const blackContrast = getContrastRatio(backgroundRgb, black);

  if (whiteContrast >= 4.5 && whiteContrast >= blackContrast) {
    return { color: "#ffffff", subtle: "rgba(255, 255, 255, 0.8)" };
  }

  if (blackContrast >= 4.5) {
    return { color: "#000000", subtle: "rgba(0, 0, 0, 0.72)" };
  }

  return whiteContrast >= blackContrast
    ? { color: "#ffffff", subtle: "rgba(255, 255, 255, 0.8)" }
    : { color: "#000000", subtle: "rgba(0, 0, 0, 0.72)" };
}
