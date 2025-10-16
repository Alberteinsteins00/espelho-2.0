(function(){
  if(typeof THREE === 'undefined'){
    console.warn('Three.js não carregado. Verifique a conexão com CDN.');
    return;
  }

  var container = document.getElementById('threeContainer');
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(60, 800/600, 0.1, 1000);
  var renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
  renderer.setSize(800,600);
  // deixar claro que o fundo do renderer é transparente
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  // garantir que o canvas do renderer permita ver o fundo por trás
  renderer.domElement.style.background = 'transparent';

  camera.position.set(0, 6, 12);
  camera.lookAt(0,1,0);
  // câmera que segue o jogador (config)
  var camOffset = new THREE.Vector3(0, 6, 12); // posição relativa ao jogador
  var camLerp = 0.09; // suavização
  var camTarget = new THREE.Vector3();
  var camPos = new THREE.Vector3();
  var worldMinX = -30, worldMaxX = 30; // serão atualizados por spawnLevel

  // luz
  var hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
  hemi.position.set(0,50,0); scene.add(hemi);
  var dir = new THREE.DirectionalLight(0xffffff,0.6); dir.position.set(-5,10,5); scene.add(dir);

  // chão
  var groundMat = new THREE.MeshStandardMaterial({color:0x223344, metalness:0.1, roughness:0.9});
  var ground = new THREE.Mesh(new THREE.BoxGeometry(60,1,20), groundMat); ground.position.set(0,-0.5,0); scene.add(ground);

  // jogador
  var playerMat = new THREE.MeshStandardMaterial({color:0xffdf5c});
  var player = new THREE.Mesh(new THREE.BoxGeometry(1,1.6,1), playerMat); player.position.set(-8,0.8,0); scene.add(player);
  player.userData.vy = 0; player.userData.onGround = true;

  // meta
  var goalMat = new THREE.MeshStandardMaterial({color:0x33cc66});
  var goal = new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,1.2,16), goalMat); goal.position.set(18,0.6,0); scene.add(goal);

  var obstacles = [];
  function spawnLevel(l){
    // limpar obstáculos antigos
    obstacles.forEach(function(o){ scene.remove(o); }); obstacles = [];
    var num = Math.min(3 + l, 8);
    for(var i=0;i<num;i++){
      var box = new THREE.Mesh(new THREE.BoxGeometry(2+Math.random()*3, 0.6, 2+Math.random()*1.2), new THREE.MeshStandardMaterial({color:0x776655}));
      var x = -4 + i*4 + Math.random()*2; box.position.set(x, 0.3 + Math.random()*1.2, (Math.random()-0.5)*4);
      scene.add(box); obstacles.push(box);
    }
    goal.position.x = -4 + num*4 + 6;
    player.position.set(-8,0.8,0); player.userData.vy = 0; player.userData.onGround = true;
    // atualizar limites do mundo para a câmera seguir sem ultrapassar
    worldMinX = -20;
    worldMaxX = Math.max(goal.position.x + 10, 20);
  }

  var level = 1, maxLevel = 5;
  var keys = {};
  var running = false, paused = false;

  function update(dt){
    if(!running || paused) return;
    // movement input (X/Z)
    var speed = 4 + level*0.2;
    var ix = 0, iz = 0;
    if(keys['ArrowLeft'] || keys['a'] || keys['A']) ix -= 1;
    if(keys['ArrowRight'] || keys['d'] || keys['D']) ix += 1;
    if(keys['ArrowUp'] || keys['w'] || keys['W']) iz -= 1;
    if(keys['ArrowDown'] || keys['s'] || keys['S']) iz += 1;
    // normalize diagonal
    var len = Math.sqrt(ix*ix + iz*iz);
    if(len > 0){ ix /= len; iz /= len; }
    // apply velocity
    player.userData.vx = ix * speed;
    player.userData.vz = iz * speed;
    player.position.x += player.userData.vx * dt;
    player.position.z += player.userData.vz * dt;
  // gravity/jump
  player.userData.vy -= 30 * dt;
  player.position.y += player.userData.vy * dt;
    if(player.position.y <= 0.8){ player.position.y = 0.8; player.userData.vy = 0; player.userData.onGround = true; }

    // simple reach goal
    var dx = player.position.x - goal.position.x;
    var dz = player.position.z - goal.position.z;
    if(Math.sqrt(dx*dx + dz*dz) < 1.2){ level++; if(level>maxLevel){ running=false; showMessage('Você venceu (3D)!'); } else { showMessage('Fase ' + level); spawnLevel(level); } }

    // atualizar câmera após mover jogador
    updateCamera(dt);
  }

  // câmera segue o jogador com suavização e limites
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function updateCamera(dt){
    // alvo da câmera: acima e atrás do jogador
    camTarget.set(player.position.x, player.position.y + 1.4, player.position.z);
    // posição desejada baseado no jogador
    camPos.copy(camTarget).add(camOffset);
    // limitar posição x da câmera dentro dos limites do mundo
    camPos.x = clamp(camPos.x, worldMinX + camOffset.x, worldMaxX - camOffset.x);
    // suavizar
    camera.position.lerp(camPos, camLerp);
    // a câmera olha um pouco à frente do jogador para dar sensação de movimento
    var lookAt = new THREE.Vector3(player.position.x + (player.userData.vx||0)*0.6, player.position.y + 1.0, player.position.z);
    // suavizar lookAt usando lerp no objeto temporário
    var curLook = new THREE.Vector3();
    camera.getWorldDirection(curLook); // direction vector
    // compute current look position approximately
    var currentLookPos = new THREE.Vector3().copy(camera.position).add(curLook.multiplyScalar(10));
    currentLookPos.lerp(lookAt, camLerp);
    camera.lookAt(currentLookPos);
  }

  var msgTimer=0, messageText=''; function showMessage(t){ messageText=t; msgTimer=120; console.log(t); }

  function render(){
    renderer.render(scene,camera);
    // HUD overlay draw using DOM
    if(msgTimer>0){ msgTimer--; }
  }

  // loop
  var last = performance.now();
  function loop(){ var now = performance.now(); var dt = (now - last)/1000; last = now; update(dt); render(); requestAnimationFrame(loop); }
  loop();

  // API
  function start(){ running=true; paused=false; showMessage('Jogo 3D iniciado'); }
  function restart(){ level=1; spawnLevel(1); running=true; paused=false; }

  window.game = { start:start, restart:restart, pause:function(){paused=true;}, isRunning:function(){return running;} };

  // input
  window.addEventListener('keydown', function(e){ keys[e.key]=true; if(e.key===' '|| e.key==='Spacebar'){ if(player.userData.onGround){ player.userData.vy = 9; player.userData.onGround = false; } } if(e.key==='r'||e.key==='R'){ restart(); } });
  window.addEventListener('keyup', function(e){ keys[e.key]=false; });

  // init
  spawnLevel(level);

})();
