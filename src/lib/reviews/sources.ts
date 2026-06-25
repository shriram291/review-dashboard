export type ProductSourceConfig = {
  name: string;
  source: "Amazon";
  url: string;
};

export const PRODUCT_SOURCES: ProductSourceConfig[] = [
  {
    name: "KardiaMobile 6L",
    source: "Amazon",
    url: "https://amzn.in/d/07vKnqI2",
  },
  {
    name: "KardiaMobile Card",
    source: "Amazon",
    url: "https://amzn.in/d/01qnlA6F",
  },
  {
    name: "KardiaMobile",
    source: "Amazon",
    url: "https://amzn.in/d/03eooMZA",
  },
];
