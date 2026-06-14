document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // MOBILE HAMBURGER MENU TOGGLE
  // ==========================================
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  const toggleMenu = () => {
    hamburgerBtn.classList.toggle('open');
    navMenu.classList.toggle('open');
    // Prevent scrolling when mobile menu is open
    document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
  };

  hamburgerBtn.addEventListener('click', toggleMenu);

  // Close menu when a link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('open')) {
        toggleMenu();
      }
    });
  });

  // ==========================================
  // SCROLL-ACTIVATED FADE-IN ANIMATIONS
  // ==========================================
  const fadeElements = document.querySelectorAll('.fade-in-element');

  const fadeObserverOptions = {
    root: null, // use viewport
    threshold: 0.1, // trigger when 10% of element is visible
    rootMargin: '0px 0px -50px 0px' // offset slightly to trigger before coming fully into view
  };

  const fadeObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Stop observing once animated
      }
    });
  }, fadeObserverOptions);

  fadeElements.forEach(element => {
    fadeObserver.observe(element);
  });

  // ==========================================
  // NAVBAR TRANSITION ON SCROLL & ACTIVE LINK
  // ==========================================
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');

  const handleScroll = () => {
    const scrollY = window.scrollY;

    // Toggle navbar dark background
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Dynamic active navigation state based on scroll position
    let currentSectionId = '';
    sections.forEach(section => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop - 120; // offset for navbar height

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', handleScroll);
  // Run once initially to set correct state
  handleScroll();
});
