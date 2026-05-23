interface SizeBase {
  name: string;
  symbol: string;
}

export interface CreateSize extends SizeBase {}

export interface SizeType extends SizeBase {
  id: number;
}

interface SizeGuideBase {
  categoryId: number;
  sizeId: number;
  measurementId: number;
  min: number;
  max: number;
}

export interface CreateSizeGuide extends SizeGuideBase {}

export interface UpdateSizeGuide extends Partial<SizeGuideBase> {}
