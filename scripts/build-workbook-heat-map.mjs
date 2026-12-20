import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';

const source='epic3/web/campaign-heat-map';
const read=name=>readFile(source+'/'+name,'utf8');
const [app,pane,shows,style,showsStyle,template,orderStyle]=await Promise.all(
  ['app.js','pane.js','shows.js','style.css','shows.css','page.html','approved-order.css'].map(read)
);
const orderAssets={logo:'/brand/media-order-logo.png',style:orderStyle};
const ui={template,style:style+'\n'+showsStyle};
const contents="import * as heatMapOrder from './order-preview';\nimport {groupScheduleTiers, scheduleDays, scheduleTier, priceSchedule} from './schedule.js';\n"+app
  .replace('/*UI_ASSETS*/ null',()=>JSON.stringify(ui))
  .replace('/*SHOWS*/',()=>shows)
  .replace('/*PANE*/',()=>pane.replace('/*ORDER_ASSETS*/ null',()=>JSON.stringify(orderAssets)));
await build({
  stdin:{contents,sourcefile:'heat-map-inline.js',resolveDir:source},
  outfile:'app/campaign/workbook/view/inline.generated.mjs',
  bundle:true,
  format:'esm',
  minify:true,
});
