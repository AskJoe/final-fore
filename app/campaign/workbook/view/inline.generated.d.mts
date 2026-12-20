import type {DraftNegotiations} from '@/lib/order-assistant/working-order';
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
  proposal?: boolean;
  editPlacement?: (id: string) => void;
  onModalChange?: (open: boolean) => void;
  negotiations?: DraftNegotiations;
  onNegotiation?: (id: string, terms: DraftNegotiations[string]) => void;
  zoom?: {mode: number|'fit'};
  onEditing: (editing: boolean) => void;
  onSelectionTotal: (amount: number, unpriced: boolean) => void;
  loadResearch: (record?: string) => Promise<HeatMapDataset['research']>;
  savedOnly?: boolean;
 },
): () => void;
