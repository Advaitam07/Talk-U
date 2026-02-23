// ui.js - small UI helpers (blobs + subtle parallax)
(function () {
  // add decorative blobs to the page
  const blobs = [
    { color: '#00e0ff', size: 360, left: '8%', top: '6%' },
    { color: '#5b8cff', size: 220, left: '78%', top: '72%' }
  ];

  blobs.forEach((b, i) => {
    const el = document.createElement('div');
    el.className = 'bg-blob';
    el.style.width = b.size + 'px';
    el.style.height = b.size + 'px';
    el.style.left = b.left;
    el.style.top = b.top;
    el.style.background = `radial-gradient(circle at 30% 30%, ${b.color}, transparent 40%)`;
    el.style.borderRadius = '50%';
    el.style.zIndex = i === 0 ? 1 : 0;
    document.body.appendChild(el);
  });

  // small mouse parallax effect for blobs
  document.addEventListener('mousemove', (e) => {
    const ww = window.innerWidth;
    const wh = window.innerHeight;
    const nx = (e.clientX / ww - 0.5) * 2;
    const ny = (e.clientY / wh - 0.5) * 2;
    const elems = document.querySelectorAll('.bg-blob');
    elems.forEach((el, idx) => {
      const depth = idx === 0 ? 12 : 6;
      el.style.transform = `translate(${nx * depth}px, ${ny * depth}px)`;
    });
  });

  // subtle floating animation for video area
  const videoCard = document.querySelector('.preview .media');
  if (videoCard) {
    let t = 0;
    function floatAnim() {
      t += 0.01;
      videoCard.style.transform = `translateY(${Math.sin(t) * 6}px)`;
      requestAnimationFrame(floatAnim);
    }
    requestAnimationFrame(floatAnim);
  }

  // tweak header small button -- create mode toggle if not present
  const header = document.querySelector('header');
  if (header && !document.querySelector('.header-controls')) {
    const controls = document.createElement('div');
    controls.className = 'header-controls';
    controls.innerHTML = `<button class="small-btn" id="langToggleHeader">🌐 Hindi</button>`;
    header.appendChild(controls);
    const btn = document.getElementById('langToggleHeader');
    // when clicked, toggle languageMode button if exists, or dispatch a click
    btn.addEventListener('click', () => {
      const pageBtn = document.getElementById('langToggle');
      if (pageBtn) pageBtn.click();
    });
  }
})();
