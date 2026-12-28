"use strict";
/** Pure IPv4 calculations. Arithmetic avoids signed 32-bit bitwise overflow. */
function subnetPlan(input) {
  if (typeof input !== "string") throw new Error("Enter an IPv4 address and prefix, e.g. 192.168.10.34/27.");
  const matches = input.trim().match(/^(0|[1-9]\d{0,2})\.(0|[1-9]\d{0,2})\.(0|[1-9]\d{0,2})\.(0|[1-9]\d{0,2})\/(0|[1-9]\d?)$/);
  if (!matches) throw new Error("Use four decimal octets and a CIDR prefix, with no leading zeroes.");
  const octets = matches.slice(1,5).map(Number), prefix = Number(matches[5]);
  if (octets.some(x => x > 255) || prefix > 32) throw new Error("Octets must be 0–255; prefix must be 0–32.");
  const ip = octets.reduce((n,x) => n*256+x, 0);
  const size = 2 ** (32-prefix), network = Math.floor(ip/size)*size, last = network+size-1;
  const text = n => [24,16,8,0].map(shift=>Math.floor(n/2**shift)%256).join(".");
  const isStandard = prefix <= 30;
  // RFC 3021 reserves neither endpoint on /31 point-to-point IPv4 links.
  return {
    normalized: text(ip)+"/"+prefix,
    network: text(network)+"/"+prefix,
    mask: text(2**32-size),
    broadcast: isStandard ? text(last) : null,
    firstUsable: text(isStandard ? network+1 : network),
    lastUsable: text(isStandard ? last-1 : last),
    addresses: size,
    usable: isStandard ? size-2 : size,
    note: prefix===31 ? "/31: both endpoints are usable on point-to-point links." :
      prefix===32 ? "/32: one host route; no separate broadcast." :
      "Conventional subnet: network and broadcast addresses are excluded from host count."
  };
}
function mountPlanner(doc) {
  const form=doc.getElementById("subnet-form"),input=doc.getElementById("cidr"),
    message=doc.getElementById("message"),results=doc.getElementById("results");
  const outputs=["normalized","network","mask","broadcast","firstUsable","lastUsable","addresses","usable","note"];
  function calculate(){
    try {
      const result=subnetPlan(input.value);
      for(const key of outputs) doc.getElementById(key).textContent=result[key]===null?"Not applicable":String(result[key]);
      results.hidden=false;
      message.textContent="";
    } catch(error){
      for(const key of outputs) doc.getElementById(key).textContent="";
      results.hidden=true;
      message.textContent=error.message;
    }
  }
  form.addEventListener("submit", event=>{event.preventDefault();calculate();});
  calculate();
}
if(typeof module !== "undefined" && module.exports) module.exports={subnetPlan,mountPlanner};
if(typeof document !== "undefined") document.addEventListener("DOMContentLoaded",()=>mountPlanner(document));
