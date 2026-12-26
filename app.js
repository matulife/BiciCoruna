/* BiciCoruña Planner · MVP open-data prototype */
const CITY=[43.3623,-8.4115];
const GBFS='https://acoruna.publicbikesystem.net/customer/gbfs/v2/gbfs.json';
const CYCLEWAY='https://ide.coruna.gal/server/rest/services/Publica/RED_CICLABLE/MapServer/10/query?where=1%3D1&outFields=*&returnGeometry=true&outSR=4326&f=geojson';
const $=s=>document.querySelector(s);
const map=L.map('map',{zoomControl:false}).setView(CITY,13);
L.control.zoom({position:'bottomright'}).addTo(map);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
const stationLayer=L.layerGroup().addTo(map), cycleLayer=L.geoJSON(null,{style:{color:'#159c91',weight:4,opacity:.72}}).addTo(map), routeLayer=L.layerGroup().addTo(map), pointLayer=L.layerGroup().addTo(map);
let stations=[],selectedField='origin',originPoint=null,destPoint=null,currentRoute=null,navigationWatch=null,routeCoordinates=[];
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
async function geocodeCandidates(text){const s=matchStation(text);if(s)return[{lat:s.lat,lon:s.lon,label:s.name,station:s}];const query=/a coru|coruna|galicia/i.test(text)?text:`${text}, A Coruña, España`;const url=`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&addressdetails=1&countrycodes=es&viewbox=-8.58,43.46,-8.28,43.25&bounded=1&q=${encodeURIComponent(query)}`;const r=await fetch(url,{headers:{'Accept':'application/json'}});if(!r.ok)throw Error('No se pudo buscar ese lugar');const a=await r.json();if(!a.length)throw Error(`No encuentro «${text}» en A Coruña. Prueba con el nombre completo o una dirección.`);return a.map(x=>({lat:+x.lat,lon:+x.lon,label:x.display_name,kind:x.type}));}
async function geocode(text){const a=await geocodeCandidates(text);return a[0];}
function choosePlace(point){$('#placeChoices').classList.add('hidden');$('#placeChoices').innerHTML='';showNearestStations(point,`Estaciones cerca de ${point.label.split(',')[0]}`);}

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
 $('#result').innerHTML=`<div class="result-main"><div><strong>${km} km</strong><span> · ${mins} min aprox.</span></div><span>🚲</span></div><div class="result-detail"><span>⏱ ${mins} min estimados</span><span>↗ ${choices.length} alternativa(s) recibidas</span></div><div class="status">${label}. El perfil ciclista calcula por vías aptas para bicicleta según los datos de OpenStreetMap.</div><a class="external-link" href="https://www.openstreetmap.org/directions?engine=fossgis_osrm_bike&route=${o.lat}%2C${o.lon}%3B${d.lat}%2C${d.lon}" target="_blank" rel="noreferrer">Abrir indicaciones en OpenStreetMap ↗</a><button id="startNavigation" class="start-navigation">▶ Iniciar ruta con GPS</button>`;
 $('#result').classList.remove('hidden');$('#startNavigation').onclick=startNavigation;status('Ruta calculada.');
 }catch(e){status(e.message||'Ha ocurrido un error al calcular la ruta.',true);}finally{$('#routeBtn').disabled=false;$('#routeBtn').innerHTML='Calcular ruta <span>→</span>';}}
$('#routeBtn').onclick=calculate;
Promise.allSettled([loadGBFS(),loadCycleways()]).then(results=>{const failures=results.filter(x=>x.status==='rejected');if(stations.length)status(`${stations.length} estaciones cargadas · red ciclable ${results[1].status==='fulfilled'?'disponible':'no disponible'}.`);else status('No se pudieron cargar las estaciones. Puedes probar direcciones igualmente.',true);if(failures.length)console.warn('Fallos de datos abiertos:',failures.map(x=>x.reason));});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(console.warn);

