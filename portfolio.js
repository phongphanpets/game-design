const $=selector=>document.querySelector(selector);
const all=selector=>Array.from(document.querySelectorAll(selector));
function group(selector, update) {
  const buttons=all(selector+' button');
  buttons.forEach((button,index)=>button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    update(index,button);
  });
}
const slides=[
 ['media/hub-blockout.png','Two wings, one party','MMORPG · Blockout draft','#hub','Oblique view of the two-wing hub blockout, with raised platforms and staircases. Open the design study.'],
 ['FarmKitchen_V81/03_Garden_Harvest.jpg','Farm Kitchen','Roblox · Playable prototype','#farm','A garden harvest beside the pond and restaurant'],
 ['media/floor.png','Dungeon layout & quests','Blockout · Design draft','#dungeon','A blockout study showing a series of side rooms around a central passage'],
 ['words.jpg','The Happy Words','Unity · Team thesis','#thesis','Student English puzzle game']
];
let page=0;
all('[data-dir]').forEach(b=>b.onclick=()=>{
  page=(page+Number(b.dataset.dir)+slides.length)%slides.length;
  const [src,title,type,link,alt]=slides[page];
  $('#cover').src=src;$('#cover').alt=alt;$('#caption').textContent=title;
  $('#project').href=link;
  $('.cover-link').href=link;
  $('#format').textContent=type;
  $('.showcase').classList.toggle('drawing',link==='#hub'||link==='#dungeon');
  $('.showcase').classList.toggle('plan',link==='#dungeon');
});
const picks=$('#highlights');
const pickButtons=all('.order button');
const pickPanels=all('.pick-panel');
const filters=all('.filters button');
function showWork(type){
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===type)));
  picks.hidden=type!=='highlights';
  $('.featured-title').hidden=$('.all-link').hidden=picks.hidden;
  $('.work-title').hidden=$('.filters').hidden=!picks.hidden;
  all('[data-area]').forEach(s=>{
    s.hidden=type!=='all'&&!s.dataset.area.split(' ').includes(type);
    if(s.hidden)s.querySelectorAll('video').forEach(v=>v.pause());
  });
}
function showPick(id){
  showWork('highlights');
  pickButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-controls')===id)));
  pickPanels.forEach(panel=>panel.hidden=panel.id!==id);
}
function isPick(hash){
  return hash==='#highlights'||pickPanels.some(p=>'#'+p.id===hash);
}
function markView(hash){
  if(location.hash!==hash)history.pushState(null,'',hash);
}
filters.forEach(b=>b.onclick=()=>{
  const type=b.dataset.type;
  if(type==='highlights'){
    showPick(pickPanels[0].id);
    markView('#highlights');
  }else{
    markView(type==='all'?'#work':'#work-'+type);
    showWork(type);
  }
});
pickButtons.forEach(b=>b.onclick=()=>{
  const id=b.getAttribute('aria-controls');
  showPick(id);
  markView('#'+id);
});
function reveal(hash){
  const match=/^#work-(games|tools|qa)$/.exec(hash);
  if(match){
    showWork(match[1]);
    requestAnimationFrame(()=>{if(location.hash===hash)$('#work').scrollIntoView({block:'start'})});
    return;
  }
  if(hash==='#patch-regression'||hash==='#timer-case'){
    showPick('qa-paths');
    const panel=document.getElementById(hash.slice(1));
    if(panel.tagName==='DETAILS')panel.open=true;
    requestAnimationFrame(()=>{if(location.hash===hash)panel.scrollIntoView({block:'start'})});
    return;
  }
  if(isPick(hash)){
    showPick(hash==='#highlights'?pickPanels[0].id:hash.slice(1));
    requestAnimationFrame(()=>{if(isPick(location.hash))$('#work').scrollIntoView({block:'start'})});
    return;
  }
  if(!hash||hash==='#intro'||hash==='#home')showPick(pickPanels[0].id);
  if(hash==='#work')showWork('all');
  const target=document.getElementById(hash.slice(1));
  if(!target)return;
  if(target.closest('[data-area][hidden]'))showWork('all');
  if(target.matches('.cases article')){
    const index=all('.cases article').indexOf(target);
    all('.choices button').forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
    all('.cases article').forEach((item,i)=>item.hidden=index!==i);
    requestAnimationFrame(()=>{if(location.hash===hash)target.scrollIntoView({block:'start'})});
  }
  const panel=target.closest('.pick-panel');
  if(panel && (panel.hidden || picks.hidden))showPick(panel.id);
  if(hash==='#route-choice')$('#hub-views button:last-child').click();
  for(let parent=target; parent; parent=parent.parentElement){
    if(parent.tagName==='DETAILS')parent.open=true;
  }
}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>reveal(a.hash)));
window.addEventListener('hashchange',()=>reveal(location.hash));
// Keep the learned skill and its tooltip row in sync across both views.
const uxRows=all('.ux-stats li');
function showUXState(){
  const current=uxRows.findIndex(row=>row.classList.contains('is-learned'));
  const highlight=$('.ux-sheet').dataset.highlight==='true';
  $('#ux-rank').textContent=String(current+1);
  $('#ux-status').textContent=highlight
    ? 'Proposed tooltip. Level '+(current+1)+' is marked as current. Absorbs '+uxRows[current].querySelector('b').textContent+' damage.'
    : 'Before. Level '+(current+1)+' is learned. The list has no marked row.';
}
group('.ux-switch',i=>{
  $('.ux-sheet').dataset.highlight=String(i===1);
  showUXState();
});
group('.ux-levels',i=>{
  uxRows.forEach((row,n)=>row.classList.toggle('is-learned',n===i));
  showUXState();
});
for(const area of ['qa','timer']){
  group('#'+area+'-triggers',(i,b)=>b.closest('.qa-check').querySelectorAll('dl').forEach((dl,n)=>dl.hidden=n!==i));
}

