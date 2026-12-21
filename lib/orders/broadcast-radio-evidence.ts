import {spring,type Rating} from '../../app/campaign/workbook/spring';

export function broadcastCallsign(station:string) {
  return station.trim().toUpperCase().replace(/-(?:CBS|NBC|ABC|FOX|CW|TV)\b/,'')
    .match(/^[WK][A-Z]{2,4}(?:-(?:AM|FM))?(?=\s|$)/)?.[0]??'';
}

export function indexRadioBooks(ratings:Rating[]) {
  const books=new Map<string,Rating[]>();
  for(const rating of ratings){
    const key=broadcastCallsign(rating.station);
    if(!key)continue;
    const rows=books.get(key)??[];
    rows.push(rating);
    books.set(key,rows);
  }
  return books;
}

export const radioClockHour=(minute:number)=>((minute/60)%12||12)+(minute<720?'a':'p');

export function matchedRadioWindow(books:ReturnType<typeof indexRadioBooks>,year:number,slot:{
  station:string;start:number;end:number;days:number[];rate:number|null;
}) {
  const station=broadcastCallsign(slot.station), book=books.get(station);
  if(!book?.length||slot.days.length!==5||!slot.days.every((day,index)=>day===index)||
    slot.start%60!==0||slot.end%60!==0||slot.start<360||slot.end>1140)return null;
  return spring(book,year,{placement:station+' · M-F '+radioClockHour(slot.start)+'-'+radioClockHour(slot.end),
    group:'Radio',spots:1,gross:slot.rate??0});
}
