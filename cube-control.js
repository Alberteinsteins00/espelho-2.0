// Controle para pausar/retomar e controlar por teclado o cubo 3D
(function(){
  var btn = document.getElementById('toggleSpin');
  var cube = document.querySelector('.cube');
  var sceneEl = document.querySelector('.scene');
  if(!btn || !cube) return;

  // estado base de rotação (deg)
  var baseRx = -20;
  var baseRy = 20;
  var rx = baseRx;
  var ry = baseRy;
  var step = 10; // graus por tecla
  // deslocamento lateral (px)
  var tx = 0;
  var stepX = 24; // pixels por tecla
  var maxOffset = 0;

  function computeMaxOffset(){
    if(!sceneEl) return 0;
    // limita o deslocamento para dentro da janela (margem de 10px)
    var max = Math.floor((window.innerWidth - sceneEl.offsetWidth)/2) - 10;
    return Math.max(0, max);
  }

  function updateButton(paused) {
    btn.textContent = paused ? 'Retomar' : 'Pausar';
  }

  function applyTransform() {
    // Aplica transform inline (quando pausado ou controlado manualmente)
    cube.style.transform = 'translateZ(-100px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
  }

  function applySceneTransform(){
    if(!sceneEl) return;
    // limitar tx
    tx = Math.max(-maxOffset, Math.min(maxOffset, tx));
    sceneEl.style.transform = 'translateX(' + tx + 'px)';
  }

  function setPaused(p) {
    if (p) {
      cube.classList.add('paused');
      // quando pausado, garantimos que o transform atual seja aplicado
      applyTransform();
    } else {
      cube.classList.remove('paused');
      // quando retomar, removemos o estilo inline para deixar a animação assumir
      cube.style.transform = '';
    }
    updateButton(p);
  }

  // Click no botão: alterna pausa
  btn.addEventListener('click', function(){
    var paused = cube.classList.toggle('paused');
    updateButton(paused);
    if (paused) applyTransform(); else cube.style.transform = '';
  });

  // Teclado: setas para rotacionar, Space para alternar spin, R para resetar
  window.addEventListener('keydown', function(e){
    // evitar interferir com inputs (se houver)
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement.isContentEditable) return;

    var handled = false;

    switch (e.key) {
      case 'ArrowUp':
        rx -= step; handled = true; break;
      case 'ArrowDown':
        rx += step; handled = true; break;
      case 'ArrowLeft':
        if (e.shiftKey) { tx -= stepX; handled = true; break; }
        ry -= step; handled = true; break;
      case 'ArrowRight':
        if (e.shiftKey) { tx += stepX; handled = true; break; }
        ry += step; handled = true; break;
      case 'a':
      case 'A':
        tx -= stepX; handled = true; break;
      case 'd':
      case 'D':
        tx += stepX; handled = true; break;
      case ' ':
      case 'Spacebar': // some browsers
        // alterna pausa/retomar
        e.preventDefault();
        var isPaused = cube.classList.toggle('paused');
        updateButton(isPaused);
        if (isPaused) applyTransform(); else cube.style.transform = '';
        return;
      case 'r':
      case 'R':
        rx = baseRx; ry = baseRy; handled = true; break;
    }

    if (handled) {
      e.preventDefault();
      // ao usar setas/texto, pausamos a animação para controlar manualmente
      if (!cube.classList.contains('paused')) {
        cube.classList.add('paused');
        updateButton(true);
      }
      applyTransform();
      // aplicar deslocamento lateral
      maxOffset = computeMaxOffset();
      applySceneTransform();
    }
  });

  // recalcular limites ao redimensionar
  window.addEventListener('resize', function(){
    maxOffset = computeMaxOffset();
    applySceneTransform();
  });

  // inicializa limites
  maxOffset = computeMaxOffset();

})();
