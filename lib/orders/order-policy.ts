import {publishedLibrary,type PublishedLibrary} from '../instruction-library/store';
import type {ClientSettings} from '../instruction-library/model';
import {verifiedInputs,type BuyingPolicy,type OrderInputScope} from './verified-inputs';
import type {OrderRuntime} from './runtime';

export function resolveBuyingPolicy(client:ClientSettings|undefined,market:BuyingPolicy|undefined) {
  const fields = client ? {
    ...(client.audience && {audience:client.audience}),
    ...(client.ratingProvider && {ratingProvider:client.ratingProvider}),
    ...(client.ratingPeriod && {ratingPeriod:client.ratingPeriod}),
    ...(client.allowedMedia.length && {allowedMedia:client.allowedMedia}),
    ...(client.minimumRadioMinutes!==null && {minimumRadioMinutes:client.minimumRadioMinutes}),
    ...(client.minimumRadioSpotsPerWeek!==null && {minimumRadioSpotsPerWeek:client.minimumRadioSpotsPerWeek}),
  } : {};
  const effective:BuyingPolicy={...fields,...market};
  const sources=Object.fromEntries(Object.keys(effective).map(key=>[key,
    Object.hasOwn(market??{},key)?'verified market policy':'published client defaults']));
  return {effective,sources};
}

export async function loadBuyingPolicy(db:OrderRuntime['admin'],scope:OrderInputScope,
  client?:PublishedLibrary['client']) {
  const [market,profile]=await Promise.all([
    verifiedInputs(db,scope,'buying-policy'),
    client===undefined?publishedLibrary(db,scope.clientId,false).then(result=>result.client):client,
  ]);
  return {...resolveBuyingPolicy(profile?.content,market.records[0]?.payload),market};
}
