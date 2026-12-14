'use server';
import {requireMember} from '@/lib/access';
import {ordersAdmin} from '@/lib/orders/runtime';
import type {Offer} from '@/lib/orders/radio-market';
import {stationBooks} from '@/lib/orders/station-books';

export async function ratings(id:string,stations:string[]){
 await requireMember();
 const offers:Offer[]=[];
 const data=await stationBooks(ordersAdmin(),id,stations,offers);
 return {data,offers};
}