// The portfolio example uses two independent character logs. A visit stands in
// for meeting all of a wing's objectives, which still need to be reported.
const hubMap=$('.hub-graphic');
const wingButtons=[$('#west'),$('#east')];
const wingNames=['west','east'];
const makeParty=()=>[
  {visited:0,reported:0,location:0},
  {visited:0,reported:2,location:0}
];
let party=makeParty(), selectedPlayer=0;
function renderHub(){
  const {visited,reported,location}=party[selectedPlayer];
  const player='Player '+(selectedPlayer+1);
  const open=reported===3;
  let message;
  if(open)message='Gate open. Both quests turned in for this character.';
  else if(visited===3)message='Both wings explored. Report back to open the gate.';
  else if(visited)message=(visited===1?'West':'East')+' complete. Report back'+(reported?' to open the gate.':' now or visit the other wing first.');
  else if(reported)message=(reported===1?'West':'East')+' turned in. The gate still needs the '+(reported===1?'east':'west')+' report.';
  else message='Both quests accepted. Visit either wing first.';
  $('#quest-status').textContent=player+' · '+message;
  hubMap.classList.toggle('open',open);
  hubMap.setAttribute('aria-label',player+'. '+message+' A central hall connects the two wings and the gate.');
  $('#traveller').setAttribute('transform','translate('+['320 206','153 159','487 159'][location]+')');
  wingButtons.forEach((button,i)=>{
    const name=wingNames[i],label=i?'East':'West',bit=1<<i;
    const state=reported&bit?'reported':visited&bit?'visited':'available';
    hubMap.dataset[name]=state;
    button.disabled=state!=='available';
    button.textContent=state==='reported'?label+' ✓':state==='visited'?label+' ready':'Visit '+name;
  });
  $('#report').disabled=!visited;
}
group('.players',i=>{selectedPlayer=i;renderHub()});
wingButtons.forEach((button,i)=>button.onclick=()=>{
  const log=party[selectedPlayer];
  log.visited|=1<<i;
  log.location=i+1;
  renderHub();
});
$('#report').onclick=()=>{
  const log=party[selectedPlayer];
  log.reported|=log.visited;
  log.visited=0;
  log.location=0;
  renderHub();
};
$('#hub-reset').onclick=()=>{party=makeParty();$('.players button').click()};
renderHub();
group('#hub-views',i=>{
  $('.blockout-frame').hidden=i===3;
  $('#route-choice').hidden=i!==3;
  $('.blockout-frame').dataset.view=['all','west','east','all'][i];
  $('#hub-caption').textContent=[
    'The central crossing links the two wings. Follow the stairs from the lower blue paths to the raised platforms.',
    'West wing · The stairs break up the long outer path. From the lower court, can a player see the next landing?',
    'East wing · Two sets of stairs connect the outer route to the upper room. Which approach would a returning player notice first?',
      'Route sketch for the portfolio. I would time both paths and check when each player first sees an enemy.'
  ][i];
});
group('.steps',i=>{
  $('.one').style.display=i===1?'block':'none';
  $('.two').style.display=i===2?'block':'none';
  $('.mapnote').textContent=['The central passage connects both wings.','Explore the lower rooms, then take the east stairs.','Visit the west wing before the final chamber.'][i];
  $('.floor img').alt=['Unmarked floor plan with a central hall and side rooms','First half through the lower side rooms to the right-hand staircase','Second half through the upper left wing and back to the final chamber'][i];
});
group('.roles',i=>$('#roleText').textContent=[
 'Front line · I’d leave a clear step to either side of the approach so players can dodge a frontal attack.',
 'Caster · A back-row caster creates a choice. Can the party reach it without pulling the next group?',
 'Area attack · I’d keep one exit clear so a hazard forces movement without trapping the party on the stairs.'
][i]);
all('.choices button').forEach((b,i)=>b.setAttribute('aria-controls',all('.cases article')[i].id));
group('.choices',i=>{
  const articles=all('.cases article');
  articles.forEach((a,j)=>a.hidden=i!==j);
  if(articles[i].id)markView('#'+articles[i].id);
});
$('#quantity').onchange=e=>$('output').textContent={
  unknown:'Unverifiable · Request a clearer receipt.',fail:'Fail · The receipt is short by two items.',pass:'Pass · The quantity matches the spec.'
}[e.target.value];
const scenes=[['counter.jpg','Ingredient drop-off by the kitchen'],['soup.jpg','Soup ready for table one'],['guests.jpg','Testing guest outfits and seating'],['FarmKitchen-Shift-01.mp4','Restaurant shift · Prototype footage'],['FarmKitchen-Fishing.mp4','Fishing · Prototype footage']];
group('#scenes', i=>{
  const [src,caption]=scenes[i], video=$('#farmvideo'), shot=$('#scene');
  video.pause();video.hidden=i<3;shot.hidden=!video.hidden;
  if(i<3){shot.src=src;shot.alt=caption}
  else{video.src=src;video.play().catch(()=>{});}
  $('#cap').textContent=caption;
});
all('[data-time]').forEach(b=>b.onclick=()=>{
  const v=$('#thesis video');v.currentTime=Number(b.dataset.time);v.play().catch(()=>{});
});
all('video').forEach(v=>v.onplay=()=>all('video').forEach(other=>{if(other!==v)other.pause()}));
all('#documents a[download]').forEach(a=>$('#downloads').append(a.cloneNode(true)));
$('#docs').onclick=()=>$('dialog').showModal();
$('dialog').onclick=e=>{
  const panel=e.currentTarget;
  if(e.target!==panel)return;
  const bounds=panel.getBoundingClientRect();
  if(e.clientX<bounds.left||e.clientX>=bounds.right||e.clientY<bounds.top||e.clientY>=bounds.bottom)panel.close();
};

