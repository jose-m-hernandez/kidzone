/* Pure rules, shared by the offline game and its Node tests. */
(function(root) {
  const order = ['paws', 'nose', 'gown', 'escape'];
  const routes = {bedroom:['bathroom'], bathroom:['bedroom','kitchen'], kitchen:['bathroom','living'], living:['kitchen']};
  function fresh() { return {room:'bedroom',phase:'opening',hasLeftBed:false,restingBed:false,bathroomVisited:false,bathroomReactionDone:false,bathroomLaughDone:false,ornamentSeen:false,tippieArrived:false,found:[],cards:[],replay:0,jokedRooms:[],toldJokes:[]}; }
  function collect(state,id) {
    if(state.phase!=='explore'||!order.includes(id)||state.found.includes(id)||(id==='nose'&&!state.ornamentSeen)) return false;
    if(id==='escape')noticeOrnament(state);state.found.push(id); state.cards.push(id); return true;
  }
  function noticeOrnament(state){if(state.phase!=='explore'||state.room!=='bathroom')return false;state.ornamentSeen=true;return true;}
  function ready(state) {return order.every(id=>state.found.includes(id));}
  function solved(cards) {return cards.length===order.length && order.every((id,i)=>cards[i]===id);}
  function hint(cards) {return order.find((id,i)=>cards[i]!==id)||null;}
  function move(cards,from,to) {if(from<0||to<0||from>=cards.length||to>=cards.length)return;const [card]=cards.splice(from,1);cards.splice(to,0,card);}
  function availableJokes(state,count){return Array.from({length:count},(_,i)=>i).filter(i=>!state.toldJokes.includes(i));}
  function rememberJoke(state,room,id,automatic){
    if(state.toldJokes.includes(id)||(automatic&&state.jokedRooms.includes(room)))return false;
    state.toldJokes.push(id);if(automatic)state.jokedRooms.push(room);return true;
  }
  root.TreeRules={order,routes,fresh,collect,ready,solved,hint,move,noticeOrnament,availableJokes,rememberJoke};
})(globalThis);
