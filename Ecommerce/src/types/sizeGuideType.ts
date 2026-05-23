export type SizeValueType = {
  id: number;
  min: number;
  max: number;
};

export type SizeGuideRowType = {
  measurementType: string;
} & {
  [size: string]: SizeValueType | string;
};

export type SizeGuideResponseType = {
  sizes: string[];
  data: SizeGuideRowType[];
};