// These diagrams have illustrative timing. Only the active study loads its GIF.
const skillNotes=[
  [
    "Targeted charge",
    "Guard the healer",
    "The red lane follows a marked healer for four seconds. It locks for the final second. The healer can’t sidestep the hit.",
    "Step between the boss and the healer. Each blocker takes a fixed hit and reduces the damage that reaches the healer. Standing behind the target won’t help.",
    "The next charge punishes anyone hit on the previous one. That gives fresh teammates a reason to take the next turn.",
    "Two allies move into a red charge lane to shield a marked healer. The boss locks on, charges and retreats."
  ],
  [
    "Interrupt",
    "Bring back the light",
    "The pool of light drifts away from the group. The boss starts to pounce while the lantern is out of reach.",
    "Send one player after the lantern. Recovering it releases a flash that cancels a leap still being charged and briefly exposes the boss.",
    "The spread attack ends before the lantern moves. That lets the group use its opening without immediately having to scatter.",
    "A player follows the displaced lantern. A flash interrupts the boss’s leap and the group attacks."
  ],
  [
    "Movement puzzle",
    "Draw a safer route",
    "Four players get numbered marks. The order stays fixed, but each unused leg of the route still follows its target.",
    "Move the marked players around the edge before their turns. Keep everyone else clear of the route, including the dash back to the start.",
    "Marked players still take their own hit. Their choice is where to carry the danger so a teammate won’t get hit twice.",
    "Four numbered targets form a circuit around the group. The boss visits them in order and returns to its starting point."
  ],
  [
    "Positioning",
    "Lure the leap into light",
    "When the tree is charged, its light can expose a hidden chain. The red reticle shows where the boss will land.",
    "Lead the reticle into the lit circle. Step out when the landing point locks, then attack the chain while it’s visible.",
    "A missed leap leaves the light ready. The group can retry the positioning puzzle without repeating the whole setup.",
    "A marked player leads the boss into the lit area and moves aside. The landing reveals a chain that the party breaks."
  ],
  [
    "Directional attack",
    "Read the facing",
    "The boss faces the tank and locks a wide cone for two seconds. The warning shows the entire area the slash will hit.",
    "Leave by the nearest edge. Even the tank can dodge this attack. Step back in as the swing finishes.",
    "The cone calls for the opposite response to the charge. A distinct silhouette tells the group when to clear the path.",
    "A red cone appears in front of the boss. Players exit along both edges and move back after the slash."
  ],
  [
    "Team coordination",
    "Remember the last mask",
    "Each intermission presents three masks. A check mark in this diagram shows a choice the party has already used.",
    "Agree on one unused mask and focus attacks there. An accidental hit on an old choice is safe. Destroying it again ends the attempt.",
    "The failure condition leaves room to correct a stray hit while still asking the party to coordinate its damage.",
    "The party avoids a checked mask, destroys a different one and leaves the last choice for a later round."
  ],
  [
    "Raid positioning",
    "Cover three lanes",
    "Three lines appear together. In each lane, only the player closest to the boss takes the hit. Leaving a lane empty puts the whole group at risk.",
    "Cover each line with a pair and keep the tank clear. After the impact, swap the front and back players before the next cast.",
    "The pause between casts gives each pair time to trade places. I’d check whether the back row can see exactly when it’s safe to move.",
    "Three pairs line up in separate lanes. The front row absorbs a hit, then swaps with the players behind for the next cast."
  ]
];
const motionPref=window.matchMedia('(prefers-reduced-motion: reduce)');
const motionImage=$('#skill-film'), playControl=$('#skill-play');
let chosenSkill=$('.skill-choices button'), motionState='still';
function setMotionState(state){
  motionState=state;
  playControl.dataset.state=state;
  playControl.querySelector('b').textContent=state==='playing'?'Still frame':'Play GIF';
}
function startSkill(){
  motionImage.src=chosenSkill.dataset.motion;
  setMotionState('playing');
}
function showKeyFrame(){
  if(motionState!=='playing')return;
  motionImage.src=chosenSkill.dataset.still;
  setMotionState('paused');
}
function selectSkill(i,b){
  chosenSkill=b;
  ['type','title','cue','action','why'].forEach((field,n)=>$('#skill-'+field).textContent=skillNotes[i][n]);
  motionImage.alt=skillNotes[i][5];
  $('#skill-full').href=$('#skill-save').href=b.dataset.motion;
  motionImage.src=b.dataset.still;
  setMotionState('still');
  if(!motionPref.matches)startSkill();
}
group('.skill-choices',selectSkill);
playControl.onclick=()=>motionState==='playing'?showKeyFrame():startSkill();
motionPref.addEventListener('change',e=>{if(e.matches)showKeyFrame()});
motionImage.addEventListener('error',()=>{
  if(motionState==='playing'){
    motionImage.src=chosenSkill.dataset.still;
    setMotionState('still');
  }
});
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    const inView=entry.isIntersecting;
    if(inView&&motionState==='still'&&!motionPref.matches)startSkill();
    if(!inView&&motionState==='playing'){
      motionImage.src=chosenSkill.dataset.still;
      setMotionState('still');
    }
  }).observe($('.skill-film'));
}else if(!motionPref.matches)startSkill();


group('#placement-views',i=>{
  $('.spawn-fig').dataset.stage=String(i);
  all('.spawn-guide span').forEach((node,k)=>node.hidden=i!==k);
});

showPick(pickPanels[0].id);
reveal(location.hash);
