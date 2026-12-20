import type {Edit,Line} from '../model';
import type {HeatMapDataset} from './dataset';

export function mountHeatMap(
 root: ShadowRoot,
 data: HeatMapDataset,
 editor: {
  lines: Line[];
  save: (id: string, edit: Edit) => Promise<string | null>;
  onEditing: (editing: boolean) => void;
  onSelectionTotal: (amount: number, unpriced: boolean) => void;
  loadResearch: (record?: string) => Promise<HeatMapDataset['research']>;
  savedOnly?: boolean;
 },
): () => void;
