/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  "use strict";
  const M=window.ModernAdmin,$=M.$,key='modernadmin:artwork:'+M.base.pathname;
  const defaults={logo:true,characters:true,favicon:true,poster:'/images/modernadmin-kf-cover.bmp'};
  let settings={...defaults};try{Object.assign(settings,JSON.parse(localStorage.getItem(key)));}catch{}
  function path(value){const url=new URL(value,location.href);if(url.origin!==location.origin||!url.pathname.startsWith('/images/')||url.search||url.hash)throw Error('Choose an image under /images/ on this server. External images are not loaded.');return url.pathname;}
  const icon=document.createElement('link');icon.rel='icon';document.head.append(icon);
  const mark=document.querySelector('.brand-mark'),logo=$('game-logo'),poster=$('game-poster');
  logo.addEventListener('error',()=>{logo.hidden=true;mark.hidden=false;});
  poster.addEventListener('error',()=>{poster.hidden=true;});
  function apply(){
    let posterPath;try{posterPath=path(settings.poster);}catch{posterPath=defaults.poster;settings.poster=posterPath;}
    logo.hidden=!settings.logo;mark.hidden=!!settings.logo;
    if(settings.logo)logo.src='/images/modernadmin-kf-icon.bmp';else logo.removeAttribute('src');
    poster.hidden=!settings.characters;if(settings.characters)poster.src=posterPath;else poster.removeAttribute('src');
    if(settings.favicon)icon.href='/images/modernadmin-kf-icon.bmp';else icon.removeAttribute('href');
  }
  for(const name of ['logo','characters','favicon'])$('art-'+name).checked=!!settings[name];
  $('art-poster').value=settings.poster;
  $('artwork-form').addEventListener('submit',e=>{e.preventDefault();try{const posterPath=path($('art-poster').value);settings={poster:posterPath};for(const name of ['logo','characters','favicon'])settings[name]=$('art-'+name).checked;apply();try{localStorage.setItem(key,JSON.stringify(settings));M.notice('Artwork preferences saved on this browser. Missing images fall back to the plain layout.');}catch{M.notice('Artwork applied for this tab; browser storage is unavailable.');}}catch(error){M.notice(error.message,true);}});
  apply();
})();
