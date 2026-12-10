/* A single elapsed-time loop owns all dialogue reveals. */
window.createTreeTypewriter=function({reduced,hidden=()=>document.hidden}){
 const jobs=new Map();let frame=0,last=0;
 function stopFrame(){cancelAnimationFrame(frame);frame=0;last=0}
 function schedule(){if(!frame&&jobs.size&&!hidden()&&!reduced.matches)frame=requestAnimationFrame(tick)}
 function tick(now){frame=0;const delta=last?Math.min(now-last,100):0;last=now;if(hidden()){last=0;return}for(const [el,job]of jobs){job.elapsed+=delta;const n=Math.min(job.text.length,1+Math.floor(job.elapsed/24));el.textContent=job.text.slice(0,n);if(n===job.text.length)jobs.delete(el)}if(jobs.size)schedule();else last=0}
 function finish(){stopFrame();for(const [el,job]of jobs)el.textContent=job.text;jobs.clear()}
 return {
  write(el,text){jobs.delete(el);el.setAttribute('aria-label',text);el.setAttribute('aria-live','off');if(reduced.matches||!text){el.textContent=text;return}el.textContent=text.slice(0,1);jobs.set(el,{text,elapsed:0});schedule()},
  isActive(el){return jobs.has(el)},
  finish,
  pause:stopFrame,
  resume:schedule,
  clear(){stopFrame();jobs.clear()},
  get active(){return jobs.size>0}
 };
};
