import {redirect} from 'next/navigation';
import {AccessError,requireMember} from '@/lib/access';
import {loginPath} from '@/lib/login-errors';
import AppSidebar from '../research/_components/AppSidebar';
import LibraryWorkspace from './LibraryWorkspace';
import './library.css';

export const dynamic='force-dynamic';

export default async function InstructionLibraryPage({searchParams}:{
  searchParams:Promise<{client?:string|string[]}>
}) {
  try { await requireMember(); }
  catch(error) { if(error instanceof AccessError) redirect(loginPath(error)); throw error; }
  const {client}=await searchParams;
  return <><AppSidebar current="library"/><LibraryWorkspace initialClient={typeof client==='string'?client:undefined}/></>;
}
