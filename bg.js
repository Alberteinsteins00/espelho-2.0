(function(){
  // Starfield simples
  var canvas = document.getElementById('bgCanvas');
  if(!canvas) return;
  var ctx = canvas.getContext('2d');
  var stars = [];
  var numStars = 120;

  function resize(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function rand(min,max){ return Math.random()*(max-min)+min; }

  function init(){
    stars = [];
    for(var i=0;i<numStars;i++){
      stars.push({
        x: Math.random()*canvas.width,
        y: Math.random()*canvas.height,
        z: rand(0.2,1),
        size: rand(0.3,1.6)
      });
    }
  }

  function step(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    // fundo sutil
    var g = ctx.createLinearGradient(0,0,0,canvas.height);
    g.addColorStop(0,'#04050a');
    g.addColorStop(1,'#071022');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,canvas.width,canvas.height);

    for(var i=0;i<stars.length;i++){
      var s = stars[i];
      // movimento vertical proporcional ao z (profundidade)
      s.y += 0.6 * s.z;
      if(s.y > canvas.height){
        s.x = Math.random()*canvas.width;
        s.y = -5;
        s.z = rand(0.2,1);
        s.size = rand(0.3,1.6);
      }
      var alpha = 0.4 + 0.6 * s.z;
      ctx.fillStyle = 'rgba(255,255,255,'+alpha+')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * s.z * 1.8, 0, Math.PI*2);
      ctx.fill();
    }

    requestAnimationFrame(step);
  }

  window.addEventListener('resize', function(){
    resize();
    init();
  });

  // start
  resize();
  init();
  requestAnimationFrame(step);
})();
