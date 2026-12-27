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
const I18N={
 es:{finderEyebrow:'BICICORUÑA A TU ALCANCE',nearestStation:'Estación más cercana',bikeTypeQuestion:'¿Qué tipo de bicicleta buscas?',normalBike:'Bicicleta no eléctrica',electricBike:'Bicicleta eléctrica',nearestMe:'◎ Estación más cercana a mí',originLabel:'Punto de salida',chooseStation:'Elegir estación',myLocation:'Mi ubicación',manualOrigin:'¿Desde dónde quieres salir?',search:'Buscar',walkHint:'Si no quieres usar el GPS, escribe tu salida y calcularemos a pie la estación más cercana.',destinationLabel:'Punto de llegada',nearestDestination:'Estación más cercana a mi destino',destinationHint:'Escribe un lugar y encuentra las estaciones próximas con bicicletas disponibles.',introTitle:'Muévete a tu ritmo',introText:'Encuentra una bici, descubre tu estación o prepara tu próximo trayecto.',calculate:'Calcular ruta',mapLabel:'MAPA EN DIRECTO · A CORUÑA'},
 gl:{finderEyebrow:'BICICORUÑA AO TEU ALCANCE',nearestStation:'Estación máis próxima',bikeTypeQuestion:'Que tipo de bicicleta buscas?',normalBike:'Bicicleta non eléctrica',electricBike:'Bicicleta eléctrica',nearestMe:'◎ Estación máis próxima a min',originLabel:'Punto de saída',chooseStation:'Escoller estación',myLocation:'A miña localización',manualOrigin:'Desde onde queres saír?',search:'Buscar',walkHint:'Se non queres usar o GPS, escribe a saída e calcularemos a pé a estación máis próxima.',destinationLabel:'Punto de chegada',nearestDestination:'Estación máis próxima ao meu destino',destinationHint:'Escribe un lugar e atopa as estacións próximas con bicicletas dispoñibles.',introTitle:'Móvete ao teu ritmo',introText:'Atopa unha bici, descubre a túa estación ou prepara o próximo traxecto.',calculate:'Calcular ruta',mapLabel:'MAPA EN DIRECTO · A CORUÑA'},
 en:{finderEyebrow:'BICICORUÑA AT YOUR FINGERTIPS',nearestStation:'Nearest station',bikeTypeQuestion:'Which type of bike are you looking for?',normalBike:'Non-electric bike',electricBike:'Electric bike',nearestMe:'◎ Nearest station to me',originLabel:'Starting point',chooseStation:'Choose station',myLocation:'My location',manualOrigin:'Where would you like to start?',search:'Search',walkHint:'If you prefer not to use GPS, enter your starting point and we’ll find the closest station on foot.',destinationLabel:'Destination',nearestDestination:'Nearest station to my destination',destinationHint:'Enter a place to find nearby stations with bikes available.',introTitle:'Move at your own pace',introText:'Find a bike, discover your station or plan your next trip.',calculate:'Plan route',mapLabel:'LIVE MAP · A CORUÑA'},
 de:{finderEyebrow:'BICICORUÑA IN DEINER NÄHE',nearestStation:'Nächste Station',bikeTypeQuestion:'Welchen Fahrradtyp suchst du?',normalBike:'Nicht-elektrisches Fahrrad',electricBike:'E-Bike',nearestMe:'◎ Nächste Station zu meinem Standort',originLabel:'Startpunkt',chooseStation:'Station wählen',myLocation:'Mein Standort',manualOrigin:'Wo möchtest du starten?',search:'Suchen',walkHint:'Wenn du kein GPS verwenden möchtest, gib deinen Startpunkt ein. Wir suchen die nächste Station zu Fuß.',destinationLabel:'Zielpunkt',nearestDestination:'Nächste Station zu meinem Ziel',destinationHint:'Gib einen Ort ein, um nahegelegene Stationen mit verfügbaren Fahrrädern zu finden.',introTitle:'Fahre in deinem Tempo',introText:'Finde ein Fahrrad, entdecke deine Station oder plane deine nächste Fahrt.',calculate:'Route berechnen',mapLabel:'LIVE-KARTE · A CORUÑA'},
 fr:{finderEyebrow:'BICICORUÑA À PORTÉE DE MAIN',nearestStation:'Station la plus proche',bikeTypeQuestion:'Quel type de vélo recherchez-vous ?',normalBike:'Vélo non électrique',electricBike:'Vélo électrique',nearestMe:'◎ Station la plus proche de moi',originLabel:'Point de départ',chooseStation:'Choisir une station',myLocation:'Ma position',manualOrigin:'D’où souhaitez-vous partir ?',search:'Rechercher',walkHint:'Si vous ne souhaitez pas utiliser le GPS, indiquez votre départ pour trouver la station la plus proche à pied.',destinationLabel:'Point d’arrivée',nearestDestination:'Station la plus proche de ma destination',destinationHint:'Saisissez un lieu pour trouver les stations proches avec des vélos disponibles.',introTitle:'Roulez à votre rythme',introText:'Trouvez un vélo, découvrez votre station ou préparez votre prochain trajet.',calculate:'Calculer l’itinéraire',mapLabel:'CARTE EN DIRECT · A CORUÑA'}
};
function setLanguage(lang){const t=I18N[lang]||I18N.es;document.documentElement.lang=lang==='de'?'de':lang;document.querySelectorAll('[data-i18n]').forEach(el=>{const key=el.dataset.i18n;if(t[key])el.textContent=t[key];});$('#origin').placeholder=({es:'Estación, calle o lugar…',gl:'Estación, rúa ou lugar…',en:'Station, street or place…',de:'Station, Straße oder Ort…',fr:'Station, rue ou lieu…'})[lang];$('#destination').placeholder=$('#origin').placeholder;$('#manualStationOrigin').placeholder=({es:'Escribe una dirección o lugar…',gl:'Escribe unha dirección ou lugar…',en:'Enter an address or place…',de:'Adresse oder Ort eingeben…',fr:'Saisissez une adresse ou un lieu…'})[lang];$('#stationDestination').placeholder=({es:'Ej. Marineda City, Riazor…',gl:'Ex. Marineda City, Riazor…',en:'E.g. Marineda City, Riazor…',de:'Z. B. Marineda City, Riazor…',fr:'Ex. Marineda City, Riazor…'})[lang];document.querySelectorAll('.lang-btn').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang));}
document.querySelectorAll('.lang-btn').forEach(b=>b.addEventListener('click',()=>setLanguage(b.dataset.lang)));
setLanguage('es');


