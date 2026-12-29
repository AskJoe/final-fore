const path = require('node:path');
const fs = require('node:fs');
const app = process.cwd();
process.chdir(path.join(app,'app/campaign/region'));
const heat = path.join(app,'epic3/web/campaign-heat-map');
const read = file => fs.readFileSync(path.join(heat,file),'utf8');
const {buildSync} = require(path.join(app,'node_modules/esbuild'));

function between(source,start,end) {
  const i=source.indexOf(start), j=source.indexOf(end,i+start.length);
  if(i<0 || j<0) throw new Error('Workbook order component changed at '+start);
  return source.slice(i,j);
}

function workbookOrder(){
  const pane=read('pane.js'), page=read('page.html'), css=read('style.css');
  const assets={
    logo:'/brand/media-order-logo.png',
    style:read('approved-order.css')+'\n'+fs.readFileSync('order-controls.css','utf8')
  };
  const order=buildSync({
    entryPoints:[path.join(heat,'order-preview.ts')],bundle:true,format:'iife',
    globalName:'heatMapOrder',platform:'browser',write:false,minify:true
  }).outputFiles[0].text;
  const viewer=[
    between(pane,"const orderDocument = $('#orderDocument')",'function broadcastPreview(')
      .replace('/*ORDER_ASSETS*/ null',()=>JSON.stringify(assets)),
    between(pane,'function applyOrderZoom()','function refreshOrderSelection()'),
    between(pane,'function drawOrder()', "orderRoot.addEventListener('click'")
  ].join('\n');
  const controls=between(page,'<div id="orderZoom"', '<slot name="workbook-order-costs"');
  const document=between(page,'<div id="orderScroller"','</section>')
    .replace('Check an offer to add it to the order preview.','Add spots in Make schedule to preview this order.');
  const bridge=fs.readFileSync('make-order.js','utf8')
    .replace('/*WORKBOOK_VIEWER*/',()=>viewer)
    .replace('/*ZOOM*/',()=>controls)
    .replace('/*DOCUMENT*/',()=>document);
  return {
    js:(order+'\n'+bridge).replace(/<\/script/gi,'<\\/script'),
    css:between(css,'#orderDocument {','.saved-order-first')+between(css,'.orderZoom {','#zoomFit[aria-pressed=true]')
  };
};

const workbook=workbookOrder();
const links=buildSync({entryPoints:['match-quote.ts'],bundle:true,format:'iife',globalName:'scheduleLink',write:false}).outputFiles[0].text;
const html=fs.readFileSync('workspace.html','utf8').replace('/*PLACEMENTS*/',()=>fs.readFileSync('placements.js','utf8')+'\n'+fs.readFileSync('view-state.js','utf8')).replace('/*MAKE_ORDER*/',()=>workbook.js+'\n'+fs.readFileSync('order-history.js','utf8')+'\n'+fs.readFileSync('negotiation-metrics.js','utf8')).replace('/*SCHEDULE*/',()=>links+'\n'+fs.readFileSync('schedule.js','utf8')).replace('/*STYLES*/',()=>workbook.css+fs.readFileSync('schedule.css','utf8')+fs.readFileSync('make-order.css','utf8')+fs.readFileSync('negotiation-metrics.css','utf8'));
const workspace=html.replace('/*AUTOSAVE*/',()=>fs.readFileSync('autosave.js','utf8'))
 .replace('/*TIME_RANGE*/',()=>fs.readFileSync('range-editor.js','utf8'))
 .replace('/*RANGE_STYLE*/',()=>fs.readFileSync('time-range.css','utf8'));
new Function(workspace.split('<script>')[1].split('</script>')[0]);
fs.writeFileSync('workspace.generated.mjs','export default '+JSON.stringify(workspace)+';\n');
