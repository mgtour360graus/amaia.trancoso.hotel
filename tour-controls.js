(() => {
  const frame = document.querySelector('.panorama-underlay');
  const fullscreen = document.querySelector('#tourFullscreen');
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { notify('O navegador não permitiu usar a tela cheia.'); }
  };
  document.addEventListener('fullscreenchange', () => {
    const active = Boolean(document.fullscreenElement);
    const label = active ? 'Sair da tela cheia' : 'Entrar em tela cheia';
    fullscreen.setAttribute('aria-pressed', String(active));
    fullscreen.setAttribute('aria-label', label);
    fullscreen.title = label;
  });
  const vr = document.querySelector('#tourVR');
  const share = document.querySelector('#tourShare');
  const sound = document.querySelector('#tourAudio');
  let soundEnabled;
  const viewerOrigin = new URL(frame.src).origin;
  let scene = null;
  const status = document.createElement('div');
  status.setAttribute('role','status');
  status.className = 'control-status';
  document.body.append(status);
  let timer;
  function notify(message) {
    status.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 3500);
  }
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.origin !== viewerOrigin) return;
    if (event.data?.type === 'amaia-active-scene') scene = event.data.scene;
    if (event.data?.type === 'amaia-sound-state') {
      soundEnabled = event.data.enabled;
      const label = soundEnabled ? 'Desativar áudio' : 'Ativar áudio';
      sound.setAttribute('aria-label',label);
      sound.querySelector('span').textContent = label;
      sound.setAttribute('aria-pressed',String(soundEnabled));
    }
    if (event.data?.type === 'amaia-vr-state') vr.setAttribute('aria-pressed', String(event.data.active));
  });
  vr.onclick = () => {
    if (scene === null) return notify('Aguarde o carregamento da panorâmica.');
    frame.contentWindow.postMessage({type:'amaia-toggle-vr'},viewerOrigin);
  };
  sound.onclick = () => {
    if (scene === null || soundEnabled === undefined) return notify('Aguarde o carregamento da panorâmica.');
    frame.contentWindow.postMessage({type:'amaia-set-mute', muted:soundEnabled},viewerOrigin);
  };
  share.onclick = async () => {
    if (scene === null) return notify('Aguarde o carregamento da panorâmica.');
    const url = 'https://mgtour360graus.github.io/amaia.trancoso.hotel/#media=' + (scene+1);
    try {
      await navigator.clipboard.writeText(url);
      notify('Link deste ambiente copiado.');
    } catch(error) {
      if (error.name !== 'AbortError') window.prompt('Copie o link deste ambiente',url);
    }
  };
})();
