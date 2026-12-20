import { scopeQuery, type CampaignScope } from './campaign-scope';
import { check } from '../domain/types';
import { StorageError } from '../store';

function appUrl(pluginId:string|undefined,tool:string,path:string) {
  if(!pluginId)throw new StorageError('The Final Fore ChatGPT connection has not been configured yet.');
  check(/^[a-zA-Z0-9_@.-]{3,180}$/.test(pluginId),'Invalid ChatGPT plugin configuration.');
  const url=new URL('https://chatgpt.com/plugins/'+encodeURIComponent(pluginId)+'/app/'+tool);
  url.searchParams.set('path',path);
  return url.toString();
}

export function chatgptLaunchUrl(pluginId:string|undefined,contextId:string) {
  check(/^[0-9a-f-]{36}$/i.test(contextId),'Invalid market context.');
  return appUrl(pluginId,'open_market_order','/market-order?context='+contextId);
}

export function chatgptCampaignUrl(pluginId:string|undefined,scope:CampaignScope) {
  return appUrl(pluginId,'open_scoped_campaign_planner','/campaign-planner?'+scopeQuery(scope));
}

export function checkLaunchConnection(origin:string|null,appOrigin:string|undefined,clientId:string|undefined,pluginId:string|undefined){
  check(!!clientId?.trim()&&!!pluginId?.trim()&&!!appOrigin,
    'Ask Frankie is not configured for this app. No order was sent.');
  check(origin===new URL(appOrigin).origin,'The ChatGPT connection belongs to another app environment. No order was sent.');
  chatgptLaunchUrl(pluginId,'00000000-0000-4000-8000-000000000000');
}
