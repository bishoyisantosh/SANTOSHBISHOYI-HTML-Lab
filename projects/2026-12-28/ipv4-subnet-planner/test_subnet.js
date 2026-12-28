"use strict";
const assert=require("node:assert/strict");
const {subnetPlan,mountPlanner}=require("./subnet.js");
const cases=[];
const test=(name,fn)=>cases.push([name,fn]);
test("ordinary /27",()=>{const r=subnetPlan("192.168.10.34/27");assert.equal(r.network,"192.168.10.32/27");assert.equal(r.mask,"255.255.255.224");assert.equal(r.broadcast,"192.168.10.63");assert.equal(r.firstUsable,"192.168.10.33");assert.equal(r.lastUsable,"192.168.10.62");assert.equal(r.usable,30);});
test("/24",()=>{const r=subnetPlan("10.0.0.255/24");assert.equal(r.network,"10.0.0.0/24");assert.equal(r.broadcast,"10.0.0.255");assert.equal(r.usable,254);});
test("/0 and unsigned upper range",()=>{const r=subnetPlan("255.255.255.255/0");assert.equal(r.network,"0.0.0.0/0");assert.equal(r.broadcast,"255.255.255.255");assert.equal(r.mask,"0.0.0.0");assert.equal(r.addresses,4294967296);assert.equal(r.usable,4294967294);});
test("/30 gives two usable addresses",()=>{const r=subnetPlan("172.16.0.7/30");assert.equal(r.firstUsable,"172.16.0.5");assert.equal(r.lastUsable,"172.16.0.6");assert.equal(r.usable,2);});
test("/31 point-to-point",()=>{const r=subnetPlan("10.0.0.5/31");assert.equal(r.network,"10.0.0.4/31");assert.equal(r.broadcast,null);assert.equal(r.firstUsable,"10.0.0.4");assert.equal(r.lastUsable,"10.0.0.5");assert.equal(r.usable,2);});
test("/32 host route",()=>{const r=subnetPlan("203.0.113.9/32");assert.equal(r.broadcast,null);assert.equal(r.mask,"255.255.255.255");assert.equal(r.firstUsable,r.lastUsable);assert.equal(r.usable,1);});
test("/1 high bit",()=>assert.equal(subnetPlan("200.2.3.4/1").network,"128.0.0.0/1"));
test("trim outer spaces",()=>assert.equal(subnetPlan("  127.0.0.1/8 ").normalized,"127.0.0.1/8"));
for(const v of ["256.0.0.1/8","1.2.3.4/33","1.2.3.4","1.2.3/24","01.2.3.4/24","1.2.3.4/024","1.2.3.4/-1","1.2.3.4/8.5","::1/32","",null])test("reject "+JSON.stringify(v),()=>assert.throws(()=>subnetPlan(v),Error));
test("all 33 masks preserve prefix boundaries for deterministic IPs",()=>{
 const first=[0,1,127,128,200,255];
 for(let p=0;p<=32;p++) for(const octet of first){
  const ip=octet+".255.13.29",r=subnetPlan(ip+"/"+p);
  assert.equal(r.addresses,2**(32-p));
  const number=s=>s.split(".").reduce((n,x)=>n*256+Number(x),0);
  const net=number(r.network.split("/")[0]);
  assert.equal(net%r.addresses,0);
  assert.ok(number(ip)>=net && number(ip)<net+r.addresses);
  assert.equal(number(r.mask),2**32-r.addresses);
 }
});
test("form update, invalid-input hiding and recovery",()=>{
 const elements=new Map();const doc={getElementById(id){if(!elements.has(id))elements.set(id,{textContent:"",hidden:true,addEventListener(type,fn){this[type]=fn;}});return elements.get(id);}};
 doc.getElementById("cidr").value="192.168.1.34/27";
 mountPlanner(doc);
 assert.equal(doc.getElementById("network").textContent,"192.168.1.32/27");
 assert.equal(doc.getElementById("results").hidden,false);
 let prevent=0;
 const submit=()=>doc.getElementById("subnet-form").submit({preventDefault(){prevent++;}});
 doc.getElementById("cidr").value="bad";submit();
 assert.equal(doc.getElementById("results").hidden,true);
 assert.equal(doc.getElementById("network").textContent,"");
 assert.ok(doc.getElementById("message").textContent);
 doc.getElementById("cidr").value="10.0.0.1/31";submit();
 assert.equal(doc.getElementById("broadcast").textContent,"Not applicable");
 assert.equal(doc.getElementById("results").hidden,false);
 assert.equal(doc.getElementById("message").textContent,"");
 assert.equal(prevent,2);
});
let failed=0;
for(const [n,fn] of cases){try{fn();console.log("PASS",n);}catch(e){failed++;console.error("FAIL",n,e.message);}}
console.log(cases.length-failed+"/"+cases.length+" tests passed");
if(failed)process.exitCode=1;