map.on('popupopen',event=>{const root=event.popup.getElement();root?.querySelectorAll('[data-station-action]').forEach(button=>{button.addEventListener('click',()=>{const station=stations.find(x=>x.id===button.dataset.stationId);if(!station)return;const field=button.dataset.stationAction;$('#'+field).value=station.name;const point={lat:station.lat,lon:station.lon,label:station.name,station};if(field==='origin')originPoint=point;else destPoint=point;status(field==='origin'?`Salida establecida: ${station.name}.`:`Destino establecido: ${station.name}.`);map.closePopup();document.getElementById(field).scrollIntoView({behavior:'smooth',block:'center'});});});});

function coordsFromFeature(f){const p=f.properties||{};const c=f.geometry?.coordinates;return c&&c.length>=2?{lat:c[1],lon:c[0]}:null}
function bikeTypeSummary(s){
 const count=s.bikes, electric=s.ebikes;
 if(count==null)return 'Tipo de bicicleta: no disponible';
 if(electric==null)return 'Tipo de bicicleta: no especificado por el servicio';
 const normal=Math.max(0,count-electric), parts=[];
 if(normal>0)parts.push(`${normal} no eléctricas`);
 if(electric>0)parts.push(`${electric} eléctricas`);
 return parts.length?`Tipos disponibles: ${parts.join(' · ')}`:'Tipos disponibles: sin bicicletas';
}
function addStationMarkers(){stationLayer.clearLayers();stations.forEach(s=>{if(!Number.isFinite(s.lat)||!Number.isFinite(s.lon))return;const m=L.marker([s.lat,s.lon],{icon:L.divIcon({className:'',html:`<div class="station-marker ${s.bikes===0?'empty':''}"></div>`,iconSize:[14,14],iconAnchor:[7,7]})});m.bindPopup(`<div class="station-popup"><b>${esc(s.name)}</b><small>${s.bikes??'—'} bicicletas · ${s.docks??'—'} anclajes libres</small><small class="station-types">${esc(bikeTypeSummary(s))}</small><div class="station-actions"><button type="button" data-station-action="origin" data-station-id="${esc(s.id)}">Salir desde aquí</button><button type="button" data-station-action="destination" data-station-id="${esc(s.id)}">Destino</button></div></div>`);m.addTo(stationLayer);s.marker=m;});}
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

