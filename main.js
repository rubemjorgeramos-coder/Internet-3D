/* UI controls, navigation and step simulation logic */

(function () {
  const loader = document.getElementById('loader');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const navLinks = document.querySelectorAll('.nav-link');
  const stepBtns = document.querySelectorAll('.step-btn');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');

  const infoOrigin = document.getElementById('infoOrigin');
  const infoDest = document.getElementById('infoDest');
  const infoProto = document.getElementById('infoProto');
  const infoContent = document.getElementById('infoContent');

  // Step data for the packet info panel
  const stepsData = [
    {
      origin: 'Browser (utilizador)',
      dest: '—',
      proto: '—',
      content: 'URL: https://exemplo.com'
    },
    {
      origin: 'Cliente / OS',
      dest: 'Resolvedor DNS',
      proto: 'DNS (UDP 53)',
      content: 'Query A: exemplo.com'
    },
    {
      origin: 'Cliente',
      dest: 'Servidor (IP)',
      proto: 'TCP',
      content: 'SYN → SYN-ACK → ACK'
    },
    {
      origin: 'Cliente',
      dest: 'Servidor',
      proto: 'TLS 1.3',
      content: 'ClientHello → Certificado → Finished'
    },
    {
      origin: 'Cliente',
      dest: 'Servidor :443',
      proto: 'HTTPS / HTTP/2',
      content: 'GET / HTTP/1.1 · Host: exemplo.com'
    },
    {
      origin: 'Servidor',
      dest: 'Cliente',
      proto: 'HTTPS',
      content: '200 OK · text/html + assets'
    },
    {
      origin: 'Browser',
      dest: 'Ecrã',
      proto: 'DOM + CSSOM + Paint',
      content: 'Página renderizada'
    }
  ];

  let currentStep = 0;

  function setStep(index) {
    if (index < 0 || index >= stepsData.length) return;
    currentStep = index;

    stepBtns.forEach((btn, i) => {
      btn.classList.toggle('active', i === currentStep);
    });

    const data = stepsData[currentStep];
    infoOrigin.textContent = data.origin;
    infoDest.textContent = data.dest;
    infoProto.textContent = data.proto;
    infoContent.textContent = data.content;

    btnPrev.disabled = currentStep === 0;
    btnNext.disabled = currentStep === stepsData.length - 1;

    // Notify 3D scene if available
    if (window.Internet3D && typeof window.Internet3D.setStep === 'function') {
      window.Internet3D.setStep(currentStep);
    }
  }

  stepBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const step = parseInt(btn.dataset.step, 10);
      setStep(step);
    });
  });

  btnPrev.addEventListener('click', () => setStep(currentStep - 1));
  btnNext.addEventListener('click', () => setStep(currentStep + 1));

  // Mobile menu
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      nav.classList.toggle('open');
      const icon = menuToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
    });
  }

  // Active nav on scroll
  const sections = document.querySelectorAll('section[id]');
  function updateActiveNav() {
    const scrollY = window.scrollY + 80;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (link) {
        if (scrollY >= top && scrollY < top + height) {
          navLinks.forEach((l) => l.classList.remove('active'));
          link.classList.add('active');
        }
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // Hide loader when 3D is ready (or after timeout)
  function hideLoader() {
    if (loader) loader.classList.add('hidden');
  }

  window.addEventListener('Internet3DReady', hideLoader);
  // Fallback
  setTimeout(hideLoader, 4000);

  // Init first step
  setStep(0);
})();
