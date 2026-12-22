(() => {
  "use strict";
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  const $ = id => document.getElementById(id);
  const W = 360, H = 640, GROUND = 520;
  let state = "title", last = 0, elapsed = 0, distance = 0, score = 0;
  let speed = 190, spawnTimer = 0, obstacles = [], particles = [];
  let best = Number(localStorage.getItem("chappyRiderBest") || 0);
  let player = {x:76,y:GROUND-38,vy:0,w:48,h:38,onGround:true,frame:0};
  $("bestScore").textContent = best;

  const rnd = (a,b) => a + Math.random()*(b-a);
  function reset(){
    elapsed=0;distance=0;score=0;speed=190;spawnTimer=1.1;obstacles=[];particles=[];
    player={x:76,y:GROUND-38,vy:0,w:48,h:38,onGround:true,frame:0};
    updateHud();
  }
  function start(){
    reset();state="playing";$("titleScreen").classList.add("hidden");$("gameOverScreen").classList.add("hidden");
    last=performance.now();requestAnimationFrame(loop);
  }
  function jump(){
    if(state==="title"){start();return}
    if(state!=="playing")return;
    if(player.onGround){player.vy=-485;player.onGround=false;for(let i=0;i<5;i++)particles.push({x:player.x+18,y:GROUND-4,vx:rnd(-55,20),vy:rnd(-80,-15),life:.35})}
  }
  function endGame(){
    state="over";const final=Math.floor(score);
    if(final>best){best=final;localStorage.setItem("chappyRiderBest",String(best))}
    $("bestScore").textContent=best;$("finalScore").textContent=final;$("finalDistance").textContent=Math.floor(distance)+" m";$("finalBest").textContent=best;
    $("gameOverScreen").classList.remove("hidden");
  }
  function updateHud(){$("distance").textContent=Math.floor(distance)+" m";$("score").textContent=Math.floor(score)}
  function spawnObstacle(){
    const type=Math.random()<.58?"cone":Math.random()<.52?"hole":"barrier";
    const data=type==="cone"?{w:22,h:30}:{w:type==="hole"?42:34,h:type==="hole"?12:38};
    obstacles.push({x:W+15,y:GROUND-data.h,w:data.w,h:data.h,type,passed:false});
  }
  function update(dt){
    elapsed+=dt;distance+=speed*dt/10;score+=dt*10;
    speed=Math.min(315,190+elapsed*1.35);
    player.vy+=1180*dt;player.y+=player.vy*dt;
    if(player.y>=GROUND-player.h){player.y=GROUND-player.h;player.vy=0;player.onGround=true}
    player.frame+=dt*12;
    spawnTimer-=dt;
    if(spawnTimer<=0){spawnObstacle();const minGap=Math.max(.9,1.55-elapsed*.004);spawnTimer=rnd(minGap,minGap+.55)}
    for(const o of obstacles){
      o.x-=speed*dt;
      if(!o.passed && o.x+o.w<player.x){o.passed=true;score+=50}
      const px=player.x+7,py=player.y+7,pw=player.w-14,ph=player.h-9;
      if(o.type==="hole"){
        if(px+pw>o.x+5&&px<o.x+o.w-5&&player.onGround&&Math.abs((player.y+player.h)-GROUND)<2)endGame();
      }else if(px<o.x+o.w-3&&px+pw>o.x+3&&py<o.y+o.h-2&&py+ph>o.y+4){endGame()}
    }
    obstacles=obstacles.filter(o=>o.x>-70);
    particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=220*dt;p.life-=dt});
    particles=particles.filter(p=>p.life>0);
    updateHud();
  }

  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function drawBackground(){
    const t=elapsed*speed*.12;
    rect(0,0,W,H,"#9bdcf3");
    // distant clouds
    for(let i=0;i<5;i++){let x=((i*105-t*.18)%(W+90)+W+90)%(W+90)-45;rect(x,105+(i%2)*28,34,8,"#e9f8ff");rect(x+8,97+(i%2)*28,20,8,"#e9f8ff")}
    // city skyline
    for(let i=0;i<8;i++){
      let bw=34+(i%3)*12;let x=((i*65-t*.45)%(W+70)+W+70)%(W+70)-55;let bh=100+(i*37%100);
      rect(x,GROUND-42-bh,bw,bh,"#6ca7bf");rect(x+4,GROUND-36-bh,bw-8,bh-8,"#82bbce");
      for(let wy=GROUND-30-bh;wy<GROUND-12;wy+=19)for(let wx=x+8;wx<x+bw-5;wx+=14)rect(wx,wy,6,8,"#f9dc8a");
    }
    // buildings foreground details
    rect(0,GROUND-44,W,44,"#e2c28a");rect(0,GROUND-40,W,5,"#f8e1ad");
    // road
    rect(0,GROUND,W,H-GROUND,"#45566a");rect(0,GROUND,W,7,"#f6d47b");
    rect(0,GROUND+8,W,3,"#344456");
    for(let x=-40;x<W+40;x+=78){let xx=((x-t)%(W+78)+W+78)%(W+78)-40;rect(xx,GROUND+70,38,5,"#e8e4d3")}
    // sidewalk
    rect(0,GROUND-7,W,7,"#c18f61");
  }
  function drawPlayer(){
    const x=Math.round(player.x),y=Math.round(player.y),bob=player.onGround?Math.sin(player.frame)*1.5:0;
    // wheels
    ctx.strokeStyle="#172b3e";ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(x+10,y+30+bob,8,0,Math.PI*2);ctx.arc(x+39,y+30+bob,8,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle="#dceaf0";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x+10,y+30+bob);ctx.lineTo(x+24,y+30+bob);ctx.lineTo(x+39,y+30+bob);ctx.lineTo(x+10,y+30+bob);ctx.moveTo(x+24,y+30+bob);ctx.lineTo(x+19,y+17+bob);ctx.lineTo(x+31,y+17+bob);ctx.lineTo(x+39,y+30+bob);ctx.stroke();
    // frame
    ctx.strokeStyle="#e95f45";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+10,y+30+bob);ctx.lineTo(x+19,y+17+bob);ctx.lineTo(x+31,y+17+bob);ctx.lineTo(x+39,y+30+bob);ctx.lineTo(x+10,y+30+bob);ctx.stroke();
    // rider legs/body/head
    rect(x+21,y+8+bob,5,13,"#263e58");rect(x+17,y+18+bob,13,4,"#f3b34c");
    rect(x+23,y+3+bob,7,7,"#f2c29b");rect(x+21,y+1+bob,10,4,"#34465a");
    rect(x+26,y+11+bob,5,8,"#2f78a5");rect(x+28,y+17+bob,6,3,"#f3b34c");
    // handlebar
    rect(x+35,y+12+bob,8,2,"#263e58");
  }
  function drawObstacle(o){
    if(o.type==="cone"){
      rect(o.x+7,o.y,8,5,"#fff1ce");rect(o.x+4,o.y+5,14,5,"#f28b35");rect(o.x+7,o.y+10,8,9,"#f28b35");rect(o.x+2,o.y+19,18,6,"#d65c32");rect(o.x,o.y+26,22,4,"#6d4a3a");
    }else if(o.type==="barrier"){
      rect(o.x+3,o.y+5,28,7,"#f4e6c8");rect(o.x+6,o.y+5,6,7,"#e45b43");rect(o.x+18,o.y+5,6,7,"#e45b43");rect(o.x+7,o.y+12,4,22,"#8c654b");rect(o.x+24,o.y+12,4,22,"#8c654b");
    }else{
      rect(o.x,o.y+4,o.w,o.h-4,"#26384b");rect(o.x+5,o.y+2,o.w-10,3,"#192b3e");rect(o.x+7,o.y+7,o.w-14,2,"#637183");
    }
  }
  function draw(){
    drawBackground();
    obstacles.forEach(drawObstacle);
    particles.forEach(p=>rect(p.x,p.y,3,3,"#fff1bd"));
    drawPlayer();
    if(state==="title"||state==="over"){
      // decorative skyline sparkle
      rect(18,190,3,3,"#fff");rect(322,230,3,3,"#fff");
    }
  }
  function loop(now){
    if(state!=="playing")return;
    const dt=Math.min((now-last)/1000,.035);last=now;
    update(dt);draw();
    if(state==="playing")requestAnimationFrame(loop);else draw();
  }
  function idleLoop(){if(state!=="playing"){draw();requestAnimationFrame(idleLoop)}}
  canvas.addEventListener("pointerdown",e=>{e.preventDefault();jump()},{passive:false});
  $("startBtn").addEventListener("click",start);
  $("retryBtn").addEventListener("click",start);
  $("titleBtn").addEventListener("click",()=>{$("gameOverScreen").classList.add("hidden");$("titleScreen").classList.remove("hidden");state="title";reset();draw()});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="playing"){state="paused";$("pauseChip").style.display="block"}else if(!document.hidden&&state==="paused"){state="playing";$("pauseChip").style.display="none";last=performance.now();requestAnimationFrame(loop)}});
  reset();draw();
  // draw the title background once; the active game loop handles animation.
})();