function pin(p,color){return L.circleMarker([p.lat,p.lon],{radius:8,color:'#fff',weight:3,fillColor:color,fillOpacity:1}).addTo(pointLayer);}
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
 $('#routeBtn').disabled=true;$('#routeBtn').textContent='Calculando…';status('Buscando los puntos y calculando la ruta ciclista…');$('#result').classList.add('hidden');routeLayer.clearLayers();pointLayer.clearLayers();
 try{const [o,d]=await Promise.all([a==='Mi ubicación'&&originPoint?originPoint:geocode(a),geocode(b)]);originPoint=o;destPoint=d;pin(o,'#168365');pin(d,'#d9a17c');
 const url=`https://routing.openstreetmap.de/routed-bike/route/v1/driving/${o.lon},${o.lat};${d.lon},${d.lat}?overview=full&geometries=geojson&steps=true`;
 const rr=await fetch(url);if(!rr.ok)throw Error('El servicio de rutas ciclistas no está disponible ahora. Inténtalo de nuevo más tarde.');const data=await rr.json();if(data.code!=='Ok'||!data.routes?.length)throw Error('No se ha encontrado una ruta en bicicleta entre esos puntos.');
 currentRoute=data.routes[0];const line=L.geoJSON(currentRoute.geometry,{style:{color:'#718f7d',weight:6,opacity:.92,lineCap:'round'}}).addTo(routeLayer);map.fitBounds(line.getBounds().pad(.13));
 const km=(currentRoute.distance/1000).toFixed(1),mins=Math.max(1,Math.round(currentRoute.duration/60));
 const googleUrl=`https://www.google.com/maps/dir/?api=1&origin=${o.lat},${o.lon}&destination=${d.lat},${d.lon}&travelmode=bicycling`;
 const appleUrl=`https://maps.apple.com/?saddr=${o.lat},${o.lon}&daddr=${d.lat},${d.lon}&dirflg=b`;
 $('#result').innerHTML=`<div class="result-main"><div><strong>${km} km</strong><span> · ${mins} min estimados</span></div><span>🚲</span></div><div class="result-detail"><span>Salida: ${esc(o.label?.split(',')[0]||a)}</span><span>Llegada: ${esc(d.label?.split(',')[0]||b)}</span></div><div class="status">Distancia y duración aproximadas del recorrido en bicicleta.</div><div class="gps-actions"><a class="gps-link" href="${googleUrl}" target="_blank" rel="noopener noreferrer">Enviar a Google Maps ↗</a><a class="gps-link secondary" href="${appleUrl}" target="_blank" rel="noopener noreferrer">Enviar a Apple Maps ↗</a></div>`;
 $('#result').classList.remove('hidden');status('Ruta calculada. Puedes enviarla a tu aplicación de mapas.');
 }catch(e){status(e.message||'Ha ocurrido un error al calcular la ruta.',true);}finally{$('#routeBtn').disabled=false;$('#routeBtn').innerHTML='Calcular ruta <span>→</span>';}}
