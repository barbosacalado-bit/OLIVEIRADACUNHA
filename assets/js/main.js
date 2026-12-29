/**
 * ADVOCACIA OLIVEIRA DA CUNHA — ADVOCACIA ESPECIALIZADA
 * Main JavaScript Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Header Scroll Shadow & Blur
  const header = document.querySelector('.site-header');
  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Menu Toggle
  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const navMobileDrawer = document.querySelector('.mobile-nav-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (mobileBtn && navMobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      const isOpen = navMobileDrawer.classList.toggle('active');
      mobileBtn.setAttribute('aria-expanded', isOpen);
      document.body.classList.toggle('no-scroll', isOpen);
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMobileDrawer.classList.remove('active');
        document.body.classList.remove('no-scroll');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Smooth Scroll with Header Offset & Active Pill State
  const desktopNavLinks = document.querySelectorAll('.nav-desktop .nav-link');
  const setActiveNavLink = (targetHref) => {
    desktopNavLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === targetHref);
    });
  };

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      if (this.classList.contains('nav-link')) {
        setActiveNavLink(targetId);
      }

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // Scroll-spy para atualizar a pílula ativa conforme a seção visível
  const navTargets = Array.from(desktopNavLinks)
    .map(link => ({
      href: link.getAttribute('href'),
      el: document.querySelector(link.getAttribute('href'))
    }))
    .filter(item => item.el);

  const updateActiveOnScroll = () => {
    const scrollPos = window.scrollY + 140;
    const sortedTargets = [...navTargets].sort((a, b) => a.el.offsetTop - b.el.offsetTop);
    let currentHref = '#inicio';
    for (const item of sortedTargets) {
      if (item.el.offsetTop <= scrollPos) {
        currentHref = item.href;
      }
    }
    setActiveNavLink(currentHref);
  };
  window.addEventListener('scroll', updateActiveOnScroll, { passive: true });
  updateActiveOnScroll();

  // 4. Contact Form Handling & WhatsApp Integration
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('nome').value.trim();
      const phone = document.getElementById('telefone').value.trim();
      const email = document.getElementById('email').value.trim();
      const area = document.getElementById('area').value;
      const message = document.getElementById('mensagem').value.trim();

      if (!name || !phone) {
        alert('Por favor, preencha pelo menos seu nome e telefone/WhatsApp.');
        return;
      }

      // Prepara mensagem amigável para envio ou feedback
      const formattedText = `Olá, Advocacia Oliveira da Cunha. Meu nome é ${name}. Gostaria de atendimento na área de ${area}. Meu contato: ${phone}. Resumo da demanda: ${message || 'Não informado.'}`;
      
      // Feedback visual elegante
      if (formSuccess) {
        contactForm.style.display = 'none';
        formSuccess.style.display = 'block';
        
        // Botão para prosseguir direto no WhatsApp se desejar
        const waLink = document.getElementById('waDirectLink');
        if (waLink) {
          waLink.href = `https://wa.me/5511999999999?text=${encodeURIComponent(formattedText)}`;
        }
      }
    });
  }

  // 5. Scroll Reveal Animations (IntersectionObserver)
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  } else {
    // Fallback para navegadores legados
    revealElements.forEach(el => el.classList.add('is-revealed'));
  }

  // 6. Interação de curtida nos cards do Instagram
  document.querySelectorAll('.ig-like-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const baseCount = parseInt(btn.dataset.count || '0', 10);
      const isLiked = btn.classList.toggle('liked');
      const countEl = btn.querySelector('.ig-like-count');
      if (countEl) {
        countEl.textContent = isLiked ? baseCount + 1 : baseCount;
      }
    });
  });

  // 7. Expandir / Recolher todos os artigos jurídicos
  const articlesGrid = document.getElementById('articlesGrid');
  const toggleArticlesBtn = document.getElementById('toggleAllArticlesBtn');
  if (articlesGrid && toggleArticlesBtn) {
    toggleArticlesBtn.addEventListener('click', () => {
      const isExpanded = articlesGrid.classList.toggle('is-expanded');
      const labelEl = toggleArticlesBtn.querySelector('span');
      if (labelEl) {
        labelEl.textContent = isExpanded ? 'Mostrar Apenas Destaques' : 'Ver Todos os Artigos';
      }
    });
  }
});
