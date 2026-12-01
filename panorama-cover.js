(() => {
  const stage = document.querySelector('.experience');
  const cover = document.createElement('div');
  cover.className = 'pixel-cover';
  const frame = document.createElement('iframe');
  frame.title = 'Panorâmica 360° do AMAIA';
  frame.className = 'panorama-underlay';
  frame.allowFullscreen = true;
  frame.allow = 'fullscreen; xr-spatial-tracking; gyroscope; accelerometer';
  stage.prepend(frame);
  const media = [0, 2, 36, 101, 109, 212];
  function loadPanorama(index, number = media[index] + 1) {
    const base = location.protocol === 'file:' ? 'http://127.0.0.1:8879/visor-amaia.html' : 'visor-amaia.html';
    const url = new URL(base, location.href);
    url.searchParams.set('media-index', number);
    const tour = frame.contentDocument?.querySelector('iframe')?.contentWindow?.tour;
    if (tour) {
      try {
        const playlist = tour._getRootPlayer()?.mainPlayList;
        if (playlist && playlist.get('selectedIndex') >= 0) {
          if (playlist.get('selectedIndex') !== number - 1) tour.setMediaByIndex(number - 1);
          return;
        }
      } catch { /* The native viewer may still be starting. */ }
    }
    if (frame.src !== url.href) frame.src = url.href;
  }
  function openSharedScene() {
    const media = Number(new URLSearchParams(location.hash.slice(1)).get('media'));
    loadPanorama(0, Number.isInteger(media) && media >= 1 && media <= 224 ? media : 1);
  }
  openSharedScene();
  window.addEventListener('hashchange',openSharedScene);
  function reveal() {
    if (stage.classList.contains('cover-open') || cover.isConnected) return;
    for (const node of stage.querySelectorAll(':scope > .scene, :scope > .shade, :scope > .demo, :scope > .hero, :scope > .side-note')) {
      cover.append(node.cloneNode(true));
    }
    cover.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    cover.inert = true;
    stage.append(cover);
    const start = performance.now();
    function draw(now) {
      const progress = Math.min(1, (now-start)/850);
      if (progress >= 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        cover.remove();
        cover.replaceChildren();
        return;
      }
      const squares = [];
      for (let row=0; row<5; row++) for (let col=0; col<5; col++) {
        const t=Math.max(0,Math.min(1,(progress-((col*3+row*7)%9)/45)/0.8));
        const side=24*(1-t);
        const x=col*24+(2-col)*24*t+(24-side)/2;
        const y=row*24+(2-row)*24*t+(24-side)/2;
        squares.push('<rect x="'+x+'" y="'+y+'" width="'+side+'" height="'+side+'"/>');
      }
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">'+squares.join('')+'</svg>';
      cover.style.maskImage='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
      requestAnimationFrame(draw);
    }
    draw(start);
  }
  new MutationObserver(reveal).observe(stage,{attributes:true,attributeFilter:['class']});
  document.querySelector('.brand').onclick = e => { e.preventDefault(); setDrawerOpen(false); renderScene(0); loadPanorama(0); };
  new MutationObserver(() => loadPanorama(current)).observe(document.querySelector('#sceneNav'),{childList:true});
})();
