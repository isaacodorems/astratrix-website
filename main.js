/* ========================================
   Astratrix Main JavaScript
   Modules: Navigation, Interactions, Analytics
   Dependencies: None (Vanilla JS)
======================================== */

// ====== Page Navigation System ======
function showPage(pageName) {
  // Hide all pages
  document.querySelectorAll('.page-content').forEach(page => {
    page.classList.remove('active');
    page.setAttribute('aria-hidden', 'true');
  });
  
  // Update active nav link
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    link.removeAttribute('aria-current');
  });
  document.querySelectorAll(`a[onclick="showPage('${pageName}')"]`).forEach(link => {
    link.classList.add('active');
    link.setAttribute('aria-current', 'page');
  });
  
  // Show selected page
  const targetPage = document.getElementById(pageName + '-page');
  if (targetPage) {
    targetPage.classList.add('active');
    targetPage.removeAttribute('aria-hidden');
    
    // Focus management for accessibility
    const heading = targetPage.querySelector('h1');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus();
    }
    
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Refresh AOS animations
    if (typeof AOS !== 'undefined') {
      setTimeout(() => AOS.refresh(), 100);
    }
    
    // Track page view
    if (typeof plausible !== 'undefined') {
      plausible('Page View', { props: { page: pageName } });
    }
  }
  
  // Close mobile sheet
  closeMobileSheet();
}

// ====== Mobile Navigation ======
function toggleMobileSheet() {
  const sheet = document.querySelector('.mobile-sheet');
  const isOpen = sheet.classList.contains('open');
  
  if (isOpen) {
    closeMobileSheet();
  } else {
    openMobileSheet();
  }
}

function openMobileSheet() {
  const sheet = document.querySelector('.mobile-sheet');
  const toggle = document.querySelector('.mobile-toggle');
  
  sheet.classList.add('open');
  toggle.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  
  // Focus first link
  const firstLink = sheet.querySelector('a');
  if (firstLink) setTimeout(() => firstLink.focus(), 300);
}

function closeMobileSheet() {
  const sheet = document.querySelector('.mobile-sheet');
  const toggle = document.querySelector('.mobile-toggle');
  
  sheet.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

// Initialize mobile toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.mobile-toggle');
  if (toggle) {
    toggle.addEventListener('click', toggleMobileSheet);
  }
  
  // Close sheet on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileSheet();
  });
  
  // Close sheet on backdrop click
  document.querySelector('.mobile-sheet')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeMobileSheet();
  });
});

// ====== Header Scroll Effect ======
window.addEventListener('scroll', () => {
  const header = document.querySelector('.main-header');
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// ====== Solutions Filter ======
document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.tab');
  const cards = document.querySelectorAll('.service-card');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Update active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      const filter = tab.dataset.filter;
      
      // Filter cards
      cards.forEach(card => {
        if (filter === 'all' || card.dataset.category.includes(filter)) {
          card.style.display = 'flex';
          card.setAttribute('aria-hidden', 'false');
        } else {
          card.style.display = 'none';
          card.setAttribute('aria-hidden', 'true');
        }
      });
      
      // Track filter usage
      if (typeof plausible !== 'undefined') {
        plausible('Solutions Filter', { props: { filter } });
      }
    });
  });
});

// ====== Newsletter Form ======
function handleNewsletter(event) {
  event.preventDefault();
  const email = event.target.querySelector('input[type="email"]').value;
  
  // Track conversion
  if (typeof plausible !== 'undefined') {
    plausible('Newsletter Subscribe', { props: { email: email } });
  }
  
  // Show success
  alert('Thanks for subscribing! Check your inbox for the latest tech trends.');
  event.target.reset();
}

// ====== ROI Calculator ======
function showCalculator(service) {
  const modal = document.createElement('div');
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.className = 'calculator-modal';
  
  modal.innerHTML = `
    <div class="modal-content">
      <button class="modal-close" aria-label="Close calculator">&times;</button>
      <h2>ROI Calculator: ${service}</h2>
      <div id="calculator-form">
        <!-- Dynamic form fields based on service -->
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  modal.style.display = 'flex';
  
  // Track calculator open
  if (typeof plausible !== 'undefined') {
    plausible('Calculator Open', { props: { service } });
  }
  
  // Close modal
  modal.querySelector('.modal-close').addEventListener('click', () => {
    modal.remove();
  });
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

// ====== Plausible Analytics Setup ======
document.addEventListener('DOMContentLoaded', () => {
  // Initialize AOS
  if (typeof AOS !== 'undefined') {
    AOS.init({
      once: true,
      duration: 600,
      easing: 'ease-out-cubic',
      offset: 50
    });
  }
  
  // Track initial page view
  if (typeof plausible !== 'undefined') {
    plausible('Page View', { props: { page: 'home' } });
  }
});