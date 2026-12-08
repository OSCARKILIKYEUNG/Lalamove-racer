const LANDSCAPE_KEY = 'lalamove_landscape_view';

export function createGameViewport(isMobile, onResize) {
  const frame = document.getElementById('game-viewport');
  const buttons = Array.from(document.querySelectorAll('[data-landscape-toggle]'));
  const view = { width: 0, height: 0, rotated: false };
  const visualViewport = isMobile ? window.visualViewport : null;
  let landscapeSelected = false;

  if (isMobile) {
    try { landscapeSelected = sessionStorage.getItem(LANDSCAPE_KEY) === '1'; }
    catch { /* The button still works when storage is unavailable. */ }
  }

  function update() {
    const physicalWidth = Math.max(1, Math.round(visualViewport?.width || window.innerWidth));
    const physicalHeight = Math.max(1, Math.round(visualViewport?.height || window.innerHeight));
    const portrait = window.innerWidth <= window.innerHeight;
    const rotated = isMobile && landscapeSelected && portrait;
    const width = rotated ? physicalHeight : physicalWidth;
    const height = rotated ? physicalWidth : physicalHeight;
    const landscape = width > height;
    const orientationChanged = rotated !== view.rotated || landscape !== (view.width > view.height);
    const resized = width !== view.width || height !== view.height;

    if (frame) {
      frame.style.setProperty('--game-width', width + 'px');
      frame.style.setProperty('--game-height', height + 'px');
      frame.classList.toggle('is-rotated', rotated);
      frame.classList.toggle('is-narrow', width <= 390);
      frame.classList.toggle('has-compact-touch', isMobile && (!landscape || width <= 520));
      frame.classList.toggle('has-small-touch', isMobile && width <= 350);
      frame.classList.toggle('is-short-landscape', isMobile && landscape && height <= 480);
    }
    for (const button of buttons) {
      button.hidden = !isMobile || (!portrait && !landscapeSelected);
      const label = rotated ? 'Portrait' : (landscapeSelected ? 'Auto rotate' : 'Landscape');
      if (button.textContent !== label) button.textContent = label;
    }

    view.width = width;
    view.height = height;
    view.rotated = rotated;
    if (resized || orientationChanged) onResize(orientationChanged);
  }

  if (isMobile) {
    for (const button of buttons) {
      button.addEventListener('click', () => {
        landscapeSelected = !landscapeSelected;
        try { sessionStorage.setItem(LANDSCAPE_KEY, landscapeSelected ? '1' : '0'); }
        catch { /* This page still retains the selection. */ }
        update();
      });
    }
    window.addEventListener('orientationchange', update, { passive: true });
    window.screen.orientation?.addEventListener?.('change', update);
    visualViewport?.addEventListener('resize', update, { passive: true });
  }
  window.addEventListener('resize', update, { passive: true });
  window.addEventListener('pageshow', update, { passive: true });
  update();
  return view;
}