// Localizador de estaciones: usa disponibilidad GBFS y distancia en línea recta.
function distanceKm(a,b){const rad=x=>x*Math.PI/180;const dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon);const h=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));}
function selectedBikeTypes(){return{normal:$('#filterNormal').checked,electric:$('#filterElectric').checked};}
function stationAvailability(s,types){const normal=s.bikes==null?null:Math.max(0,s.bikes-(s.ebikes??0));const electric=s.ebikes;const labels=[];if(types.normal&&normal>0)labels.push(`${normal} normales`);if(types.electric&&electric>0)labels.push(`${electric} eléctricas`);return{normal,electric,labels,available:labels.length>0};}
function showNearestStations(point,title){const types=selectedBikeTypes();if(!types.normal&&!types.electric){status('Selecciona bicicleta normal, eléctrica o ambas.',true);return;}if(!stations.length){status('Todavía no se han cargado las estaciones. Inténtalo de nuevo en unos segundos.',true);return;}const matches=stations.filter(s=>!s.disabled).map(s=>({...s,distance:distanceKm(point,{lat:s.lat,lon:s.lon}),availability:stationAvailability(s,types)})).filter(s=>s.availability.available).sort((a,b)=>a.distance-b.distance).slice(0,5);const box=$('#nearestResults');box.classList.remove('hidden');if(!matches.length){box.innerHTML=`<div class="nearest-title">${esc(title)}</div><p class="nearest-empty">No encuentro estaciones cercanas con bicicletas del tipo seleccionado disponibles ahora mismo. Prueba a cambiar los filtros.</p>`;return;}box.innerHTML=`<div class="nearest-title">${esc(title)} · ${matches.length} opción(es)</div>`+matches.map((s,i)=>`<button class="nearest-item" data-station-id="${esc(s.id)}"><span><b>${i+1}. ${esc(s.name)}</b><small>${s.availability.labels.join(' · ')}</small></span><span class="nearest-distance">${s.distance<1?Math.round(s.distance*1000)+' m':s.distance.toFixed(1)+' km'}</span></button>`).join('');box.querySelectorAll('.nearest-item').forEach(el=>el.addEventListener('click',()=>{const s=stations.find(x=>x.id===el.dataset.stationId);if(!s)return;map.setView([s.lat,s.lon],17);s.marker?.openPopup();}));const bounds=L.latLngBounds([point.lat,point.lon],...matches.map(s=>[s.lat,s.lon]));map.fitBounds(bounds.pad(.2),{maxZoom:16});pointLayer.clearLayers();pin(point,'#e17c45');status('Estaciones ordenadas por proximidad y disponibilidad actual.');}
$('#nearestMeBtn').addEventListener('click',()=>{if(!navigator.geolocation){status('Tu navegador no permite obtener la ubicación.',true);return;}$('#nearestMeBtn').disabled=true;$('#nearestMeBtn').textContent='Localizando…';status('Obteniendo tu ubicación…');navigator.geolocation.getCurrentPosition(p=>{const point={lat:p.coords.latitude,lon:p.coords.longitude};showNearestStations(point,'Estaciones más cercanas a ti');$('#nearestMeBtn').disabled=false;$('#nearestMeBtn').textContent='◎ Estación más cercana a mí';},()=>{status('No se pudo obtener tu ubicación. Permite el acceso a la ubicación en Safari.',true);$('#nearestMeBtn').disabled=false;$('#nearestMeBtn').textContent='◎ Estación más cercana a mí';},{enableHighAccuracy:true,timeout:12000});});
$('#nearestDestinationBtn').addEventListener('click',async()=>{const q=$('#stationDestination').value.trim();if(!q){status('Escribe primero tu destino.',true);return;}const btn=$('#nearestDestinationBtn');btn.disabled=true;btn.textContent='…';status(`Buscando «${q}» en A Coruña…`);$('#placeChoices').classList.add('hidden');try{const places=await geocodeCandidates(q);if(places.length===1){choosePlace(places[0]);}else{const box=$('#placeChoices');box.innerHTML='<div class="place-choice-title">¿Cuál de estos lugares buscas?</div>'+places.map((p,i)=>`<button class="place-choice" data-place="${i}"><b>${esc(p.label.split(',').slice(0,2).join(', '))}</b><small>${esc(p.label)}</small></button>`).join('');box.classList.remove('hidden');box.querySelectorAll('[data-place]').forEach(el=>el.addEventListener('click',()=>choosePlace(places[Number(el.dataset.place)])));status(`${places.length} resultados encontrados. Selecciona el destino correcto.`);}}catch(e){status(e.message||'No se pudo localizar el destino.',true);}finally{btn.disabled=false;btn.textContent='Buscar';}});
$('#stationDestination').addEventListener('keydown',e=>{if(e.key==='Enter')$('#nearestDestinationBtn').click();});

