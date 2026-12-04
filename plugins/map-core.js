/* SPDX-License-Identifier: MIT — GNEW contributors */
(function(root){
"use strict";
const R=6371008.8, RAD=Math.PI/180, LIMIT=1500, MAX_BYTES=64*1024*1024, MAX_TILE=2*1024*1024;
function center(lon,lat){
 if(!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>84.9)throw Error("Invalid Web Mercator position");
 return [Math.round(lon*100)/100,Math.round(lat*100)/100];
}
function bounds(c){
 const [lon,lat]=center(...c),a=5000/R,dlat=a/RAD,dlon=Math.asin(Math.sin(a)/Math.cos(lat*RAD))/RAD;
 if(Math.abs(lat)+dlat>=85.05112878)throw Error("Region outside Web Mercator");
 return [lon-dlon,lat-dlat,lon+dlon,lat+dlat];
}
function circle(c){
 const [lon,lat]=center(...c),a=5000/R,phi=lat*RAD,points=[];
 for(let i=0;i<=96;i++){
  const t=(i%96)*2*Math.PI/96;
  const p=Math.asin(Math.sin(phi)*Math.cos(a)+Math.cos(phi)*Math.sin(a)*Math.cos(t));
  const l=Math.atan2(Math.sin(t)*Math.sin(a)*Math.cos(phi),Math.cos(a)-Math.sin(phi)*Math.sin(p));
  points.push([lon+l/RAD,p/RAD]);
 }
 return {type:"FeatureCollection",features:[
  {type:"Feature",properties:{kind:"region"},geometry:{type:"Polygon",coordinates:[points]}},
  {type:"Feature",properties:{kind:"center"},geometry:{type:"Point",coordinates:[lon,lat]}}
 ]};
}
function plan(c,min=10,max=15){
 if(!Number.isInteger(min)||!Number.isInteger(max)||min<0||max>15||min>max)throw Error("Invalid zoom range");
 c=center(...c);const b=bounds(c),tiles=[];let actualMax=min-1;
 for(let z=min;z<=max;z++){
  const n=2**z,y=lat=>Math.max(0,Math.min(n-1,Math.floor((1-Math.asinh(Math.tan(lat*RAD))/Math.PI)/2*n)));
  const x0=Math.floor((b[0]+180)/360*n),x1=Math.floor((b[2]+180)/360*n),y0=y(b[3]),y1=y(b[1]);
  if(tiles.length+(x1-x0+1)*(y1-y0+1)>LIMIT)break;
  const seen=new Set();
  for(let x=x0;x<=x1;x++)for(let yy=y0;yy<=y1;yy++){const k=[z,((x%n)+n)%n,yy].join("/");if(!seen.has(k)){seen.add(k);tiles.push(k)}}
  actualMax=z;
 }
 if(actualMax<min)throw Error("Region exceeds tile budget");
 return {center:c,bounds:b,min,max:actualMax,tiles};
}
function publicArchive(raw){const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password||u.search||u.hash||!u.pathname.toLowerCase().endsWith(".pmtiles"))throw Error("Use public HTTPS PMTiles without credentials");return u.href}
async function collect(p,read,{signal,progress=()=>{}}={}){
 let bytes=0,nonempty=0;const tiles=[];
 for(const k of p.tiles){if(signal?.aborted)throw Error("Cancelled");const v=await read(...k.split("/").map(Number),signal);if(signal?.aborted)throw Error("Cancelled");const data=v?.data??null;
 if(data!==null&&(!(data instanceof ArrayBuffer)||data.byteLength>MAX_TILE))throw Error("Invalid or oversized tile");
 bytes+=data?.byteLength??0;if(bytes>MAX_BYTES)throw Error("Region exceeds 64 MiB limit");if(data?.byteLength)nonempty++;tiles.push([k,data]);progress(tiles.length,p.tiles.length,bytes)}
 if(!nonempty)throw Error("Archive has no data in selected region");
 return {version:1,center:p.center,min:p.min,max:p.max,tiles,bytes,savedAt:new Date().toISOString()};
}
function validate(r){
 if(!r||r.version!==1||!Array.isArray(r.center)||r.center.length!==2||!Array.isArray(r.tiles))throw Error("Invalid cache");
 const p=plan(r.center,r.min,r.max);if(p.max!==r.max||p.tiles.length!==r.tiles.length)throw Error("Incomplete region");
 let bytes=0,nonempty=0;const map=new Map();
 for(let i=0;i<p.tiles.length;i++){const e=r.tiles[i];if(!Array.isArray(e)||e.length!==2||e[0]!==p.tiles[i])throw Error("Unexpected tile");const v=e[1];if(v!==null&&(!(v instanceof ArrayBuffer)||v.byteLength>MAX_TILE))throw Error("Invalid tile");bytes+=v?.byteLength??0;if(v?.byteLength)nonempty++;map.set(e[0],v)}
 if(!nonempty||bytes!==r.bytes||bytes>MAX_BYTES||!Number.isFinite(Date.parse(r.savedAt)))throw Error("Invalid cache size or date");
 return {plan:p,map};
}
const api={center,bounds,circle,plan,publicArchive,collect,validate,LIMIT,MAX_BYTES,MAX_TILE};if(typeof module==="object"&&module.exports)module.exports=api;else root.GnewMapCore=api;
})(globalThis);
