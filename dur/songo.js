// ══════════════════════════════════════════
//  MOTEUR SONGO partagé (client + IA)
// ══════════════════════════════════════════

const CYCLE = [];
for (let i=0;i<7;i++) CYCLE.push({player:'north',pitIndex:i});
for (let i=6;i>=0;i--) CYCLE.push({player:'south',pitIndex:i});

function other(p){ return p==='north'?'south':'north'; }
function samePos(a,b){ return a.player===b.player&&a.pitIndex===b.pitIndex; }
function sum(arr){ return arr.reduce((t,v)=>t+v,0); }
function cycleIdx(pos){ return CYCLE.findIndex(c=>samePos(c,pos)); }
function nextPositionsAfter(source){
  const start=cycleIdx(source),result=[];
  for(let s=1;s<=13;s++) result.push(CYCLE[(start+s)%14]);
  return result;
}
function attackPit(p){ return p==='north'?{player:'north',pitIndex:6}:{player:'south',pitIndex:0}; }
function opponentFirstPit(p){ return p==='north'?{player:'south',pitIndex:6}:{player:'north',pitIndex:0}; }
function opponentPath(p){
  return p==='north'
    ?[{player:'south',pitIndex:6},{player:'south',pitIndex:5},{player:'south',pitIndex:4},{player:'south',pitIndex:3},{player:'south',pitIndex:2},{player:'south',pitIndex:1},{player:'south',pitIndex:0}]
    :[{player:'north',pitIndex:0},{player:'north',pitIndex:1},{player:'north',pitIndex:2},{player:'north',pitIndex:3},{player:'north',pitIndex:4},{player:'north',pitIndex:5},{player:'north',pitIndex:6}];
}
function cloneState(s){
  return{board:{north:[...s.board.north],south:[...s.board.south]},
    scores:{north:s.scores.north,south:s.scores.south},
    currentPlayer:s.currentPlayer,status:s.status,winner:s.winner,reason:s.reason,moveNumber:s.moveNumber};
}
function boardSeeds(s){ return sum(s.board.north)+sum(s.board.south); }

function sow(state,player,pitIndex){
  const seeds=state.board[player][pitIndex];
  if(seeds<=0) throw new Error('Case vide');
  return seeds<=13?sowNormal(state,player,pitIndex):sowGranary(state,player,pitIndex);
}
function sowNormal(state,player,pitIndex){
  const seeds=state.board[player][pitIndex],source={player,pitIndex};
  state.board[player][pitIndex]=0;
  const path=nextPositionsAfter(source),visited=[];
  for(let i=0;i<seeds;i++){state.board[path[i].player][path[i].pitIndex]++;visited.push(path[i]);}
  return{visited,lastPosition:visited[visited.length-1],specialCapture:0};
}
function sowGranary(state,player,pitIndex){
  const seeds=state.board[player][pitIndex],source={player,pitIndex};
  let remaining=seeds,specialCapture=0;
  state.board[player][pitIndex]=0;
  const visited=[];
  for(const pos of nextPositionsAfter(source)){state.board[pos.player][pos.pitIndex]++;visited.push(pos);remaining--;}
  const path=opponentPath(player);
  for(let i=0;i<remaining;i++){
    const pos=path[i%path.length],isLast=i===remaining-1,isProt=samePos(pos,opponentFirstPit(player));
    if(isLast&&isProt){specialCapture++;visited.push(pos);continue;}
    state.board[pos.player][pos.pitIndex]++;visited.push(pos);
  }
  return{visited,lastPosition:visited[visited.length-1],specialCapture};
}
function isCaptureVal(n){ return n===2||n===3||n===4; }
function canStartCapture(state,player,last){
  if(last.player===player) return false;
  if(samePos(last,opponentFirstPit(player))) return false;
  return isCaptureVal(state.board[last.player][last.pitIndex]);
}
function captureChain(state,player,last){
  const path=opponentPath(player),lastIdx=path.findIndex(p=>samePos(p,last));
  if(lastIdx<0) return[];
  const captured=[];
  for(let i=lastIdx;i>=0;i--){
    const pos=path[i],cnt=state.board[pos.player][pos.pitIndex];
    if(!isCaptureVal(cnt)) break;
    captured.push({player:pos.player,pitIndex:pos.pitIndex,seeds:cnt});
  }
  return captured;
}
function wouldEmpty(state,player,capList){
  const opp=other(player),rem=[...state.board[opp]];
  for(const c of capList) rem[c.pitIndex]-=c.seeds;
  return sum(rem)===0;
}
function applyCapture(state,player,capList){
  if(!capList.length) return 0;
  if(wouldEmpty(state,player,capList)) return 0;
  let total=0;
  for(const c of capList){state.board[c.player][c.pitIndex]-=c.seeds;total+=c.seeds;}
  state.scores[player]+=total; return total;
}
function resolveCaptures(state,player,sowResult){
  if(sowResult.specialCapture>0){state.scores[player]+=sowResult.specialCapture;return sowResult.specialCapture;}
  const last=sowResult.lastPosition;
  if(!canStartCapture(state,player,last)) return 0;
  const chain=captureChain(state,player,last);
  return applyCapture(state,player,chain);
}
function isAttackMove(player,pitIndex){ return samePos(attackPit(player),{player,pitIndex}); }
function wouldCapture(state,player,pitIndex){
  const sim=cloneState(state),sowing=sow(sim,player,pitIndex);
  if(sowing.specialCapture>0) return true;
  return canStartCapture(sim,player,sowing.lastPosition);
}
function isForbidden(state,player,pitIndex){
  if(!isAttackMove(player,pitIndex)) return false;
  const s=state.board[player][pitIndex];
  if(s===1) return true;
  if(s===2) return!wouldCapture(state,player,pitIndex);
  return false;
}
function ownMoves(state,player){
  const moves=[];
  for(let i=0;i<7;i++) if(state.board[player][i]>0) moves.push({player,pitIndex:i});
  return moves;
}
function delivered(state,player,pitIndex){
  const sim=cloneState(state),before=sum(sim.board[other(player)]);
  sow(sim,player,pitIndex);
  return sum(sim.board[other(player)])-before;
}
function solidarityMoves(state,player){
  const cands=ownMoves(state,player).filter(m=>!isForbidden(state,player,m.pitIndex));
  const enriched=cands.map(m=>({...m,del:delivered(state,player,m.pitIndex)}));
  const seven=enriched.filter(m=>m.del>=7);
  if(seven.length) return seven;
  const pos=enriched.filter(m=>m.del>0);
  if(pos.length){const mx=Math.max(...pos.map(m=>m.del));return pos.filter(m=>m.del===mx);}
  const forced=ownMoves(state,player).filter(m=>isAttackMove(player,m.pitIndex)&&[1,2].includes(state.board[player][m.pitIndex]));
  return forced.map(m=>({...m,forcedDonation:true}));
}
function getLegal(state){
  if(state.status!=='playing') return[];
  const p=state.currentPlayer;
  if(sum(state.board[other(p)])===0) return solidarityMoves(state,p);
  return ownMoves(state,p).filter(m=>!isForbidden(state,p,m.pitIndex));
}
function collectRemaining(state){
  state.scores.north+=sum(state.board.north);state.scores.south+=sum(state.board.south);
  state.board.north=[0,0,0,0,0,0,0];state.board.south=[0,0,0,0,0,0,0];
}
function computeWinner(state){
  if(state.scores.north>=40) return'north';if(state.scores.south>=40) return'south';
  if(state.scores.north>state.scores.south) return'north';if(state.scores.south>state.scores.north) return'south';
  return'draw';
}
function checkEnd(state){
  if(state.scores.north>=40||state.scores.south>=40){state.status='ended';state.reason='score_40';state.winner=computeWinner(state);return;}
  if(boardSeeds(state)<10){collectRemaining(state);state.status='ended';state.reason='low_board';state.winner=computeWinner(state);}
}
function applyMove(state,player,pitIndex){
  const legal=getLegal(state),lm=legal.find(m=>m.player===player&&m.pitIndex===pitIndex);
  if(!lm) return false;
  if(lm.forcedDonation){const seeds=state.board[player][pitIndex];state.board[player][pitIndex]=0;state.scores[other(player)]+=seeds;}
  else{const sowResult=sow(state,player,pitIndex);resolveCaptures(state,player,sowResult);}
  state.moveNumber++;checkEnd(state);
  if(state.status==='playing'){
    state.currentPlayer=other(player);
    const nextLegal=getLegal(state);
    if(!nextLegal.length){collectRemaining(state);state.status='ended';state.reason='no_move';state.winner=computeWinner(state);}
  }
  return true;
}

