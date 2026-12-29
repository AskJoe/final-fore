import {validOrderDate} from './dates';

export const tvProgramRule = 'TV: Show up to 15 spots per market. Rank live news and live sports first by estimated impressions per spot. Fill any remaining spots with the highest-impression TV options.';
export const radioProgramRule = 'Radio: Show up to 10 spots per market. Rank news and sports first by estimated impressions per spot, using the program or documented station format. Fill any remaining spots with the highest-impression radio options.';
export const negotiationRule = 'Flag every shortlisted news or sports spot for negotiation regardless of its price history. In Mid Negotiations, also include a shortlisted spot linked by slot ID to the saved Current Order when its current quote exceeds the verified prior-year paid price or its submitted CPM exceeds the verified prior-year paid CPM. Leave the target blank on the shortlist. On the order, use the verified prior-year paid rate as the target for a selected placement with a price increase until an agreed rate is recorded.';
export const tvShortlistLimit=15;
export const radioShortlistLimit=10;

export function excludedRadioFormat(format:string) {
  return /\b(?:NPR|National Public Radio|Spanish(?:[- ]language)?|Top[ -]?40|CHR)\b/i.test(format);
}

type BroadcastCandidate = {
  id:string;
  slotId?:string;
  researchRowId?:string;
  quoteRowId?:string;
  medium:'TV'|'Radio';
  program:string;
  genre?:string;
  audience:number|null;
  quoteStart?:string|null;
  quoteEnd?:string|null;
  invalidQuoteDates?:boolean;
  tieredQuote?:boolean;
};
type Flight = {start:string;end:string};

const newscast = /\b(news(?:channel|cast)?|daybreak|eyewitness news|good morning america|today show|cbs mornings)\b/i;
const sportingEvent = /\b(?:football|basketball|baseball|hockey|soccer|nascar|indycar|tennis|golf|wnba|nfl|nba|mlb|nhl|ncaa|mls|pga|olympics|march madness|world cup|world series|super bowl)\b/i;
const recorded = /\b(?:replay|rebroadcast|rerun|encore|repeat|reb|rpt|tape.delayed|taped|recorded)\b/i;
const sportsCommentary = /\b(?:pre.game|post.game|pregame|postgame|prelude|halftime|highlights?|recap|countdown|sports.?center|sports central|sports talk|coach(?:es|['’]s)? show|inside the nba|football night in america|nfl today|fox nfl sunday)\b/i;

export function isNewsOrSports({medium,program,genre=''}:Pick<BroadcastCandidate,'medium'|'program'|'genre'>) {
  const description=program+' '+genre;
  if (recorded.test(description)) return false;
  if (medium==='Radio') {
    return /\b(?:news|sports?|npr|espn)\b/i.test(genre) || newscast.test(program) ||
      /\b(?:sports?|espn)\b/i.test(program) || sportingEvent.test(program);
  }
  return newscast.test(description) || !sportsCommentary.test(description) &&
    (sportingEvent.test(description) || /\blive sports\b/i.test(description));
}

function currentForFlight(spot:BroadcastCandidate,flight:Flight|null) {
  if (!flight || spot.tieredQuote===false) return true;
  return (!spot.quoteEnd || !validOrderDate(spot.quoteEnd) || spot.quoteEnd>=flight.start) &&
    (!spot.quoteStart || !validOrderDate(spot.quoteStart) || spot.quoteStart<=flight.end);
}

function coversFlight(spot:BroadcastCandidate,flight:Flight|null) {
  return Boolean(flight && (spot.tieredQuote===false ||
    spot.quoteStart && spot.quoteEnd && spot.quoteStart<=flight.start && spot.quoteEnd>=flight.end));
}

export function broadcastShortlist<T extends BroadcastCandidate>(candidates:readonly T[],flight:Flight|null) {
  const sorted=candidates.filter(spot=>spot.program && (spot.audience??0)>0 && !spot.invalidQuoteDates && currentForFlight(spot,flight))
    .sort((a,b)=>(b.audience??0)-(a.audience??0) || Number(coversFlight(b,flight))-Number(coversFlight(a,flight)) ||
      Number(Boolean(b.slotId))-Number(Boolean(a.slotId)) || a.id.localeCompare(b.id));
  function unique(rows:T[]) {
    const seen=new Set<string>();
    return rows.filter(spot=>{
      const sourceRow=spot.researchRowId??spot.quoteRowId;
      const keys=[spot.slotId&&'slot:'+spot.slotId,sourceRow&&'row:'+sourceRow,'card:'+spot.id];
      if (keys.some(key=>key&&seen.has(key))) return false;
      for (const key of keys) if (key) seen.add(key);
      return true;
    });
  }
  function pick(medium:BroadcastCandidate['medium'],limit:number) {
    const options=sorted.filter(spot=>spot.medium===medium&&(medium!=='Radio'||!excludedRadioFormat(spot.genre??'')));
    return unique([...options.filter(isNewsOrSports),...options]).slice(0,limit);
  }
  return {tv:pick('TV',tvShortlistLimit),radio:pick('Radio',radioShortlistLimit)};
}
