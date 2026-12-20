import type {BroadcastChange} from '@/lib/orders/spot-assignments';
import type {Edit,Line} from '../model';
import type {HeatMapDataset} from './dataset';

export function mountHeatMap(
 root: ShadowRoot,
 data: HeatMapDataset,
 editor: {
  lines: Line[];
  save: (id: string, edit: Edit) => Promise<string | null>;
  saveBroadcast: (change: BroadcastChange) => Promise<string | null>;
  orderOnly?: boolean;
  researchOnly?: boolean;
  onEditing: (editing: boolean) => void;
  onSelectionTotal: (amount: number, unpriced: boolean) => void;
  loadResearch: (record?: string) => Promise<HeatMapDataset['research']>;
  savedOnly?: boolean;
 },
): () => void;
