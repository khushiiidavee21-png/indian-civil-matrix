(function(root){
'use strict';
function num(v,name,min=0,max=1e12,integer=false){if(v===null||v===undefined||String(v).trim()===''||!Number.isFinite(Number(v)))throw Error(name+' is required.');let n=Number(v);if(n<min||n>max||(integer&&!Number.isInteger(n)))throw Error(name+' must be '+(integer?'a whole number ':'')+'between '+min+' and '+max+'.');return n;}
function label(v,name){let t=String(v??'').trim();if(!t||t.length>100)throw Error(name+' is required (up to 100 characters).');return t;}
function bbs(rows,waste=0){if(!rows.length||rows.length>100)throw Error('Enter 1–100 bar marks.');waste=num(waste,'Allowance (%)',0,100);let names=new Set();const items=rows.map((r,i)=>{let mark=label(r.mark,'Bar mark '+(i+1));if(names.has(mark.toLowerCase()))throw Error('Duplicate bar mark: '+mark);names.add(mark.toLowerCase());let d=num(r.d,mark+' diameter (mm)',1,100),count=num(r.count,mark+' count',1,1000000,true),cut=num(r.cut,mark+' verified cutting length (mm)',1,100000),unit=Math.PI/4*(d/1000)**2*7850,length=count*cut/1000,kg=length*unit;return {mark,shape:label(r.shape,'Shape'),d,count,cut,unit,length,kg};});let total=items.reduce((a,r)=>a+r.kg,0);return {items,total,waste,allowance:total*waste/100,procurement:total*(1+waste/100)};}
function boq(rows){if(!rows.length||rows.length>100)throw Error('Enter 1–100 BOQ items.');let items=rows.map((r,i)=>{let item=label(r.item,'Item '+(i+1)),unit=label(r.unit,'Unit'),count=num(r.count,item+' multiplier',.000001),l=num(r.l,item+' dimension/quantity',.000001),w=1,h=1;if(unit==='m²'||unit==='m³')w=num(r.w,item+' width (m)',.000001);if(unit==='m³')h=num(r.h,item+' depth (m)',.000001);let gross=count*l*w*h,ded=num(r.ded,item+' deduction'),waste=num(r.waste,item+' allowance (%)',0,100),rate=num(r.rate,item+' rate (INR)'),net=gross-ded;if(net<0)throw Error(item+': deduction cannot exceed gross quantity.');let priced=net*(1+waste/100);return {item,unit,count,l,w,h,gross,ded,net,waste,priced,rate,amount:priced*rate};});return {items,total:items.reduce((a,r)=>a+r.amount,0)};}
function loads(v){let D=num(v.D,'Dead action',-1e12),L=num(v.L,'Imposed action',-1e12),P=num(v.P,'Lateral case A',-1e12),N=num(v.N,'Lateral case B',-1e12),kind=v.kind==='EL'?'EL':'WL',rows=[];
function add(state,name,a,b,c,x=0,direction='—'){let value=a*D+b*L+c*x;rows.push({state,name,direction,a,b,c,x,value});}
add('ULS','1.5(DL + IL)',1.5,1.5,0);
add('SLS','DL + IL',1,1,0);
for(let [x,direction] of [[P,'A'],[N,'B']]){
add('ULS','1.5(DL + '+kind+')',1.5,0,1.5,x,direction);
add('ULS','0.9DL + 1.5'+kind,0.9,0,1.5,x,direction);
add('ULS','1.2(DL + IL + '+kind+')',1.2,1.2,1.2,x,direction);
add('SLS','DL + '+kind,1,0,1,x,direction);
add('SLS','DL + 0.8IL + 0.8'+kind,1,.8,.8,x,direction);
}
let envelopes={};for(let state of ['ULS','SLS']){let p=rows.filter(r=>r.state===state);envelopes[state]={min:p.reduce((a,b)=>b.value<a.value?b:a),max:p.reduce((a,b)=>b.value>a.value?b:a)};}return {D,L,P,N,kind,rows,envelopes};}
const api={bbs,boq,loads};if(typeof module==='object')module.exports=api;else root.ICMPractice=api;
})(typeof window==='object'?window:globalThis);
