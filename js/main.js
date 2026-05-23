/* ==========================================================================
   Tumpa Das Portfolio - Frontend Interactivity (JS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initTheme();
  initTypewriter();
  initSkillsWorkspace();
  initProjectViewports();
  initScrollAnimations();
  initContactForm();
  initPortraitTilt();
  initMagneticButtons();
});

/* ==========================================================================
   1. Custom Cursor & Interactive Magnetic Effects
   ========================================================================== */
function initCursor() {
  const cursor = document.getElementById('custom-cursor');
  const cursorOutline = document.getElementById('custom-cursor-outline');
  const orbCursor = document.getElementById('orb-cursor');

  if (!cursor || !cursorOutline) return;

  let mouseX = 0;
  let mouseY = 0;
  let cursorX = 0;
  let cursorY = 0;
  let outlineX = 0;
  let outlineY = 0;

  // Track mouse coordinates
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Make cursor immediately follow mouse
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
    
    // Show background tracking orb
    if (orbCursor) {
      orbCursor.style.opacity = '1';
      // Smooth follow for background orb
      orbCursor.style.left = (mouseX - 150) + 'px';
      orbCursor.style.top = (mouseY - 150) + 'px';
    }
  });

  // Smooth lerp (interpolation) loop for the cursor outline
  function updateOutline() {
    // Lerp formulas
    outlineX += (mouseX - outlineX) * 0.15;
    outlineY += (mouseY - outlineY) * 0.15;

    cursorOutline.style.left = outlineX + 'px';
    cursorOutline.style.top = outlineY + 'px';

    requestAnimationFrame(updateOutline);
  }
  requestAnimationFrame(updateOutline);

  // Add hover states for interactive elements
  const hoverElements = document.querySelectorAll('a, button, .control-btn, .tab-btn, .social-btn, .portrait-frame');
  hoverElements.forEach(elem => {
    elem.addEventListener('mouseenter', () => {
      cursor.classList.add('hovered');
      cursorOutline.classList.add('hovered');
    });
    elem.addEventListener('mouseleave', () => {
      cursor.classList.remove('hovered');
      cursorOutline.classList.remove('hovered');
    });
  });

  // Hide cursor on mouseout
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
    cursorOutline.style.opacity = '0';
    if (orbCursor) orbCursor.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
    cursorOutline.style.opacity = '1';
  });
}

/* ==========================================================================
   2. Light / Dark Theme Management
   ========================================================================== */
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;

  // Retrieve saved theme preference, defaulting to dark
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });
}

/* ==========================================================================
   3. Hero Text Typing Animation
   ========================================================================== */
function initTypewriter() {
  const target = document.getElementById('typewriter-text');
  if (!target) return;

  const roles = ["UI/UX Designer", "3D Animator", "Visual Storyteller"];
  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  function type() {
    const currentRole = roles[roleIdx];
    
    if (isDeleting) {
      // Deleting characters
      target.textContent = currentRole.substring(0, charIdx - 1);
      charIdx--;
      typingSpeed = 50; // Delete faster
    } else {
      // Typing characters
      target.textContent = currentRole.substring(0, charIdx + 1);
      charIdx++;
      typingSpeed = 100; // Normal typing speed
    }

    // Toggle states
    if (!isDeleting && charIdx === currentRole.length) {
      isDeleting = true;
      typingSpeed = 1500; // Wait before starting deletion
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      typingSpeed = 500; // Pause before typing next word
    }

    setTimeout(type, typingSpeed);
  }

  // Start the animation loop
  setTimeout(type, 1000);
}

/* ==========================================================================
   4. Interactive Skills Workspace Panel
   ========================================================================== */
function initSkillsWorkspace() {
  const tabs = document.querySelectorAll('.tab-btn');
  const contents = document.querySelectorAll('.tab-content');

  // Handle Tab Switch Click
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTab = tab.getAttribute('data-tab');

      // Update active tabs
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Update active content
      contents.forEach(content => {
        content.classList.remove('active');
        if (content.id === targetTab) {
          content.classList.add('active');
          // Trigger progress bar animations for newly shown skills
          animateProgressBars(content);
        }
      });
    });
  });

  // Helper to animate progress bars inside the active tab
  function animateProgressBars(container) {
    const fills = container.querySelectorAll('.skill-progress-fill');
    fills.forEach(fill => {
      // Set to 0 first to reset, then animate
      fill.style.width = '0%';
      setTimeout(() => {
        const targetPercent = fill.getAttribute('data-progress');
        fill.style.width = targetPercent;
      }, 50);
    });
  }

  // Trigger initial progress animation for default tab (UI/UX) when section is visible
  const skillsSection = document.getElementById('skills');
  if (skillsSection) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const activeContent = document.querySelector('.tab-content.active');
          if (activeContent) {
            animateProgressBars(activeContent);
          }
          // Unobserve after animating once
          observer.unobserve(skillsSection);
        }
      });
    }, { threshold: 0.15 });
    
    observer.observe(skillsSection);
  }
}

