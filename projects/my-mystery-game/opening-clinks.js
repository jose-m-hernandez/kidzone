/* One media player and one cancellable gap between clink pairs. */
globalThis.createOpeningClinks=function({media,canPlay,caption,schedule=setTimeout,unschedule=clearTimeout,onError=()=>{}}){
 let active=false,timer=null,generation=0;
 function stop(){active=false;generation++;if(timer!==null)unschedule(timer);timer=null;media.pause();media.currentTime=0;caption(false)}
 function play(){if(!active||!canPlay()){stop();return}const current=generation;media.currentTime=0;media.volume=.8;media.play().catch(error=>{if(current===generation&&error.name!=='AbortError'){stop();onError()}})}
 media.addEventListener('playing',()=>{if(active&&canPlay())caption(true);else stop()});
 media.addEventListener('pause',()=>caption(false));
 media.addEventListener('ended',()=>{caption(false);if(active&&canPlay())timer=schedule(()=>{timer=null;play()},1800);else stop()});
 return {start(){if(active||!canPlay())return;active=true;generation++;play()},stop,get active(){return active}};
};
