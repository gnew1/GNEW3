/* SPDX-License-Identifier: MIT — GNEW contributors
 * Portable synthetic chat, mail and wallet model. No network, keys or host authority.
 * The application supplies persistence and explicit confirmation.
 */
(function(root){
"use strict";
const text=(x,max)=>String(x??"").trim().slice(0,max), uid=()=>globalThis.crypto?.randomUUID?.()??'demo-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const iso=()=>new Date().toISOString();
function seed(){return {version:1,chats:[{id:'chat0',channel:'person:clara',from:'Clara · ficticia',body:'¡Hola! ¿Te gustaría colaborar con nuestra comunidad?',date:'2026-11-25T10:00:00Z'},{id:'chat1',channel:'guild:g1',from:'Bruno · ficticio',body:'Tenemos una reunión de coordinación por preparar.',date:'2026-11-25T11:00:00Z'}],mail:[{id:'mail1',box:'inbox',person:'clara',subject:'Bienvenida a GNEW',body:'Explora el gremio, los proyectos y las oportunidades de colaboración.',date:'2026-11-25T09:00:00Z',read:false},{id:'mail2',box:'inbox',person:'ines',subject:'Revisión de una propuesta',body:'Podemos ensayar el recorrido de aceptación, evidencia y revisión.',date:'2026-11-26T14:00:00Z',read:false}],transfers:[],activeChannel:'person:clara',mailBox:'inbox'}}
function migrate(p){const a=seed();if(!p||p.version!==1)return a;for(const k of ['chats','mail','transfers'])if(Array.isArray(p[k]))a[k]=p[k];if(typeof p.activeChannel==='string')a.activeChannel=p.activeChannel;if(['inbox','sent'].includes(p.mailBox))a.mailBox=p.mailBox;return a}
function channel(profile,k){const m=/^(person|guild):([a-zA-Z0-9_-]+)$/.exec(k);if(!m)return null;const item=(m[1]==='person'?profile.people:profile.guilds).find(x=>x.id===m[2]);return item?{type:m[1],item}:null}
function chat(profile,k,alias,body){const c=channel(profile,k);body=text(body,1000);if(!c||!body)return false;const npc=c.type==='person'?c.item:profile.people.find(p=>p.guildIds?.includes(c.item.id));const answer=npc?'Gracias por escribir. Mi especialidad es '+npc.skill+'. Podemos concretar una tarea o preparar una reunión.':'Gracias por participar. Podemos concretar la siguiente acción de prueba.';profile.plugins.chats.push({id:uid(),channel:k,from:text(alias,40)+' · tú',body,date:iso()},{id:uid(),channel:k,from:(npc?.name??c.item.title)+' · respuesta simulada',body:answer,date:iso()});return true}
function mail(profile,person,subject,body){subject=text(subject,160);body=text(body,2000);const npc=profile.people.find(p=>p.id===person);if(!npc||!subject||!body)return false;const id=uid();profile.plugins.mail.push({id,box:'sent',person,subject,body,date:iso(),read:true},{id:uid(),box:'inbox',person,subject:'Re: '+subject,body:'Acuse de recibo simulado de '+npc.name+'. He recibido tu mensaje de prueba. Puedes continuar la conversación o preparar un acuerdo.',date:iso(),read:false,replyTo:id});return true}
function readMail(profile,id){const m=profile.plugins.mail.find(x=>x.id===id);if(!m)return null;m.read=true;return m}
function balance(profile){return profile.ledger.reduce((n,x)=>n+(Number.isSafeInteger(x.amount)?x.amount:0),0)}
function transfer(profile,person,amount,note){const npc=profile.people.find(x=>x.id===person);const n=Number(amount);if(!npc||!Number.isSafeInteger(n)||n<=0||n>balance(profile))return false;const id=uid();profile.ledger.unshift({id,title:'Transferencia DEMO a '+npc.name,amount:-n});profile.plugins.transfers.unshift({id,person,amount:n,note:text(note,160),date:iso(),direction:'sent'});return true}
root.GNEW_DEMO_PLUGINS=Object.freeze({version:'1.0.0',seed,migrate,channel,chat,mail,readMail,balance,transfer});
})(globalThis);
