export const woolSizeGuide = [
  {size: 'S', fitted: '6⅞', centimeters: 55},
  {size: 'S', fitted: '7', centimeters: 56},
  {size: 'M', fitted: '7⅛', centimeters: 57},
  {size: 'M', fitted: '7¼', centimeters: 58},
  {size: 'L', fitted: '7⅜', centimeters: 59},
  {size: 'L', fitted: '7½', centimeters: 60},
  {size: 'XL', fitted: '7⅝', centimeters: 61},
  {size: 'XL', fitted: '7¾', centimeters: 62},
];

export const woolSizes = woolSizeGuide.map(({fitted}) => fitted);
export const regularSizes = ['S', 'M', 'L'];
export const sizesForShape = (shape: string) => shape === 'Wool Cowboy' ? woolSizes : regularSizes;
export const savedSizes = [...regularSizes, ...woolSizes];
