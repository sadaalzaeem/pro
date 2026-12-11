/* PRO integration: select only after an explicit nexHEN launch link. */
(function(){
 if(location.hash!=='#nexhen')return;
 if(!/PlayStation 4/.test(navigator.userAgent))return;
 try{
  localStorage.setItem('sada-pro-webkitty:jailbreakFlavor','nexHEN');
  localStorage.setItem('sada-pro-webkitty:language','ar');
  localStorage.setItem('sada-pro-webkitty:autoJb','false');
  localStorage.setItem('sada-pro-webkitty:autoJbRetry','false');
  sessionStorage.setItem('sada-pro-webkitty:autoJb','false');
  sessionStorage.setItem('sada-pro-webkitty:autoJbRetry','false');
 }catch(e){}
})();
