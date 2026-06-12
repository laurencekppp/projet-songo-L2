// ══════════════════════════════════════════
//  SERVEUR SONGO — Node.js + Express
//  Multijoueur Ajax (deux navigateurs)
// ══════════════════════════════════════════

const express = require('express');
const cors    = require('cors');
const { v4: uuid } = require('uuid');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ══════════════════════════════════════════
//  MOTEUR DE JEU (identique au client)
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
  return{
    board:{north:[...s.board.north],south:[...s.board.south]},
    scores:{north:s.scores.north,south:s.scores.south},
    currentPlayer:s.currentPlayer,
    status:s.status,winner:s.winner,reason:s.reason,moveNumber:s.moveNumber
  };
}

function boardSeeds(s){ return sum(s.board.north)+sum(s.board.south); }

function sow(state,player,pitIndex){
  const seeds=state.board[player][pitIndex];
  if(seeds<=0) throw new Error('Case vide');
  return seeds<=13?sowNormal(state,player,pitIndex):sowGranary(state,player,pitIndex);
}

function sowNormal(state,player,pitIndex){
  const seeds=state.board[player][pitIndex];
  const source={player,pitIndex};
  state.board[player][pitIndex]=0;
  const path=nextPositionsAfter(source),visited=[];
  for(let i=0;i<seeds;i++){
    state.board[path[i].player][path[i].pitIndex]++;
    visited.push(path[i]);
  }
  return{visited,lastPosition:visited[visited.length-1],specialCapture:0};
}

