'use server';
import {requireMember} from '@/lib/access';
import {ordersAdmin} from '@/lib/orders/runtime';
import {stationBooks} from '@/lib/orders/station-books';

export async function ratings(id:string,stations:string[]){
 await requireMember();
 return stationBooks(ordersAdmin(),id,stations);
}
