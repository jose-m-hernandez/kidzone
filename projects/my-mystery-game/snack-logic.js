/* Episode 2 rules: no browser, audio, or rendering dependencies. */
(function(root) {
  const order = ['fork', 'max', 'arlo', 'tippie'];
  const routes = {bedroom:['bathroom','kitchen'], bathroom:['bedroom','kitchen'], kitchen:['bedroom','bathroom','living'], living:['kitchen']};
  function fresh() { return {room:'bedroom', phase:'sleeping', found:[], cards:[], jokes:[], fridgeOpen:true, tippieGone:false, peeked:false, hasLeftBed:false, buffetSeen:false, crumbHidden:false, photoStraight:false, guardCushion:false, pawOffered:false, pillowSeen:false}; }
  function collect(s, id) {
    if(s.phase !== 'explore' || !order.includes(id) || s.found.includes(id)) return false;
    if(id === 'tippie' ? s.room !== 'living' || !s.tippieGone || !s.peeked : s.room !== 'kitchen') return false;
    s.found.push(id); s.cards.push(id); return true;
  }
  function ready(s) {return order.every(id => s.found.includes(id));}
  function solved(cards) {return cards.length === 4 && order.every((id,i) => cards[i] === id);}
  function move(cards, from, to) {if(from < 0 || to < 0 || from >= cards.length || to >= cards.length) return; cards.splice(to, 0, cards.splice(from, 1)[0]);}
  root.SnackRules = {order, routes, fresh, collect, ready, solved, move};
})(globalThis);