function sowGranary(state,player,pitIndex){
  const seeds=state.board[player][pitIndex];
  const source={player,pitIndex};
  let remaining=seeds,specialCapture=0;
  state.board[player][pitIndex]=0;
  const visited=[];
  for(const pos of nextPositionsAfter(source)){
    state.board[pos.player][pos.pitIndex]++;
    visited.push(pos);remaining--;
  }
  const path=opponentPath(player);
  for(let i=0;i<remaining;i++){
    const pos=path[i%path.length];
    const isLast=i===remaining-1;
    const isProt=samePos(pos,opponentFirstPit(player));
    if(isLast&&isProt){specialCapture++;visited.push(pos);continue;}
    state.board[pos.player][pos.pitIndex]++;
    visited.push(pos);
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
  const path=opponentPath(player);
  const lastIdx=path.findIndex(p=>samePos(p,last));
  if(lastIdx<0) return[];
  const captured=[];
  for(let i=lastIdx;i>=0;i--){
    const pos=path[i];
    const cnt=state.board[pos.player][pos.pitIndex];
    if(!isCaptureVal(cnt)) break;
    captured.push({player:pos.player,pitIndex:pos.pitIndex,seeds:cnt});
  }
  return captured;
}

function wouldEmpty(state,player,capList){
  const opp=other(player);
  const rem=[...state.board[opp]];
  for(const c of capList) rem[c.pitIndex]-=c.seeds;
  return sum(rem)===0;
}

function applyCapture(state,player,capList){
  if(!capList.length) return 0;
  if(wouldEmpty(state,player,capList)) return 0;
  let total=0;
  for(const c of capList){state.board[c.player][c.pitIndex]-=c.seeds;total+=c.seeds;}
  state.scores[player]+=total;
  return total;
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
  const sim=cloneState(state);
  const sowing=sow(sim,player,pitIndex);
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
  const sim=cloneState(state);
  const before=sum(sim.board[other(player)]);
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
  state.scores.north+=sum(state.board.north);
  state.scores.south+=sum(state.board.south);
  state.board.north=[0,0,0,0,0,0,0];
  state.board.south=[0,0,0,0,0,0,0];
}

function computeWinner(state){
  if(state.scores.north>=40) return'north';
  if(state.scores.south>=40) return'south';
  if(state.scores.north>state.scores.south) return'north';
  if(state.scores.south>state.scores.north) return'south';
  return'draw';
}

function checkEnd(state){
  if(state.scores.north>=40||state.scores.south>=40){
    state.status='ended';state.reason='score_40';state.winner=computeWinner(state);return;
  }
  if(boardSeeds(state)<10){
    collectRemaining(state);state.status='ended';state.reason='low_board';state.winner=computeWinner(state);
  }
}

function applyMove(state,player,pitIndex){
  const legal=getLegal(state);
  const lm=legal.find(m=>m.player===player&&m.pitIndex===pitIndex);
  if(!lm) return false;
  if(lm.forcedDonation){
    const seeds=state.board[player][pitIndex];
    state.board[player][pitIndex]=0;
    state.scores[other(player)]+=seeds;
  } else {
    const sowResult=sow(state,player,pitIndex);
    resolveCaptures(state,player,sowResult);
  }
  state.moveNumber++;
  checkEnd(state);
  if(state.status==='playing'){
    state.currentPlayer=other(player);
    const nextLegal=getLegal(state);
    if(!nextLegal.length){collectRemaining(state);state.status='ended';state.reason='no_move';state.winner=computeWinner(state);}
  }
  return true;
}

// ══════════════════════════════════════════
//  GESTION DES PARTIES (en mémoire)
// ══════════════════════════════════════════

const parties = new Map(); // gameId → { state, players: {north, south}, lastActivity }

function createGameState(startingPlayer){
  return{
    board:{north:[5,5,5,5,5,5,5],south:[5,5,5,5,5,5,5]},
    scores:{north:0,south:0},
    currentPlayer:startingPlayer,
    status:'playing',winner:null,reason:null,moveNumber:0
  };
}

// Nettoyer les parties inactives depuis 30 min
setInterval(()=>{
  const now=Date.now();
  for(const[id,p] of parties){
    if(now-p.lastActivity>30*60*1000) parties.delete(id);
  }
},5*60*1000);

// ══════════════════════════════════════════
//  ROUTES API
// ══════════════════════════════════════════

// Créer une nouvelle partie
app.post('/api/parties', (req,res)=>{
  const{startingPlayer='south'}=req.body;
  const gameId=uuid().slice(0,8).toUpperCase();
  const playerId=uuid();
  const state=createGameState(startingPlayer);

  parties.set(gameId,{
    state,
    players:{
      [startingPlayer]: playerId,    // Créateur = joueur qui commence
      [other(startingPlayer)]: null  // En attente du 2e joueur
    },
    lastActivity:Date.now()
  });

  res.json({
    gameId,
    playerId,
    side: startingPlayer,
    message:`Partie créée. Partage le code: ${gameId}`
  });
});

// Rejoindre une partie existante
app.post('/api/parties/:gameId/rejoindre', (req,res)=>{
  const{gameId}=req.params;
  const partie=parties.get(gameId);

  if(!partie) return res.status(404).json({error:'Partie introuvable.'});

  // Trouver le côté libre
  const sidePris = Object.entries(partie.players).find(([,pid])=>pid!==null)?.[0];
  if(!sidePris) return res.status(400).json({error:'Partie déjà complète.'});

  const sideLibre=other(sidePris);
  if(partie.players[sideLibre]!==null)
    return res.status(400).json({error:'Partie déjà complète.'});

  const playerId=uuid();
  partie.players[sideLibre]=playerId;
  partie.lastActivity=Date.now();

  res.json({
    gameId,
    playerId,
    side: sideLibre,
    message:`Tu joues côté ${sideLibre==='north'?'Nord':'Sud'}.`
  });
});

// Récupérer l'état de la partie (polling Ajax)
app.get('/api/parties/:gameId', (req,res)=>{
  const{gameId}=req.params;
  const{playerId}=req.query;
  const partie=parties.get(gameId);

  if(!partie) return res.status(404).json({error:'Partie introuvable.'});
  partie.lastActivity=Date.now();

  // Identifier le côté du joueur qui demande
  const mySide = Object.entries(partie.players).find(([,pid])=>pid===playerId)?.[0]||null;
  const bothConnected = partie.players.north!==null && partie.players.south!==null;

  res.json({
    state: partie.state,
    mySide,
    bothConnected,
    legal: mySide && partie.state.currentPlayer===mySide ? getLegal(partie.state) : []
  });
});

// Jouer un coup
app.post('/api/parties/:gameId/coup', (req,res)=>{
  const{gameId}=req.params;
  const{playerId,pitIndex}=req.body;
  const partie=parties.get(gameId);

  if(!partie) return res.status(404).json({error:'Partie introuvable.'});
  if(partie.state.status!=='playing') return res.status(400).json({error:'Partie terminée.'});

  // Vérifier l'identité du joueur
  const mySide=Object.entries(partie.players).find(([,pid])=>pid===playerId)?.[0];
  if(!mySide) return res.status(403).json({error:'Joueur non reconnu.'});
  if(partie.state.currentPlayer!==mySide) return res.status(400).json({error:"Ce n'est pas ton tour."});

  const ok=applyMove(partie.state,mySide,pitIndex);
  if(!ok) return res.status(400).json({error:'Coup illégal.'});

  partie.lastActivity=Date.now();

  res.json({
    ok:true,
    state: partie.state,
    legal: partie.state.status==='playing'&&partie.state.currentPlayer===mySide
      ? getLegal(partie.state) : []
  });
});

app.listen(PORT,()=>{
  console.log(`\n🎲 Serveur Songo lancé sur http://localhost:${PORT}`);
  console.log(`   - Mode solo    : http://localhost:${PORT}`);
  console.log(`   - Mode multi   : http://localhost:${PORT}/multi.html\n`);
});
