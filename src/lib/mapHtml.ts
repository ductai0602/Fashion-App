import { Store } from '../types';

export type MapStore = { id: string; name: string; address: string; lat: number; lng: number };

export const slimStores = (stores: Store[]): MapStore[] =>
  stores.map(({ id, name, address, lat, lng }) => ({ id, name, address, lat, lng }));

/**
 * Trang HTML chứa bản đồ Leaflet + OpenStreetMap. Dùng chung cho web (iframe) và mobile (WebView).
 * Giao tiếp: app gửi {type:'set', stores, selectedId}; bản đồ gửi lại {type:'select', id} khi bấm ghim.
 */
export function buildMapHtml(): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">
<style>
html,body,#map{height:100%;margin:0}
.pin{width:26px;height:26px;background:#F15E2C;border:3px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 6px rgba(0,0,0,.4)}
.pin.active{background:#d6232a;transform:rotate(-45deg) scale(1.25)}
.leaflet-popup-content{font:14px/1.4 sans-serif}
</style></head>
<body><div id="map"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
<script>
var map=L.map('map').setView([16.0,106.5],5);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);
var markers={};var group=L.featureGroup().addTo(map);
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function icon(active){return L.divIcon({className:'',html:'<div class="pin'+(active?' active':'')+'"></div>',iconSize:[26,26],iconAnchor:[13,31],popupAnchor:[0,-30]});}
function post(m){var s=JSON.stringify(m);if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(s);}else{window.parent.postMessage(s,'*');}}
function setStores(list,selectedId){
  group.clearLayers();markers={};
  list.forEach(function(s){
    var m=L.marker([s.lat,s.lng],{icon:icon(s.id===selectedId)}).addTo(group);
    m.bindPopup('<b>'+esc(s.name)+'</b><br>'+esc(s.address));
    m.on('click',function(){post({type:'select',id:s.id});});
    markers[s.id]=m;
  });
  if(selectedId&&markers[selectedId]){
    var sel=markers[selectedId];map.flyTo(sel.getLatLng(),16,{duration:0.8});sel.openPopup();
  }else if(list.length){
    map.fitBounds(group.getBounds().pad(0.2),{maxZoom:15,animate:true});
  }
}
function handle(d){if(d&&d.type==='set'){setStores(d.stores,d.selectedId);}}
window.addEventListener('message',function(e){try{handle(JSON.parse(e.data));}catch(err){}});
</script></body></html>`;
}
