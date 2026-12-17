/* Episode 1 menu bridge. Navigation reloads the page, so episodes share no live state. */
(() => {
 let confirm, picker, focusBefore;
 const pause=()=>window.dispatchEvent(new Event('blur'));
 const resume=()=>window.dispatchEvent(new Event('focus'));
 function returnToEpisodes(){
  if(!document.querySelector('#endscreen').hidden){location.href='./index.html';return;}
  focusBefore=document.activeElement;pause();confirm.showModal();confirm.querySelector('[data-stay]').focus();
 }
 // Install before Episode 1's click-to-dismiss capture handler.
 document.addEventListener('click',event=>{
  if(!event.target.closest('[data-episode-menu],[data-stay],[data-return],[data-start-one]'))return;
  event.preventDefault();event.stopImmediatePropagation();
  if(event.target.closest('[data-episode-menu]'))returnToEpisodes();
  if(event.target.closest('[data-stay]')){confirm.close();resume();focusBefore?.focus();}
  if(event.target.closest('[data-return]'))location.href='./index.html';
  if(event.target.closest('[data-start-one]')){picker.close();document.querySelector('#startgame').click();resume();}
 },true);
 document.addEventListener('DOMContentLoaded',()=>{
  picker=document.createElement('dialog');picker.id='episode-picker';picker.setAttribute('aria-labelledby','picker-title');
  picker.innerHTML='<p class="picker-series">Desiree &amp; the Usual Suspects</p><h2 id="picker-title">Choose a Mystery</h2><div class="episode-cards"><button data-start-one><canvas id="ornament-card" width="240" height="140" role="img" aria-label="A glittery gold Christmas ornament"></canvas><small>Episode 1</small><strong>A Very Merry Cat-astrophe</strong><em>A treasured ornament. Three suspicious pets.</em></button><a href="./episode-2.html"><canvas id="turkey-card" width="240" height="140" role="img" aria-label="A midnight turkey snack with Jose’s fork"></canvas><small>Episode 2</small><strong>The Case of the Midnight Snack</strong><em>Missing leftovers. Very full suspects.</em></a></div>';
  picker.addEventListener('cancel',e=>e.preventDefault());document.body.append(picker);
  TreeArt(document.querySelector('#ornament-card'),'escape');
  SnackArt(document.querySelector('#turkey-card'),{fridgeOpen:true},{event:0,progress:.4,reduced:true});
  confirm=document.createElement('dialog');confirm.className='episode-confirm';confirm.setAttribute('aria-labelledby','episode-return-title');
  confirm.innerHTML='<h2 id="episode-return-title">Return to episode selection?</h2><p>This mystery will start over when you play it again.</p><div><button data-stay>Keep playing</button><button data-return>Return to episodes</button></div>';
  confirm.addEventListener('cancel',e=>{e.preventDefault();confirm.close();resume();focusBefore?.focus();});document.body.append(confirm);
  for(const parent of [document.querySelector('.toolbar'),document.querySelector('#detail'),document.querySelector('#inventory'),document.querySelector('.end-actions')]){
   const b=document.createElement('button');b.textContent='Choose Episode';b.dataset.episodeMenu='';parent.append(b);
  }
  document.querySelector('#episodecoming').textContent='Episode 2: The Case of the Midnight Snack';
  const link=document.createElement('a');link.href='./episode-2.html';link.textContent='Play Episode 2';link.className='episode-next';document.querySelector('.end-actions').append(link);
  if(new URLSearchParams(location.search).get('episode')!=='1')picker.showModal();
 });
})();
