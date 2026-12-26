import type {DraftNegotiations} from '@/lib/order-assistant/working-order';
import type {BroadcastChange} from '@/lib/orders/spot-assignments';
import type {Edit,Line} from '../model';
import type {HeatMapDataset} from './dataset';

export function mountHeatMap(
 root: ShadowRoot,
 data: HeatMapDataset,
 editor: {
  lines: Line[];
  regional?: {
   state:{active:boolean;group:string;drafts:Map<string,{rate:string;note:string}>};
   index:()=>Promise<unknown>;
   load:(id:string,order:string,revision:number,browser:boolean)=>Promise<unknown>;
   save:(id:string,revision:number,change:BroadcastChange)=>Promise<string|null>;
  };
  rateDrafts?: Map<string,{rate:string;note:string}>;
  save: (id: string, edit: Edit) => Promise<string | null>;
  saveBroadcast: (change: BroadcastChange) => Promise<string | null>;
  orderOnly?: boolean;
  researchOnly?: boolean;
  proposal?: boolean;
  onModalChange?: (open: boolean) => void;
  negotiations?: DraftNegotiations;
  onNegotiation?: (id: string, terms: DraftNegotiations[string]) => Promise<string | null>;
  zoom?: {mode: number|'fit'};
  onEditing: (editing: boolean) => void;
  onSelectionTotal: (amount: number, unpriced: boolean) => void;
  loadResearch: (record?: string) => Promise<HeatMapDataset['research']>;
  savedOnly?: boolean;
 },
): () => void;
