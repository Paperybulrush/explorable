// Each challenge demonstrates a real numerical operation. No random glitch effects.
const el=id=>document.getElementById(id);
const lab={step:0,ideal:0,stored:0,near:false,far:false,answer:-1,round:0,solved:false,anchor:0,delivered:false};
const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:6});
const targets=[3,13,21,29];
const spacing=8,gridBase=2**26;
function origin(){return 2**Number(el('exponent').value);}
function quantize(n){
    const b=origin();
    // Store the offset from an anchor, then convert back for display.
    // This does not change the probe's global position.
    if(lab.step===6){const mode=el('precision').value;return mode==='local'?Math.fround(n):mode==='64'?(b+n)-b:Math.fround(b+n)-b;}
    if(lab.step>=4 && lab.anchor===b)return Math.fround(n);
    return Math.fround(b+n)-b;
}
function makeChoices(parent,options,choose,correct=-1){
    parent.replaceChildren();
    options.forEach((text,i)=>{
        const button=document.createElement('button');button.textContent=text;
        button.onclick=()=>{
            for(const b of parent.children){b.classList.remove('picked','right-answer');b.setAttribute('aria-pressed','false');}
            button.classList.add('picked');button.setAttribute('aria-pressed','true');
            if(i===correct)button.classList.add('right-answer');choose(i);
        };
        button.setAttribute('aria-pressed','false');parent.append(button);
    });
}
function clearLabMotion(){lab.ideal=lab.stored=0;}
const questions={
 0:{options:['We were travelling too fast.','We ran out of universe.','The computer lost detail in our coordinates.','We ran out of memory.'],feedback:['We have stopped, but the shape is still broken. Let’s test something else.','The computer can still store much larger coordinates. Let’s see what it cannot store.','A promising hypothesis. Let’s see if tiny movements survive.','More memory is not the same as more precision per number. Let’s test the coordinates.'],correct:-1},
 5:{options:['Slow down the probe.','Increase the frame rate.','Keep the large location separately and calculate small local offsets.','Give the game more RAM.'],feedback:['Stopping did not restore the missing details. Think about the experiment with a new zero.','The rounding happens each time a number is stored, independent of frame rate.','Exactly. Keep the large location, but store small nearby distances with enough detail.','More memory alone does not change the precision of each stored number.'],correct:2}
};
function prepareQuestion(){const q=questions[lab.step];el('labFeedback').textContent='';makeChoices(el('labChoices'),q.options,i=>{lab.answer=i;el('labFeedback').textContent=q.feedback[i];updateLab();},q.correct);}
function gridRound(){
    lab.solved=false;const target=targets[lab.round];
    el('gridQuestion').textContent=`Signal ${lab.round+1} of ${targets.length}: send a coordinate ${target} units to the right of the base.`;
    const ruler=el('gridRuler');ruler.replaceChildren();
    for(let i=0;i<=32;i+=spacing){const tick=document.createElement('span');tick.className='ruler-tick';tick.style.left=`${i/32*100}%`;tick.textContent=i;ruler.append(tick);}
    const marker=document.createElement('span');marker.className='ruler-target';marker.style.left=`${target/32*100}%`;marker.textContent='▼';ruler.append(marker);
    const choices=[Math.floor(target/spacing)*spacing,Math.ceil(target/spacing)*spacing];
    const actual=Math.fround(gridBase+target)-gridBase;
    el('gridFeedback').textContent='Which of the two available coordinates will the computer store?';
    el('gridNext').hidden=true;
    makeChoices(el('gridChoices'),choices.map(x=>`+${x}`),i=>{
        const picked=choices[i];lab.solved=picked===actual;
        el('gridFeedback').textContent=lab.solved?`Signal delivered. ${target} rounds to ${actual}; the error is ${Math.abs(actual-target)} units.`:`Not quite. Compare the two distances from the arrow to the marked points.`;
        el('gridNext').hidden=!lab.solved;updateLab();
    },choices.indexOf(actual));
    updateLab();
}
function enterLabStep(step){
    lab.step=step;lab.answer=-1;clearLabMotion();
    if(step===0||step===5)prepareQuestion();
    if(step===1||step===2||step===4)el('exponent').value=28;
    if(step===3){el('exponent').value=26;lab.round=0;gridRound();}
    if(step===4){lab.anchor=0;lab.delivered=false;}
    if(step===6){el('precision').value='local';}
    updateLab();
}
function updateLab(){
    const s=lab.step,b=origin();
    const titles=['Well… that’s not right.','Send a movement command.','Find the safe zone.','Catch the rounding error.','Move zero, not the probe.','One last question.','Back in one piece.'];
    const texts=[
      'We have stopped. The probe is still broken. What do you think happened?',
      'Press Move → four times to request one unit of movement. Watch the solid probe and the blue outline.',
      'Now change the distance from home. Find somewhere small movements work, then go far away and test again.',
      'At this distance, available numbers are eight units apart. Predict where each signal will land.',
      'We are still far from home. Move the coordinate system’s zero beside us, then steer two units to the right to reach the docking marker.',
      'Your probe is fixed without travelling back home. What actually solved the problem?',
      'We changed the numbers, not the size of the universe. Try comparing the three storage methods before returning home. Real floating-origin engines rebase nearby objects together.'
    ];
    el('labTitle').textContent=titles[s];el('labText').textContent=texts[s];
    el('distance').textContent=number(b)+' units';
    el('labQuiz').hidden=s!==0&&s!==5;el('gridGame').hidden=s!==3;el('originGame').hidden=s!==4;
    el('labControls').hidden=![1,2,4,6].includes(s);el('distanceControl').hidden=s!==2&&s!==6;el('precisionControl').hidden=s!==6;
    el('exponent').disabled=s!==2&&s!==6;el('precision').disabled=s!==6;
    el('confusedLab').hidden=s!==6;
    el('next').textContent=['Test the theory','Try a different distance','Try rounding signals','Repair the probe','Check your understanding','Finish repair','Return home'][s];
    el('next').hidden=s===3&&lab.round!==targets.length-1;
    el('next').disabled=[lab.answer<0,lab.ideal<1,!(lab.near&&lab.far),!lab.solved,!(lab.anchor===b&&lab.delivered),lab.answer!==2,false][s];
    const local=s===6?el('precision').value==='local':s>=4&&lab.anchor===b;
    el('readout').textContent=`Commanded movement: ${number(lab.ideal)}\nActual movement: ${number(lab.stored)}\n${local?'Stored local coordinate: '+number(lab.stored):'Gap above current base: '+(s===6&&el('precision').value==='64'?(2**(Number(el('exponent').value)-52)).toExponential(2):number(2**(Number(el('exponent').value)-23)))+' units'}`;
    if(s===2)el('readout').textContent+=`\n${lab.near?'✓':'○'} Movement works near home\n${lab.far?'✓':'○'} Movement lost far away`;
    if(s===4){
        el('originReadout').textContent=local?`Global base: ${number(b)}. New local zero: 0. No travel required.`:`Global base: ${number(b)}. Stored absolute coordinate: ${number(b+lab.stored)}.`;
        el('anchorMarker').style.left=local?'82%':'0%';
        el('anchorNear').classList.toggle('picked',local);el('anchorZero').classList.toggle('picked',!local);
        el('deliveryFill').style.width=`${clamp(lab.stored/2,0,1)*100}%`;
        el('deliveryLabel').textContent=lab.delivered?'Docked!':`${number(lab.stored)} / 2 units to dock`;
    }
}
function openLab(){Object.assign(lab,{step:0,ideal:0,stored:0,near:false,far:false,answer:-1,round:0,solved:false,anchor:0,delivered:false});el('exponent').value=28;el('precision').value='32';el('lab').hidden=false;enterLabStep(0);}
function labMove(dir){
    if(scene!=='lab'||![1,2,4,6].includes(lab.step))return;
    // Keep the small docking task in range; all updates still use actual rounding.
    if(lab.step===4&&lab.delivered)return;
    if(Math.abs(lab.ideal+dir*.25)>8)return;
    lab.ideal+=dir*.25;
    lab.stored=quantize(lab.stored+dir*.25);
    if(lab.step===2){if(origin()<=2**21&&Math.abs(lab.stored-lab.ideal)<1e-8&&lab.ideal!==0)lab.near=true;if(origin()>=2**26&&lab.stored===0&&lab.ideal!==0)lab.far=true;}
    if(lab.step===4&&lab.anchor===origin()&&lab.stored===2)lab.delivered=true;
    updateLab();
}
let hold=null;
for(const [id,dir] of [['left',-1],['right',1]]){
    const b=el(id);b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);clearInterval(hold);labMove(dir);hold=setInterval(()=>labMove(dir),180);});
    for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,()=>clearInterval(hold));
    b.addEventListener('click',e=>{if(e.detail===0)labMove(dir);});
}
addEventListener('blur',()=>clearInterval(hold));
el('exponent').oninput=()=>{clearLabMotion();updateLab();};
el('precision').onchange=()=>{clearLabMotion();updateLab();};
el('zero').onclick=()=>{clearLabMotion();lab.delivered=false;updateLab();};
el('restartLab').onclick=openLab;
el('gridNext').onclick=()=>{if(lab.solved&&lab.round<targets.length-1){lab.round++;gridRound();}};
function setAnchor(near){lab.anchor=near?origin():0;clearLabMotion();lab.delivered=false;el('precision').value=near?'local':'32';updateLab();}
el('anchorZero').onclick=()=>setAnchor(false);el('anchorNear').onclick=()=>setAnchor(true);
el('next').onclick=()=>{if(el('next').disabled)return;clearInterval(hold);if(lab.step===6){goHome();return;}enterLabStep(lab.step+1);};
function drawLab(){
    stars(0,0,.32);const narrow=W<=700,x=W*(narrow?.5:.70),y=H*(narrow?.22:.44),scale=Math.min(narrow?W/140:H/115,5.2);
    const b=origin(),step=(lab.step===6?el('precision').value!=='32':lab.step>=4&&lab.anchor===b)?0:2**(Number(el('exponent').value)-23);
    if(step>=2){const pitch=step*scale;for(let i=-Math.ceil(2*W/pitch);i<Math.ceil(W/pitch);i++){const u=i*pitch*(i<0?.5:1);line(x+u,0,x+u,H,'#8ea9c51a');}for(let i=-Math.ceil(2*H/pitch);i<Math.ceil(H/pitch);i++){const u=i*pitch*(i<0?.5:1);line(0,y+u,W,y+u,'#8ea9c51a');}}
    probe(x,y,{scale,q:quantize,offset:lab.stored});probe(x,y,{scale,offset:lab.ideal,outline:true});
    ctx.font='600 18px system-ui';ctx.fillStyle='#e5edf7';ctx.textAlign='center';ctx.fillText(`X = ${number(b)}`,x,y+Math.min(185,H*.23));ctx.textAlign='left';
    // Enlarged local-motion ruler: blue command, gold actual position, green docking target.
    if(lab.step===4 && !narrow){
        const width=Math.min(W*.40,440),left=x-width/2,top=H*.76;
        const point=n=>left+(clamp(n,-1,3)+1)/4*width;
        ctx.font='500 15px system-ui';ctx.fillStyle='#dce8f5';ctx.textAlign='center';ctx.fillText('Docking view · movement magnified',x,top-26);
        line(left,top,left+width,top,'#61788c',2);
        for(let n=-1;n<=3;n++){line(point(n),top-5,point(n),top+6,'#8ea9c5');ctx.fillStyle='#b4c6d8';ctx.fillText(n,point(n),top+25);}
        ctx.strokeStyle='#9fe0b7';ctx.lineWidth=2;ctx.strokeRect(point(2)-9,top-11,18,22);
        circle(point(lab.ideal),top-9,5,'#86cfff');circle(point(lab.stored),top+8,6,'#f6d39b');
        ctx.fillStyle='#9fe0b7';ctx.fillText('Dock',point(2),top-15);ctx.textAlign='left';
    }
}

