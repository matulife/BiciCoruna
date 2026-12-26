/* BiciCoruña Planner · MVP open-data prototype */
const CITY=[43.3623,-8.4115];
const GBFS='https://acoruna.publicbikesystem.net/customer/gbfs/v2/gbfs.json';
const CYCLEWAY='https://ide.coruna.gal/server/rest/services/Publica/RED_CICLABLE/MapServer/10/query?where=1%3D1&outFields=*&returnGeometry=true&outSR=4326&f=geojson';
const $=s=>document.querySelector(s);
const map=L.map('map',{zoomControl:false}).setView(CITY,13);
L.control.zoom({position:'bottomright'}).addTo(map);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
const stationLayer=L.layerGroup().addTo(map), cycleLayer=L.geoJSON(null,{style:{color:'#159c91',weight:4,opacity:.72}}).addTo(map), routeLayer=L.layerGroup().addTo(map), pointLayer=L.layerGroup().addTo(map);
let stations=[],selectedField='origin',originPoint=null,destPoint=null,currentRoute=null;
const status=(msg,error=false)=>{$('#status').textContent=msg;$('#status').classList.toggle('error',error)};
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function coordsFromFeature(f){const p=f.properties||{};const c=f.geometry?.coordinates;return c&&c.length>=2?{lat:c[1],lon:c[0]}:null}
function addStationMarkers(){stationLayer.clearLayers();stations.forEach(s=>{if(!Number.isFinite(s.lat)||!Number.isFinite(s.lon))return;const m=L.marker([s.lat,s.lon],{icon:L.divIcon({className:'',html:`<div class="station-marker ${s.bikes===0?'empty':''}"></div>`,iconSize:[14,14],iconAnchor:[7,7]})});m.bindPopup(`<div class="station-popup"><b>${esc(s.name)}</b><small>${s.bikes??'—'} bicicletas · ${s.docks??'—'} anclajes libres</small></div>`);m.on('click',()=>{});m.addTo(stationLayer);s.marker=m;});}
async function loadGBFS(){
 const r=await fetch(GBFS,{cache:'no-store'});if(!r.ok)throw Error('No se pudo consultar el servicio de estaciones');const root=await r.json();
 const feeds=root.data?.en?.feeds||root.data?.feeds||[];const get=name=>feeds.find(x=>x.name===name)?.url;
 const infoUrl=get('station_information'),statusUrl=get('station_status');if(!infoUrl)throw Error('El feed no publica información de estaciones');
 const [ir,sr]=await Promise.all([fetch(infoUrl),statusUrl?fetch(statusUrl):Promise.resolve(null)]);const ij=await ir.json(),sj=sr?await sr.json():null;
 const infos=ij.data?.stations||[],stats=sj?.data?.stations||[],byId=new Map(stats.map(x=>[String(x.station_id),x]));
 stations=infos.map(x=>{const z=byId.get(String(x.station_id))||{};return{id:String(x.station_id),name:x.name||`Estación ${x.station_id}`,lat:Number(x.lat),lon:Number(x.lon),bikes:z.num_bikes_available??z.num_vehicles_available??null,docks:z.num_docks_available??null,ebikes:z.num_ebikes_available??null,disabled:z.is_renting===0||z.is_installed===0};}).filter(x=>Number.isFinite(x.lat)&&Number.isFinite(x.lon));
 addStationMarkers();fillStationDatalists();
}
function fillStationDatalists(){for(const id of ['originSuggestions','destSuggestions'])$( '#'+id).innerHTML=stations.map(s=>`<option value="${esc(s.name)}"></option>`).join('');}
async function loadCycleways(){const r=await fetch(CYCLEWAY);if(!r.ok)throw Error('No se pudo cargar la red ciclable');const data=await r.json();cycleLayer.addData(data);}
function matchStation(text){const q=text.trim().toLocaleLowerCase('es');if(!q)return null;return stations.find(s=>s.name.toLocaleLowerCase('es')===q)||stations.find(s=>s.name.toLocaleLowerCase('es').includes(q))||null;}
async function geocode(text){const s=matchStation(text);if(s)return{lat:s.lat,lon:s.lon,label:s.name,station:s};const url=`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=es&viewbox=-8.55,43.43,-8.32,43.28&bounded=1&q=${encodeURIComponent(text+', A Coruña, España')}`;const r=await fetch(url,{headers:{'Accept':'application/json'}});if(!r.ok)throw Error('No se pudo buscar esa dirección');const a=await r.json();if(!a.length)throw Error(`No encuentro «${text}». Prueba con una dirección más concreta.`);return{lat:+a[0].lat,lon:+a[0].lon,label:a[0].display_name};}
function pin(p,color){return L.circleMarker([p.lat,p.lon],{radius:8,color:'#fff',weight:3,fillColor:color,fillOpacity:1}).addTo(pointLayer);}
function setMode(mode){document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));}
document.querySelectorAll('.mode').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$('#showStations').addEventListener('change',e=>e.target.checked?map.addLayer(stationLayer):map.removeLayer(stationLayer));
$('#showCycleways').addEventListener('change',e=>e.target.checked?map.addLayer(cycleLayer):map.removeLayer(cycleLayer));
$('#mapReset').onclick=()=>map.setView(CITY,13);
$('#swapBtn').onclick=()=>{const a=$('#origin').value;$('#origin').value=$('#destination').value;$('#destination').value=a;};
document.querySelectorAll('[data-clear]').forEach(b=>b.onclick=()=>$('#'+b.dataset.clear).value='');
$('#locateBtn').onclick=$('#useLocation').onclick=()=>{if(!navigator.geolocation){status('Tu navegador no permite obtener la ubicación.',true);return;}status('Buscando tu ubicación…');navigator.geolocation.getCurrentPosition(p=>{const v={lat:p.coords.latitude,lon:p.coords.longitude,label:'Mi ubicación'};originPoint=v;$('#origin').value='Mi ubicación';map.setView([v.lat,v.lon],16);status('Ubicación establecida como salida.');},()=>status('No se pudo obtener la ubicación. Comprueba los permisos del navegador.',true),{enableHighAccuracy:true,timeout:12000});};
function openStationPicker(field){selectedField=field;$('#stationSearch').value='';renderStationList('');$('#stationModal').classList.remove('hidden');$('#stationSearch').focus();}
function renderStationList(q){const list=stations.filter(s=>s.name.toLocaleLowerCase('es').includes(q.toLocaleLowerCase('es'))).sort((a,b)=>a.name.localeCompare(b.name,'es'));$('#stationList').innerHTML=list.map(s=>`<div class="station-item" data-id="${esc(s.id)}"><div><b>${esc(s.name)}</b><small>${s.disabled?'Estado no operativo':'Estación BiciCoruña'}</small></div><span class="counts">${s.bikes??'—'} bicis · ${s.docks??'—'} libres</span></div>`).join('')||'<p class="status">No hay estaciones con ese nombre.</p>';document.querySelectorAll('.station-item').forEach(el=>el.onclick=()=>{const s=stations.find(x=>x.id===el.dataset.id);$('#'+selectedField).value=s.name;map.setView([s.lat,s.lon],16);s.marker?.openPopup();$('#stationModal').classList.add('hidden');});}
$('#originStation').onclick=()=>openStationPicker('origin');$('#destStation').onclick=()=>openStationPicker('destination');$('#stationSearch').oninput=e=>renderStationList(e.target.value);$('#closeModal').onclick=()=>$('#stationModal').classList.add('hidden');$('#stationModal').onclick=e=>{if(e.target.id==='stationModal')e.currentTarget.classList.add('hidden');};
async function calculate(){const a=$('#origin').value.trim(),b=$('#destination').value.trim();if(!a||!b){status('Indica un punto de salida y otro de llegada.',true);return;}if(a===b){status('El origen y el destino no pueden ser el mismo.',true);return;}
 $('#routeBtn').disabled=true;$('#routeBtn').textContent='Calculando…';status('Buscando los puntos y calculando una ruta ciclista…');$('#result').classList.add('hidden');routeLayer.clearLayers();pointLayer.clearLayers();
 try{const [o,d]=await Promise.all([a==='Mi ubicación'&&originPoint?originPoint:geocode(a),geocode(b)]);originPoint=o;destPoint=d;pin(o,'#168365');pin(d,'#e17c45');
 const url=`https://routing.openstreetmap.de/routed-bike/route/v1/driving/${o.lon},${o.lat};${d.lon},${d.lat}?overview=full&geometries=geojson&steps=true&alternatives=3`;
 const rr=await fetch(url);if(!rr.ok)throw Error('El servicio de rutas ciclistas no está disponible ahora. Inténtalo de nuevo más tarde.');const data=await rr.json();if(data.code!=='Ok'||!data.routes?.length)throw Error('No se ha encontrado una ruta en bicicleta entre esos puntos.');
 const mode=document.querySelector('.mode.active').dataset.mode;let choices=data.routes;let route=choices[0];if(mode==='easy'||mode==='cycle')route=[...choices].sort((x,y)=>x.distance-y.distance)[0];
 currentRoute=route;const line=L.geoJSON(route.geometry,{style:{color:'#0b6b52',weight:6,opacity:.9,lineCap:'round'}}).addTo(routeLayer);map.fitBounds(line.getBounds().pad(.13));
 const km=(route.distance/1000).toFixed(1),mins=Math.max(1,Math.round(route.duration/60));const label=mode==='fast'?'Ruta más rápida disponible':mode==='easy'?'Alternativa más corta':'Ruta ciclista · red oficial visible';
 $('#result').innerHTML=`<div class="result-main"><div><strong>${km} km</strong><span> · ${mins} min aprox.</span></div><span>🚲</span></div><div class="result-detail"><span>⏱ ${mins} min estimados</span><span>↗ ${choices.length} alternativa(s) recibidas</span></div><div class="status">${label}. El perfil ciclista calcula por vías aptas para bicicleta según los datos de OpenStreetMap.</div><a class="external-link" href="https://www.openstreetmap.org/directions?engine=fossgis_osrm_bike&route=${o.lat}%2C${o.lon}%3B${d.lat}%2C${d.lon}" target="_blank" rel="noreferrer">Abrir indicaciones en OpenStreetMap ↗</a>`;
 $('#result').classList.remove('hidden');status('Ruta calculada.');
 }catch(e){status(e.message||'Ha ocurrido un error al calcular la ruta.',true);}finally{$('#routeBtn').disabled=false;$('#routeBtn').innerHTML='Calcular ruta <span>→</span>';}}
$('#routeBtn').onclick=calculate;
Promise.allSettled([loadGBFS(),loadCycleways()]).then(results=>{const failures=results.filter(x=>x.status==='rejected');if(stations.length)status(`${stations.length} estaciones cargadas · red ciclable ${results[1].status==='fulfilled'?'disponible':'no disponible'}.`);else status('No se pudieron cargar las estaciones. Puedes probar direcciones igualmente.',true);if(failures.length)console.warn('Fallos de datos abiertos:',failures.map(x=>x.reason));});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(console.warn);
