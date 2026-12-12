/* Pure rules, shared by the offline game and its Node tests. */
(function(root) {
  const order = ['paws', 'nose', 'gown', 'escape'];
  const routes = {bedroom:['bathroom'], bathroom:['bedroom','kitchen'], kitchen:['bathroom','living'], living:['kitchen']};
  function fresh() { return {room:'bedroom',phase:'opening',found:[],cards:[],replay:0}; }
  function collect(state,id) {
    if(state.phase!=='explore'||!order.includes(id)||state.found.includes(id)) return false;
    state.found.push(id); state.cards.push(id); return true;
  }
  function ready(state) {return order.every(id=>state.found.includes(id));}
  function solved(cards) {return cards.length===order.length && order.every((id,i)=>cards[i]===id);}
  function hint(cards) {return order.find((id,i)=>cards[i]!==id)||null;}
  function move(cards,from,to) {if(from<0||to<0||from>=cards.length||to>=cards.length)return;const [card]=cards.splice(from,1);cards.splice(to,0,card);}
  root.TreeRules={order,routes,fresh,collect,ready,solved,hint,move};
})(globalThis);