// Navegación inferior optimizada para móvil.
document.querySelectorAll('.mobile-nav [data-scroll]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.scroll)?.scrollIntoView({behavior:'smooth',block:'start'})));


// Planificación manual: busca estaciones cercanas al origen y calcula el trayecto a pie.
async function walkingRoute(from,to){
 const url=`https://routing.openstreetmap.de/routed-foot/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=false&steps=false`;
 const r=await fetch(url);if(!r.ok)throw Error('Servicio de rutas a pie no disponible');const j=await r.json();if(j.code!=='Ok'||!j.routes?.length)throw Error('No hay ruta peatonal disponible');return j.routes[0];
}
$('#manualStationSearch').addEventListener('click',async()=>{
 const q=$('#manualStationOrigin').value.trim();if(!q){status('Escribe desde dónde quieres salir.',true);return;}
 const btn=$('#manualStationSearch');btn.disabled=true;btn.textContent='…';status(`Localizando ${q} y calculando distancias a pie…`);
 try{
  const point=await geocode(q);const types=selectedBikeTypes();if(!types.normal&&!types.electric)throw Error('Selecciona bicicleta normal, eléctrica o ambas.');const candidates=stations.filter(s=>!s.disabled&&stationAvailability(s,types).available).map(s=>({...s,straight:distanceKm(point,{lat:s.lat,lon:s.lon})})).sort((a,b)=>a.straight-b.straight).slice(0,7);
  if(!candidates.length)throw Error('No hay estaciones disponibles en los datos cargados.');
  const routes=await Promise.all(candidates.map(async s=>{try{const r=await walkingRoute(point,{lat:s.lat,lon:s.lon});return{...s,walkDistance:r.distance,walkDuration:r.duration};}catch{return null;}}));
  const sorted=routes.filter(Boolean).sort((a,b)=>a.walkDistance-b.walkDistance).slice(0,5);const box=$('#nearestResults');box.classList.remove('hidden');
  if(!sorted.length){box.innerHTML='<p class="nearest-empty">No se pudieron calcular rutas a pie. Comprueba la conexión e inténtalo de nuevo.</p>';return;}
  box.innerHTML=`<div class="nearest-title">Estaciones más cercanas a pie desde ${esc(point.label.split(',')[0])}</div>`+sorted.map((s,i)=>`<button class="nearest-item" data-walk-station="${esc(s.id)}"><span><b>${i+1}. ${esc(s.name)}</b><small>🚶 ${Math.max(1,Math.round(s.walkDuration/60))} min andando · ${stationAvailability(s,types).labels.join(' · ')}</small></span><span class="nearest-distance">${s.walkDistance<1000?Math.round(s.walkDistance)+' m':(s.walkDistance/1000).toFixed(1)+' km'}</span></button>`).join('');
  box.querySelectorAll('[data-walk-station]').forEach(el=>el.onclick=()=>{const s=stations.find(x=>x.id===el.dataset.walkStation);if(!s)return;$('#origin').value=point.label;$('#destination').value=s.name;originPoint=point;map.setView([s.lat,s.lon],16);s.marker?.openPopup();});
  pointLayer.clearLayers();pin(point,'#e17c45');map.setView([point.lat,point.lon],15);status('Distancias peatonales calculadas. Toca una estación para usarla en tu planificación.');
 }catch(e){status(e.message||'No se pudo calcular la estación más cercana.',true);}finally{btn.disabled=false;btn.textContent='Buscar';}
});
$('#manualStationOrigin').addEventListener('keydown',e=>{if(e.key==='Enter')$('#manualStationSearch').click();});

// Navegación GPS dentro de la aplicación. La ruta se calcula antes con el perfil ciclista.
function nearestRouteProgress(lat,lon){let best={distance:Infinity,index:0};for(let i=0;i<routeCoordinates.length;i++){const c=routeCoordinates[i];const d=distanceKm({lat,lon},{lat:c[1],lon:c[0]})*1000;if(d<best.distance)best={distance:d,index:i};}return best;}
function startNavigation(){
 if(!currentRoute?.geometry?.coordinates?.length){status('Primero calcula una ruta.',true);return;}
 if(!navigator.geolocation){status('Este navegador no permite navegación GPS.',true);return;}
 routeCoordinates=currentRoute.geometry.coordinates;$('#navigationPanel').classList.remove('hidden');$('#navigationMessage').textContent='Solicitando permiso de ubicación…';
 $('#startNavigation').disabled=true;
 navigationWatch=navigator.geolocation.watchPosition(pos=>{
  const {latitude,longitude,accuracy}=pos.coords;const progress=nearestRouteProgress(latitude,longitude);const remaining=routeCoordinates.length-progress.index;const end=routeCoordinates[routeCoordinates.length-1];const toEnd=distanceKm({lat:latitude,lon:longitude},{lat:end[1],lon:end[0]});
  $('#navigationMessage').textContent=toEnd<0.035?'¡Has llegado a tu destino!':`Continúa por la ruta · ${toEnd.toFixed(2)} km aproximadamente hasta el destino.`;
  $('#navigationAccuracy').textContent=`Precisión GPS: ±${Math.round(accuracy)} m${progress.distance>80?' · Atención: parece que te has alejado de la ruta.':''}`;
  if(!window.userGpsMarker){window.userGpsMarker=L.circleMarker([latitude,longitude],{radius:8,color:'#fff',weight:3,fillColor:'#147de0',fillOpacity:1}).addTo(map);}else window.userGpsMarker.setLatLng([latitude,longitude]);
  map.setView([latitude,longitude],17,{animate:true});
 },err=>{$('#navigationMessage').textContent=err.code===1?'Permiso de ubicación denegado. Actívalo en Ajustes > Safari > Ubicación.':'No se recibe señal GPS. Comprueba la ubicación y vuelve a intentarlo.';$('#startNavigation').disabled=false;},{enableHighAccuracy:true,maximumAge:2000,timeout:15000});
}
function stopNavigation(){if(navigationWatch!==null){navigator.geolocation.clearWatch(navigationWatch);navigationWatch=null;}$('#navigationPanel').classList.add('hidden');const b=$('#startNavigation');if(b)b.disabled=false;if(window.userGpsMarker){map.removeLayer(window.userGpsMarker);window.userGpsMarker=null;}status('Navegación finalizada.');}
$('#stopNavigation').addEventListener('click',stopNavigation);