$('#routeBtn').onclick=calculate;
Promise.allSettled([loadGBFS(),loadCycleways()]).then(results=>{const failures=results.filter(x=>x.status==='rejected');if(stations.length)status(`${stations.length} estaciones cargadas · red ciclable ${results[1].status==='fulfilled'?'disponible':'no disponible'}.`);else status('No se pudieron cargar las estaciones. Puedes probar direcciones igualmente.',true);if(failures.length)console.warn('Fallos de datos abiertos:',failures.map(x=>x.reason));});
// Apariencia: tema guardado localmente.
const themeButton=$('#themeToggle');
function applyTheme(mode){document.documentElement.dataset.theme=mode;const dark=mode==='dark';themeButton.textContent=dark?'☀':'☾';themeButton.title=dark?'Activar modo claro':'Activar modo oscuro';themeButton.setAttribute('aria-label',themeButton.title);const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#292d2b':'#f7f3ed';}
let savedTheme='light';try{savedTheme=localStorage.getItem('bicoruna-theme')||'light';}catch(e){}applyTheme(savedTheme);
themeButton.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme(next);try{localStorage.setItem('bicoruna-theme',next);}catch(e){}});
// Instalación PWA en Android: si Chrome ofrece el diálogo nativo, se utiliza.
let installPrompt=null;const installButton=$('#installApp');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;installButton.classList.add('install-ready');});
installButton.addEventListener('click',async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;return;}const msg='Para instalar BiciCoruña en Android: abre esta web en Chrome, toca ⋮ y elige «Instalar aplicación» o «Añadir a pantalla de inicio». La instalación crea una app desde la web. Un APK independiente requiere empaquetado y firma Android adicionales.';alert(msg);});
window.addEventListener('appinstalled',()=>{installButton.classList.remove('install-ready');installButton.innerHTML='✓ <span>Instalada</span>';});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(console.warn);

