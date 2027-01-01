export type Point = [number, number];

/** One petal, pointing up from the flower's centre. Used by the page and the printed invitation. */
export const PETAL = "M0 0C-16-24-52-50-47-79C-43-101-19-105-5-94C9-108 40-103 47-79C52-52 18-24 0 0Z";
export const PETAL_SHADE = "M0 0C18-24 52-52 47-79C44-91 36-98 27-100C38-70 18-36 0 0Z";
export const PETAL_VEINS = "M0-24Q-3-52-1-78M-5-26Q-20-48-23-72M5-26Q20-48 23-70M-9-28Q-28-42-35-60M9-28Q28-42 36-58";
export const PETAL_ANGLES = [-8, 52, 108, 172, 232, 296];

export const STAMENS: Point[] = [
  [0, 0], [-13, -9], [2, -17], [16, -8], [15, 9], [1, 17], [-14, 9], [-24, -1], [27, 1],
];
