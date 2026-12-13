(function (root) {
 'use strict';
 // Reuse the firmware records and the routing policy from the last working PRO.
 function options(ua) {
  var core=root.SadaCore, records=root.SADA_COMPATIBILITY.records, device=core.detect(ua);
  var claims=core.claims(device,records), gamer=core.trialRoutes(device,records);
  var webkitty=claims.some(function (r) { return r.project==='WebKitty'; });
  var nexhen=claims.some(function (r) { return r.project==='nexHEN'; });
  var href=gamer.length?'https://sadaalzaeem.github.io/sada-host/'+gamer[0].path:null;
  var automatic=core.eligible(device,records).length>0 ||
   device.family==='PS4'&&['10.50','12.52','13.04'].indexOf(device.firmware)!==-1;
  return {device:device,gamer:href,webkitty:webkitty?'webkitty/':null,
   nexhen:webkitty&&nexhen?'webkitty/#nexhen':null,
   automatic:automatic?href:null,claims:claims};
 }
 root.SadaLaunch={options:options};
})(this);