/* ==========================================================================
   5. Interactive Projects Viewport Filters
   ========================================================================== */
function initProjectViewports() {
  const controls = document.querySelectorAll('.viewport-controls');

  controls.forEach(controlPanel => {
    const pId = controlPanel.getAttribute('data-project');
    const buttons = controlPanel.querySelectorAll('.control-btn');
    const display = document.getElementById(`viewport-${pId}`);

    if (!display) return;

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle button states
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Apply viewport CSS classes (e.g. blueprint, wireframe, or normal)
        const mode = btn.getAttribute('data-mode');
        display.className = 'viewport-display'; // Reset class
        
        if (mode !== 'render') {
          display.classList.add(mode);
        }
      });
    });
  });
}

/* ==========================================================================
   6. Scroll Animations & Navigation Sticky/Progress
   ========================================================================== */
function initScrollAnimations() {
  const header = document.getElementById('header');
  const backToTop = document.getElementById('back-to-top');
  const scrollElements = document.querySelectorAll('.fade-in-scroll');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');

  // Sticky Header and Back To Top triggers on scroll
  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY;

    // Header stickiness
    if (scrollPos > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Back to top button visibility
    if (scrollPos > 500) {
      backToTop.classList.add('active');
    } else {
      backToTop.classList.remove('active');
    }

    // Update active nav link based on scroll position
    updateActiveNavLink(scrollPos);

    // Update vertical education timeline visual connector progress
    updateTimelineProgress();
  });

  // Mobile Menu Toggle
  const mobileToggle = document.getElementById('mobile-nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      mobileToggle.innerHTML = navMenu.classList.contains('active') ? '&#10005;' : '&#9776;'; // X or Hamburger
    });

    // Close menu when clicking links
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        mobileToggle.innerHTML = '&#9776;';
      });
    });
  }

  // Smooth scroll links active highlight update helper
  function updateActiveNavLink(scrollPos) {
    let currentSectionId = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 150;
      const sectionHeight = section.offsetHeight;
      
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    if (currentSectionId) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
          link.classList.add('active');
        }
      });
    }
  }

  // Fade-in elements when visible on scroll (Intersection Observer)
  const elementObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        elementObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  scrollElements.forEach(elem => {
    elementObserver.observe(elem);
  });

  // Back to Top Click
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // Visual Education Timeline Progress Line Tracking
  const timelineProgress = document.getElementById('timeline-progress');
  const timelineItems = document.querySelectorAll('.timeline-item');

  function updateTimelineProgress() {
    if (!timelineProgress || timelineItems.length === 0) return;

    const timelineSection = document.getElementById('education');
    if (!timelineSection) return;

    const rect = timelineSection.getBoundingClientRect();
    const sectionHeight = rect.height;
    
    // Calculate how much of the education section has scrolled past the viewport center
    const viewportHeight = window.innerHeight;
    const scrollPoint = viewportHeight / 2;
    
    let progressPercent = 0;
    
    if (rect.top <= scrollPoint) {
      const scrolledInPixels = scrollPoint - rect.top;
      // Subtract buffer for padding
      progressPercent = Math.min((scrolledInPixels / (sectionHeight - 200)) * 100, 100);
      progressPercent = Math.max(progressPercent, 0);
    }
    
    timelineProgress.style.height = `${progressPercent}%`;

    // Active nodes on scroll triggers
    timelineItems.forEach(item => {
      const itemRect = item.getBoundingClientRect();
      if (itemRect.top <= scrollPoint) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }
}

/* ==========================================================================
   7. Contact Form Handling & Validations
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (!form || !formStatus) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Reset status classes
    formStatus.className = 'form-status';
    formStatus.textContent = '';

    // Extract input fields
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const subject = document.getElementById('subject');
    const message = document.getElementById('message');

    // Validation checks
    let isValid = true;
    let errorMessage = '';

    if (!name.value.trim()) {
      isValid = false;
      errorMessage = 'Please enter your name.';
      name.focus();
    } else if (!email.value.trim() || !validateEmail(email.value)) {
      isValid = false;
      errorMessage = 'Please enter a valid email address.';
      email.focus();
    } else if (!subject.value.trim()) {
      isValid = false;
      errorMessage = 'Please enter a subject.';
      subject.focus();
    } else if (!message.value.trim()) {
      isValid = false;
      errorMessage = 'Please enter your message.';
      message.focus();
    }

    if (!isValid) {
      formStatus.classList.add('error');
      formStatus.textContent = errorMessage;
      return;
    }

    // Simulated API send state
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitBtnText = submitBtn.querySelector('span');
    const originalText = submitBtnText.textContent;
    
    submitBtn.disabled = true;
    submitBtnText.textContent = 'Transmitting Message...';

    setTimeout(() => {
      // Simulated response success
      formStatus.classList.add('success');
      formStatus.textContent = `Thank you, ${name.value}! Your message has been sent successfully. Tumpa will get back to you shortly.`;
      
      // Clear form inputs
      form.reset();
      
      submitBtn.disabled = false;
      submitBtnText.textContent = originalText;
    }, 1800);
  });

  // Regex validation check for email pattern
  function validateEmail(email) {
    const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase().trim());
  }
}

/* ==========================================================================
   8. Interactive Portrait 3D Card Tilt Effect
   ========================================================================== */
function initPortraitTilt() {
  const frame = document.querySelector('.portrait-frame');
  const container = document.querySelector('.portrait-container');
  const glow = document.querySelector('.portrait-glow');

  if (!frame || !container || !glow) return;

  frame.addEventListener('mousemove', (e) => {
    const rect = frame.getBoundingClientRect();
    const x = e.clientX - rect.left; // x coordinate within element
    const y = e.clientY - rect.top;  // y coordinate within element

    // Calculate normalized positions (between -1 and 1)
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    const dx = (x - xc) / xc; 
    const dy = (y - yc) / yc; 

    // Calculate dynamic tilt (max 12deg tilt angle)
    const rotateX = -dy * 12;
    const rotateY = dx * 12;

    // Apply rapid transition while tracking mouse
    container.style.transition = 'transform 0.08s ease-out';
    glow.style.transition = 'transform 0.08s ease-out, opacity 0.08s ease-out';

    // Apply tilt translation to card container and pull it forward in 3D space
    container.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03) translateZ(20px)`;
    
    // Shift glow background in opposite direction for parallax effect
    glow.style.transform = `translate(${dx * 18}px, ${dy * 18}px) scale(1.05)`;
    glow.style.opacity = '0.65';
  });

  frame.addEventListener('mouseleave', () => {
    // Reset properties with slower smooth transition on leave
    container.style.transition = 'transform 0.5s ease';
    glow.style.transition = 'transform 0.5s ease, opacity 0.5s ease';
    
    container.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1) translateZ(0px)';
    glow.style.transform = 'translate(0px, 0px) scale(1)';
    glow.style.opacity = '0.4';
  });
}

/* ==========================================================================
   9. Interactive Magnetic Buttons Effect
   ========================================================================== */
function initMagneticButtons() {
  const buttons = document.querySelectorAll('.btn, .social-btn, .theme-toggle-btn');

  buttons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - (rect.width / 2);
      const y = e.clientY - rect.top - (rect.height / 2);

      // Disable default transitions for snappy mouse tracking
      btn.style.transition = 'transform 0.08s ease-out';
      
      // Magnetic pull (translate button up to 35% of vector distance)
      btn.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px)`;
      
      const span = btn.querySelector('span');
      if (span) {
        span.style.transition = 'transform 0.08s ease-out';
        // Subtly translate text inside button slightly more for relative movement
        span.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
      }
    });

    btn.addEventListener('mouseleave', () => {
      // Re-enable smooth transition and reset translation
      btn.style.transition = 'transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)';
      btn.style.transform = 'translate(0px, 0px)';
      
      const span = btn.querySelector('span');
      if (span) {
        span.style.transition = 'transform 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)';
        span.style.transform = 'translate(0px, 0px)';
      }
    });
  });
}
