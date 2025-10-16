(function(){
  var mirror = document.getElementById('mirror');
  var glass = mirror && mirror.querySelector('.mirror__glass');
  if(!mirror || !glass) return;

  var bounds = mirror.getBoundingClientRect();
  function onMove(e){
    var x = (e.clientX || (e.touches && e.touches[0].clientX)) - bounds.left;
    var y = (e.clientY || (e.touches && e.touches[0].clientY)) - bounds.top;
    var px = (x / bounds.width) - 0.5; // -0.5 .. 0.5
    var py = (y / bounds.height) - 0.5;
    var rx = py * 14; // inclinação
    var ry = px * -18;
    glass.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateZ(8px)';
  }

  function reset(){ glass.style.transform = ''; }

  window.addEventListener('mousemove', function(e){ bounds = mirror.getBoundingClientRect(); onMove(e); });
  window.addEventListener('touchmove', function(e){ bounds = mirror.getBoundingClientRect(); onMove(e); }, {passive:true});
  mirror.addEventListener('mouseleave', reset);
  mirror.addEventListener('touchend', reset);
})();