// ══════════════════════════════════════════
//  IA MINIMAX (profondeur 4)
// ══════════════════════════════════════════

function evalState(state, aiPlayer){
  if(state.status==='ended'){
    if(state.winner===aiPlayer) return 10000;
    if(state.winner===other(aiPlayer)) return -10000;
    return 0;
  }
  const myScore   = state.scores[aiPlayer];
  const oppScore  = state.scores[other(aiPlayer)];
  const mySeeds   = sum(state.board[aiPlayer]);
  const oppSeeds  = sum(state.board[other(aiPlayer)]);
  // Avantage score + contrôle des graines
  return (myScore - oppScore)*10 + (mySeeds - oppSeeds)*0.5;
}

function minimax(state, depth, alpha, beta, maximizing, aiPlayer){
  if(depth===0 || state.status!=='playing') return evalState(state, aiPlayer);
  const legal=getLegal(state);
  if(!legal.length) return evalState(state, aiPlayer);

  if(maximizing){
    let best=-Infinity;
    for(const m of legal){
      const sim=cloneState(state);
      applyMove(sim,m.player,m.pitIndex);
      const val=minimax(sim,depth-1,alpha,beta,false,aiPlayer);
      best=Math.max(best,val); alpha=Math.max(alpha,val);
      if(beta<=alpha) break;
    }
    return best;
  } else {
    let best=Infinity;
    for(const m of legal){
      const sim=cloneState(state);
      applyMove(sim,m.player,m.pitIndex);
      const val=minimax(sim,depth-1,alpha,beta,true,aiPlayer);
      best=Math.min(best,val); beta=Math.min(beta,val);
      if(beta<=alpha) break;
    }
    return best;
  }
}

function iaBestMove(state, aiPlayer, depth=4){
  const legal=getLegal(state);
  if(!legal.length) return null;
  let best=null,bestVal=-Infinity;
  for(const m of legal){
    const sim=cloneState(state);
    applyMove(sim,m.player,m.pitIndex);
    const val=minimax(sim,depth-1,-Infinity,Infinity,false,aiPlayer);
    if(val>bestVal){bestVal=val;best=m;}
  }
  return best;
}

// Exporter pour le navigateur
window.SongoEngine = {
  other,samePos,sum,getLegal,getLegalMoves:getLegal,
  applyMove,cloneState,attackPit,opponentFirstPit,
  iaBestMove,createGame(start){
    return{board:{north:[5,5,5,5,5,5,5],south:[5,5,5,5,5,5,5]},
      scores:{north:0,south:0},currentPlayer:start,status:'playing',winner:null,reason:null,moveNumber:0};
  }
};
