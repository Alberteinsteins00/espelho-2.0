(function(){
	var menu = document.getElementById('menu');
	var btnStart = document.getElementById('btnStart');
	var btnRestart = document.getElementById('btnRestart');
	if(!menu || !btnStart || !btnRestart) return;

	function hideMenu(){ menu.style.display = 'none'; }
	function showMenu(){ menu.style.display = 'flex'; }

	btnStart.addEventListener('click', function(){
		if(window.game && window.game.start) window.game.start();
		hideMenu();
	});

	btnRestart.addEventListener('click', function(){
		if(window.game && window.game.restart) window.game.restart();
		hideMenu();
	});

	// permitir Enter para começar
	window.addEventListener('keydown', function(e){ if(e.key === 'Enter' && menu.style.display !== 'none'){ if(window.game && window.game.start) window.game.start(); hideMenu(); } });

	// inicialmente o menu fica visível (CSS controla layout)
})();