// Localizador de estaciones y autocompletado de lugares.
function distanceKm(a,b){const rad=x=>x*Math.PI/180;const dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon);const h=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));}
function selectedBikeTypes(){return{normal:$('#filterNormal').checked,electric:$('#filterElectric').checked};}
function stationAvailability(s,types){const normal=s.bikes==null?null:Math.max(0,s.bikes-(s.ebikes??0));const electric=s.ebikes;const labels=[];if(types.normal&&normal>0)labels.push(`${normal} normales`);if(types.electric&&electric>0)labels.push(`${electric} eléctricas`);return{normal,electric,labels,available:labels.length>0};}
function walkingRoute(from,to){
 const url=`https://routing.openstreetmap.de/routed-foot/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=false&steps=false`;
 return fetch(url,{headers:{'Accept':'application/json'}}).then(r=>{if(!r.ok)throw Error('Servicio de rutas a pie no disponible');return r.json();}).then(j=>{if(j.code!=='Ok'||!j.routes?.length)throw Error('No hay ruta peatonal disponible');return j.routes[0];});
}
function renderPlaceSuggestions(box,places,onChoose){if(!places.length){box.classList.add('hidden');box.innerHTML='';return;}box.innerHTML='<div class="place-choice-title">Selecciona el lugar correcto</div>'+places.map((p,i)=>`<button type="button" class="place-choice" data-place-index="${i}"><b>${esc(p.label.split(',').slice(0,2).join(', '))}</b><small>${esc(p.label)}</small></button>`).join('');box.classList.remove('hidden');box.querySelectorAll('[data-place-index]').forEach(el=>el.addEventListener('click',()=>onChoose(places[Number(el.dataset.placeIndex)])));}
function attachPlaceAutocomplete(input,box,onChoose){let timer=null,controller=null,seq=0;input.addEventListener('input',()=>{clearTimeout(timer);seq++;if(controller)controller.abort();const q=input.value.trim();if(q.length<3){box.classList.add('hidden');box.innerHTML='';return;}timer=setTimeout(async()=>{const request=seq;controller=new AbortController();try{const station=matchStation(q);let places;if(station){places=[{lat:station.lat,lon:station.lon,label:station.name,station}];}else{const query=/a coru|coruna|galicia/i.test(q)?q:`${q}, A Coruña, España`;const url=`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&addressdetails=1&countrycodes=es&viewbox=-8.58,43.46,-8.28,43.25&bounded=1&q=${encodeURIComponent(query)}`;const r=await fetch(url,{signal:controller.signal,headers:{Accept:'application/json'}});if(!r.ok)throw Error('No se pudo consultar el buscador de lugares');places=(await r.json()).map(x=>({lat:Number(x.lat),lon:Number(x.lon),label:x.display_name,kind:x.type}));}if(request!==seq)return;renderPlaceSuggestions(box,places,onChoose);}catch(e){if(e.name!=='AbortError'&&request===seq){box.innerHTML=`<p class="nearest-empty">${esc(e.message||'No se pudo buscar el lugar.')}</p>`;box.classList.remove('hidden');}}},500);});input.addEventListener('keydown',e=>{if(e.key==='Escape')box.classList.add('hidden');if(e.key==='Enter'){const first=box.querySelector('[data-place-index]');if(first){e.preventDefault();first.click();}}});}
async function nearestWalkStations(point,kind){
 const types=selectedBikeTypes();
 if(kind==='origin'&&!types.normal&&!types.electric)throw Error('Selecciona bicicleta normal, eléctrica o ambas.');
 if(!stations.length)throw Error('Las estaciones todavía se están cargando. Espera unos segundos.');
 let candidates=stations.filter(s=>!s.disabled&&Number.isFinite(s.lat)&&Number.isFinite(s.lon));
 if(kind==='origin')candidates=candidates.filter(s=>stationAvailability(s,types).available);
 else candidates=candidates.filter(s=>Number(s.docks)>0);
 candidates=candidates.map(s=>({...s,straight:distanceKm(point,{lat:s.lat,lon:s.lon})})).sort((a,b)=>a.straight-b.straight).slice(0,8);
 if(!candidates.length)throw Error(kind==='origin'?'No hay estaciones con bicicletas disponibles cerca.':'No hay estaciones con anclajes libres cerca del destino.');
 // Primero intentamos distancia real a pie. Si el servicio peatonal falla o bloquea
 // la petición, no dejamos al usuario sin resultados: estimamos con distancia geográfica.
 const ranked=await Promise.all(candidates.map(async s=>{try{const r=await walkingRoute(point,{lat:s.lat,lon:s.lon});return{...s,walkDistance:r.distance,walkDuration:r.duration,routeEstimated:false};}catch{return{...s,walkDistance:s.straight*1250,walkDuration:(s.straight*1.25/4.5)*3600,routeEstimated:true};}}));
 return ranked.sort((a,b)=>a.walkDistance-b.walkDistance).slice(0,3);
}
async function showWalkStationChoices(point,kind){
 const box=$('#nearestResults');box.classList.remove('hidden');box.innerHTML='<div class="nearest-title">Calculando las 3 estaciones más cercanas…</div>';
 pointLayer.clearLayers();
 try{
  const matches=await nearestWalkStations(point,kind);
  const title=kind==='origin'?'Elige una estación para salir':'Elige una estación para llegar';
  const estimateNote=matches.some(s=>s.routeEstimated)?'<p class="nearest-note">Distancias y tiempos aproximados en línea geográfica; el servicio de rutas a pie no ha respondido.</p>':'';
  box.innerHTML=`<div class="nearest-title">${title} · ${matches.length} opciones</div>`+matches.map((s,i)=>`<button type="button" class="nearest-item" data-near-station="${esc(s.id)}"><span><b>${i+1}. ${esc(s.name)}</b><small>🚶 ${Math.max(1,Math.round(s.walkDuration/60))} min andando aprox. · ${kind==='origin'?stationAvailability(s,selectedBikeTypes()).labels.join(' · '):`${s.docks} anclajes libres`}</small></span><span class="nearest-distance">${s.walkDistance<1000?Math.round(s.walkDistance)+' m':(s.walkDistance/1000).toFixed(1)+' km'}</span></button>`).join('')+estimateNote;
  box.querySelectorAll('[data-near-station]').forEach(el=>el.addEventListener('click',()=>{
   const s=stations.find(x=>x.id===el.dataset.nearStation);if(!s)return;
   const field=kind==='origin'?'origin':'destination';
   const stationPoint={lat:s.lat,lon:s.lon,label:s.name,station:s};
   $('#'+field).value=s.name;
   if(kind==='origin')originPoint=stationPoint;else destPoint=stationPoint;
   // La selección debe llevar el mapa a la estación elegida, no al comercio/calle buscado.
   pointLayer.clearLayers();map.setView([s.lat,s.lon],17);s.marker?.openPopup();
   status(`${kind==='origin'?'Punto de salida':'Punto de llegada'} establecido: ${s.name}.`);
   $('#'+field).scrollIntoView({behavior:'smooth',block:'center'});
  }));
  const bounds=L.latLngBounds(matches.map(s=>[s.lat,s.lon]));map.fitBounds(bounds.pad(.25),{maxZoom:16});
  status(matches.some(s=>s.routeEstimated)?'Estaciones encontradas. Las distancias son aproximadas.':'Estaciones ordenadas por recorrido a pie.');
 }catch(e){box.innerHTML=`<p class="nearest-empty">${esc(e.message||'No se pudieron calcular las estaciones.')}</p>`;status(e.message||'No se pudo completar la búsqueda.',true);}
}
$('#nearestMeBtn').addEventListener('click',()=>{if(!navigator.geolocation){status('Tu navegador no permite obtener la ubicación.',true);return;}$('#nearestMeBtn').disabled=true;$('#nearestMeBtn').textContent='Localizando…';status('Obteniendo tu ubicación…');navigator.geolocation.getCurrentPosition(async p=>{const point={lat:p.coords.latitude,lon:p.coords.longitude,label:'Mi ubicación'};await showWalkStationChoices(point,'origin');$('#nearestMeBtn').disabled=false;$('#nearestMeBtn').textContent='◎ Estación más cercana a mí';},()=>{status('No se pudo obtener tu ubicación. Permite el acceso a la ubicación en Safari.',true);$('#nearestMeBtn').disabled=false;$('#nearestMeBtn').textContent='◎ Estación más cercana a mí';},{enableHighAccuracy:true,timeout:12000});});
attachPlaceAutocomplete($('#manualStationOrigin'),$('#originPlaceChoices'),point=>showWalkStationChoices(point,'origin'));
attachPlaceAutocomplete($('#stationDestination'),$('#placeChoices'),point=>showWalkStationChoices(point,'destination'));
$('#nearestDestinationBtn').addEventListener('click',async()=>{const q=$('#stationDestination').value.trim();if(!q){status('Escribe primero tu destino.',true);return;}const station=matchStation(q);if(station){await showWalkStationChoices({lat:station.lat,lon:station.lon,label:station.name},'destination');return;}try{const places=await geocodeCandidates(q);renderPlaceSuggestions($('#placeChoices'),places,point=>showWalkStationChoices(point,'destination'));status('Selecciona el lugar correcto en las sugerencias.');}catch(e){status(e.message||'No se pudo localizar el destino.',true);}});
$('#stationDestination').addEventListener('keydown',e=>{if(e.key==='Enter'&&!$('#placeChoices').querySelector('[data-place-index]'))$('#nearestDestinationBtn').click();});
$('#manualStationSearch').addEventListener('click',async()=>{const q=$('#manualStationOrigin').value.trim();if(!q){status('Escribe desde dónde quieres salir.',true);return;}const station=matchStation(q);if(station){await showWalkStationChoices({lat:station.lat,lon:station.lon,label:station.name},'origin');return;}try{const places=await geocodeCandidates(q);renderPlaceSuggestions($('#originPlaceChoices'),places,point=>showWalkStationChoices(point,'origin'));status('Selecciona el lugar correcto en las sugerencias.');}catch(e){status(e.message||'No se pudo localizar el origen.',true);}});
$('#manualStationOrigin').addEventListener('keydown',e=>{if(e.key==='Enter'&&!$('#originPlaceChoices').querySelector('[data-place-index]'))$('#manualStationSearch').click();});
// Navegación inferior optimizada para móvil.
document.querySelectorAll('.mobile-nav [data-scroll]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.scroll)?.scrollIntoView({behavior:'smooth',block:'start'})));


