import type {Edit,Line} from '../model';
import type {heatMapDataset} from './dataset';

export function mountHeatMap(
 root: ShadowRoot,
 data: ReturnType<typeof heatMapDataset>,
 editor: {
  lines: Line[];
  save: (id: string, edit: Edit) => Promise<string | null>;
  onEditing: (editing: boolean) => void;
  onSelectionTotal: (amount: number, unpriced: boolean) => void;
 },
): () => void;
