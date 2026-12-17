// Montage intentionally compresses distance/time; labels are not derived from game units.
let flight=null;const seq1=10.2,seq2=29.5;
function beginFlight(kind){clearInput();flight={kind,t:0,dir:Math.sign(state.vx)||1};scene='flight';setDark(true);el('game').hidden=true;el('cinema').hidden=false;el('caption').textContent='';el('shotName').textContent='';el('scaleNote').textContent='';el('montageNote').hidden=kind!==2;}
function finishFlight(){if(!flight)return;const kind=flight.kind;flight=null;el('cinema').hidden=true;if(kind===1){scene='orbit';resetPhysics(true);previous={...state};stage=7;setStory();el('game').hidden=false;showCheckpoint('orbit');}else{scene='lab';el('game').hidden=true;openLab();}}
function shot(name,caption){if(el('shotName').textContent!==name)el('shotName').textContent=name;if(el('caption').textContent!==caption)el('caption').textContent=caption;}
function typeText(text,t,speed=25){return text.slice(0,Math.floor(Math.max(0,t)*speed));}
function fade(a){ctx.save();ctx.globalAlpha=clamp(a,0,1);rect(0,0,W,H,'#080d17');ctx.restore();}
function atmosphere(t){const f=clamp((t-.35)/3.4,0,1);rect(0,0,W,H,gradient('#0d213c','#abcad7'));const y=H*(.43+f*.64),r=H*(.9+f*.5);ctx.fillStyle=gradient('#e4b77c','#b77e52',0,y-r,0,y+r);ctx.beginPath();ctx.ellipse(W*.5,y+H*.55,W*1.2,r*.62,0,0,Math.PI*2);ctx.fill();for(let i=0;i<14;i++){const x=mod(i*219-t*230,W+300)-150,yy=y+H*.16+(i%4)*H*.09;poly([[x,yy],[x+80,yy-24],[x+130,yy-17],[x+190,yy+6]],'#986a4a60');}const px=W*(.12+f*.75),py=H*(.70-f*.45);if(!el('motion').checked){line(px-170,py+30,px,py,'#fff1d9',3);if(t>1.5&&t<2.6){ctx.strokeStyle='#fff9';ctx.lineWidth=3;ctx.beginPath();ctx.arc(W*.4,H*.54,(t-1.5)*W*.65,0,Math.PI*2);ctx.stroke();}}probe(px,py,{scale:1.2,angle:-.23});prop(px-40,py+25,false,t*3,.65);}
// Reference scales are approximate physical distances, not simulated travel distances.
const objects=[
 {name:'Mars',from:.5,to:4.1,scale:'Solar system · distances in AU',note:'1 AU = Earth–Sun distance ≈ 150 million km',radius:.12},
 {name:'Jupiter',from:4.2,to:7.6,scale:'Solar system · outer planets',note:'Planets are far apart, even within one star system.',radius:.24},
 {name:'Saturn',from:7.7,to:10.6,scale:'Solar system · outer planets',note:'The rings are shown schematically.',radius:.19},
 {name:'Proxima Centauri',from:11,to:14.6,scale:'Interstellar space · light-years',note:'Our nearest stellar neighbour is about 4.24 light-years away.',radius:.065},
 {name:'Sagittarius A*',from:15,to:19.3,scale:'Galactic centre · tens of thousands of light-years',note:'The Milky Way’s central black hole is about 26,000 light-years away.',radius:.18},
 {name:'Milky Way',from:19.7,to:23.3,scale:'Galactic scale',note:'Our galaxy is about 100,000 light-years across.',radius:.27},
 {name:'Cosmic web',from:23.7,to:27.3,scale:'Intergalactic scale · millions of light-years',note:'Galaxies form clusters, superclusters, filaments and vast voids.',radius:.31}
];
function cosmicObject(name,x,y,r){if(name==='Sagittarius A*'){circle(x,y,r*1.15,'#b58a54');circle(x,y,r*.93,'#e3bd8c');circle(x,y,r*.78,'#030508');}else if(name==='Milky Way'||name==='Cosmic web'){ctx.save();ctx.translate(x,y);ctx.rotate(-.3);for(let i=0;i<85;i++){let a=i*2.399,rad=r*Math.sqrt(i/85);circle(Math.cos(a)*rad,Math.sin(a)*rad*.55,1.2+(i%4)*.5,'#a9bbd7');}ctx.restore();}else planet(x,y,r,name);}
function drawFlight(dt){const f=flight;f.t+=dt;const t=f.t,reduce=el('motion').checked,duration=f.kind===1?seq1:seq2;if(t>=duration){finishFlight();return;}if(t<.19&&!reduce){rect(0,0,W,H,'#17202b');poly([[0,H*.44],[W,H*.3],[W,H*.62],[0,H*.76]],'#ebd9b8');probe(W*.5,H*.49,{scale:2.5,angle:-.2});shot('','');return;}
if(f.kind===1){if(t<3.65){atmosphere(t);const c=t<1.45?'':t<2.4?typeText('You are now operating at sonic spee—',t-1.45,34):typeText('You are now operating at 2× the speed of sou—',t-2.4,39);shot(t<1.5?'Above the desert':'Mach 1 and beyond',c);}else{stars(t*1.2,0);const a=clamp((t-3.65)/3.5,0,1);planet(W*(.53-a*.32),H*(.84-a*.12),H*(.49-a*.19),'Earth');planet(W*.84,H*.19,H*.06,'Sun');const x=lerp(W*.8,W*.43,a),y=H*.51;probe(x,y,{angle:lerp(-.45,0,a),scale:lerp(1.3,1,a)});if(t>6.2){const u=clamp((t-6.2)/3,0,1);prop(lerp(W+80,W*.43+Math.min(150,W*.24),1-(1-u)**3),lerp(H*.67,y+35,u),false,(1-u)*6);}const c=t<4.7?typeText('You are now operating at 4× the sp—',t-3.65,39):t<5.5?'You are now operating at—':t<6.4?'You— you—':t>8?'…it followed you.':'';shot(t<6.4?'Leaving the atmosphere':'Earth orbit',c);}}
else{
 // Very distant stars barely move; foreground objects move relative to the camera.
 stars(reduce?0:t*1.8,reduce?0:t*.35,clamp((29-t)/1.7,0,1));
 const o=objects.find(o=>t>=o.from&&t<o.to);
 if(t<27.6){
  if(o){const u=clamp((t-o.from)/(o.to-o.from),0,1),ease=u*u*(3-2*u);const x=W*(.86-.51*(reduce?.5:ease)),y=H*.48,r=Math.min(W,H)*o.radius*(.78+.22*Math.sin(Math.PI*u));
   cosmicObject(o.name,x,y,r);
   annotation(o.name==='Sagittarius A*'?'Sagittarius A* — black hole':o.name,x+r*.5,y-r-30,x+r*.35,y-r*.65,true);
   el('scaleNote').textContent=o.note;
   shot(o.scale,t<2.6?typeText('You are now operating at 0.4% the speed of light.',t-.25,27):t<4.1?'You are now operating at 1%—':t<5.7?'You are now operating at—':t<7?'You—':t<9?'Signal lost.':'');
  }else{el('scaleNote').textContent='';shot('Changing scale…','');}
  probe(W*.18,H*.62,{angle:-.12,scale:.82});
 }else{el('scaleNote').textContent='';fade(clamp((t-27.6)/.7,0,1));const q=n=>Math.fround(2**28+n)-2**28;probe(W*.69,H*.45,{scale:3,q});shot('Somewhere far from zero','');}
}
}
el('skip').onclick=finishFlight;
