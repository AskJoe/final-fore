import {negotiationHref} from '@/lib/order-assistant/campaign-scope';
import {readRegions} from '../workbook/regions-actions';
import {negotiationOrange,rankLabel,rankedSource} from '../workbook/regions-grid';
import {readMarketRankedSlots} from '../workbook/view/read';
import type {RegionsMarket,RegionsOffers} from '../workbook/regions-data';

const count=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const money=(value:number|null|undefined)=>value==null?'—':currency.format(value/100);

export default async function MidShortlist({campaignId,year,marketIds,orderQuery}:{
  campaignId:string;year:number;marketIds:string[];orderQuery:string;
}) {
  const snapshot=await readRegions(campaignId,marketIds[0]);
  if(snapshot.region!=='Mid'||!snapshot.markets)return <p role="alert">Unable to load the Mid negotiation shortlist.</p>;
  const markets=snapshot.markets.filter(market=>marketIds.includes(market.id));
  const rows:{market:RegionsMarket;offers?:RegionsOffers;error?:boolean}[]=[];
  for(let offset=0;offset<markets.length;offset+=4) {
    rows.push(...await Promise.all(markets.slice(offset,offset+4).map(async market=>{
      try { return {market,offers:await readMarketRankedSlots(campaignId,market)}; }
      catch { return {market,error:true}; }
    })));
  }
  const entries=rows.map(({offers,...row})=>({...row,picks:offers?.ranked.filter(slot=>slot.needsNegotiation)??[],unavailable:offers?.unavailable??[]}));
  const total=entries.reduce((sum,row)=>sum+row.picks.length,0);
  return <>
    <p>{total} news and sports spots to negotiate across {markets.length} {markets.length===1?'market':'markets'}. Prior paid rates are shown where verified.</p>
    {entries.map(({market,picks,unavailable,error})=>{
      const links=new URLSearchParams(orderQuery);
      links.set('marketId',market.id);
      links.set('workbook','1');
      return <section className="ff-negotiation-market" key={market.id}
      aria-label={market.title+' negotiation details'}>
      <h3>{markets.length===1?market.title:
        <a href={negotiationHref({campaignId,region:market.region,marketId:market.id})}>{market.title}</a>}
        <small><a href={'/campaign/orders?'+links}>Market order</a></small>
      </h3>
      {error?<p role="alert">Unable to load the ranked spots for this market.</p>:<>
        {!!unavailable.length&&<p>{unavailable.join(' and ')} research unavailable.</p>}
        {!picks.length?<p>No ranked news or sports spots identified.</p>:
          <div className="ff-negotiation-grid" tabIndex={0} role="region" aria-label={market.title+' spots to negotiate'}>
            <table><thead><tr>{['Rank','Station and program','Quoted hours','Imps / spot',String(year-1)+' paid',
              'This year’s price','Original quote','Source / row'].map(label=><th key={label} scope="col">{label}</th>)}</tr></thead>
              <tbody>{picks.map(slot=><tr key={slot.id} style={{backgroundColor:negotiationOrange}}>
                <td>{rankLabel(slot)}</td>
                <th scope="row">{slot.station} · {slot.program||slot.slot}</th>
                <td>{slot.slot||'—'}</td><td>{slot.audience==null?'—':count.format(slot.audience)}</td>
                <td title={slot.priorRateSource}>{money(slot.priorRate)}</td><td>{money(slot.rate)}</td><td>{money(slot.quote)}</td>
                <td title={slot.locator}>{rankedSource(slot)}</td>
              </tr>)}</tbody>
            </table>
          </div>}
      </>}
    </section>})}
  </>;
}
