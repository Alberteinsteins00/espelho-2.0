// Jogo simples fase-a-fase
(function(){
  var canvas = document.getElementById('gameCanvas');
  var ctx = canvas.getContext('2d');
  var width = canvas.width;
  var height = canvas.height;

  var level = 1;
  var maxLevel = 5;
  var player = { x: 50, y: height-40, w: 24, h: 32, vx:0, vy:0, onGround:false };
  var gravity = 0.8;
  var keys = {};
  var goal = null;
  var obstacles = [];
  var paused = false;

  function resizeCanvas(){
    // manter tamanho fixo do canvas definido no HTML
  }

  function spawnLevel(l){
    obstacles = [];
    var numObstacles = Math.min(3 + l, 8);
    for(var i=0;i<numObstacles;i++){
      var ow = 40 + Math.random()*60;
      var ox = 160 + i*90 + Math.random()*40;
      var oy = height - (20 + Math.random()*80);
      obstacles.push({x:ox,y:oy,w:ow,h:12});
    }
    goal = { x: 160 + numObstacles*90, y: height-80, r: 12 };
    player.x = 40; player.y = height-40; player.vx = 0; player.vy = 0; player.onGround = false;
  }

  function update(){
    if(paused) return;
    // input
    var speed = 3.6 + level*0.2;
    if(keys['ArrowLeft'] || keys['a'] || keys['A']) player.vx = -speed;
    else if(keys['ArrowRight'] || keys['d'] || keys['D']) player.vx = speed;
    else player.vx = 0;
    if((keys[' '] || keys['Spacebar']) && player.onGround){ player.vy = -12 - level*0.6; player.onGround = false; }

    // physics
    player.vy += gravity;
    player.x += player.vx;
    player.y += player.vy;

    // floor
    if(player.y + player.h > height){ player.y = height - player.h; player.vy = 0; player.onGround = true; }

    // collisions with obstacles (very simple AABB topo)
    obstacles.forEach(function(o){
      if(player.x + player.w > o.x && player.x < o.x + o.w && player.y + player.h > o.y && player.y < o.y + o.h){
        // land on top
        if(player.vy > 0){ player.y = o.y - player.h; player.vy = 0; player.onGround = true; }
      }
    });

    // reach goal
    var dx = (player.x + player.w/2) - goal.x;
    var dy = (player.y + player.h/2) - goal.y;
    var dist = Math.sqrt(dx*dx+dy*dy);
    if(dist < goal.r + 8){
      level++;
      if(level > maxLevel){ paused = true; showMessage('Você venceu!'); }
      else { showMessage('Fase ' + level); spawnLevel(level); }
    }

    // keep player inside left/right
    player.x = Math.max(0, Math.min(width-player.w, player.x));
  }

  function draw(){
    // background translucent to show bgCanvas
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle = 'rgba(4,6,12,0.35)';
    ctx.fillRect(0,0,width,height);

    // ground
    ctx.fillStyle = '#223';
    ctx.fillRect(0,height-16,width,16);

    // obstacles
    ctx.fillStyle = '#664';
    obstacles.forEach(function(o){ ctx.fillRect(o.x,o.y,o.w,o.h); });

    // goal
    ctx.fillStyle = '#3f3';
    ctx.beginPath(); ctx.arc(goal.x, goal.y, goal.r, 0, Math.PI*2); ctx.fill();

    // player
    ctx.fillStyle = '#ffdf5c';
    ctx.fillRect(player.x, player.y, player.w, player.h);

    // HUD
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '18px sans-serif';
    ctx.fillText('Fase: ' + level + (paused ? ' (pausado)' : ''), 12, 28);

    if(paused){ ctx.font = '28px sans-serif'; ctx.fillText('Pressione R para reiniciar', width/2-140, height/2); }
  }

  function loop(){ update(); draw(); requestAnimationFrame(loop); }

  // messages simples
  var msgTimer = 0; function showMessage(t){ msgTimer = 120; /* 2s */ console.log(t); }

  // input
  window.addEventListener('keydown', function(e){ keys[e.key]=true; if(e.key==='r' || e.key==='R'){ if(paused){ level=1; paused=false; spawnLevel(1); } } });
  window.addEventListener('keyup', function(e){ keys[e.key]=false; });

  // start
  spawnLevel(level);
  loop();

})();
