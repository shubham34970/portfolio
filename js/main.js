/**
 * Portfolio Website Accessibility & Interactivity Helper
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Accessibility & Theme Setup
    initTheme();
    
    // 2. Mobile Responsive Nav Menu Setup
    initMobileNav();

    // 3. Page-Specific Interactions
    if (document.querySelector('.skill-bar-inner')) {
        initAboutSkills();
    }
    
    if (document.getElementById('filter-announcer')) {
        initProjectsFilter();
    }
    
    if (document.getElementById('contact-form')) {
        initContactForm();
    }
});

/* ==========================================
   1. ACCESSIBLE THEME SWITCHING (LIGHT/DARK)
   ========================================== */
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;

    // Determine current theme from localStorage or system prefers-color-scheme
    const savedTheme = localStorage.getItem('portfolio-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

    // Apply theme
    setTheme(initialTheme);

    // Event listener for toggle button
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio-theme', theme);

    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        // Update label and screen reader description
        const nextTheme = theme === 'dark' ? 'light' : 'dark';
        themeToggleBtn.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
        
        // Update SVG icon title for screen readers
        const moonTitle = themeToggleBtn.querySelector('.theme-icon-moon title');
        const sunTitle = themeToggleBtn.querySelector('.theme-icon-sun title');
        if (moonTitle) moonTitle.textContent = "Moon icon representing Dark mode";
        if (sunTitle) sunTitle.textContent = "Sun icon representing Light mode";
    }
}

/* ==========================================
   2. ACCESSIBLE MOBILE MENU & FOCUS MANAGEMENT
   ========================================== */
function initMobileNav() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    if (!navToggle || !navMenu) return;

    const navLinks = navMenu.querySelectorAll('.nav-link');
    const firstFocusable = navToggle;
    const lastFocusable = navLinks[navLinks.length - 1];

    // Toggle menu visibility
    function toggleMenu(open) {
        const isCurrentlyExpanded = navToggle.getAttribute('aria-expanded') === 'true';
        const shouldOpen = open !== undefined ? open : !isCurrentlyExpanded;

        navToggle.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
        navMenu.classList.toggle('active', shouldOpen);

        if (shouldOpen) {
            // Prevent body scrolling when mobile navigation menu is open
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    navToggle.addEventListener('click', () => toggleMenu());

    // Handle keypress inside mobile navigation (Escape to close, Tab trap)
    document.addEventListener('keydown', (e) => {
        const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
        if (!isOpen) return;

        // Press Escape to Close mobile menu
        if (e.key === 'Escape') {
            toggleMenu(false);
            navToggle.focus();
        }

        // Focus Trap: lock navigation focus inside menu when mobile nav is open
        if (e.key === 'Tab') {
            const isTablet = window.innerWidth <= 768;
            if (!isTablet) return; // Only lock on mobile/tablet drawer

            if (e.shiftKey) { // Shift + Tab (navigating backwards)
                if (document.activeElement === firstFocusable) {
                    lastFocusable.focus();
                    e.preventDefault();
                }
            } else { // Tab (navigating forwards)
                if (document.activeElement === lastFocusable) {
                    firstFocusable.focus();
                    e.preventDefault();
                }
            }
        }
    });

    // Close mobile menu when nav link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            toggleMenu(false);
        });
    });
}

/* ==========================================
   3. ABOUT PAGE SKILLS ANIMATION
   ========================================== */
function initAboutSkills() {
    const skillsList = document.querySelectorAll('.skill-bar-inner');
    
    // Animate skill bars to correct widths
    skillsList.forEach(bar => {
        const targetPercent = bar.getAttribute('data-level');
        if (targetPercent) {
            // Slight timeout to let CSS rendering mount
            setTimeout(() => {
                bar.style.width = `${targetPercent}%`;
            }, 100);
        }
    });
}

/* ==========================================
   4. ACCESSIBLE PROJECTS FILTERING (ARIA STATE)
   ========================================== */
function initProjectsFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    const liveAnnouncer = document.getElementById('filter-announcer');

    if (filterButtons.length === 0 || projectCards.length === 0) return;

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const selectedCategory = button.getAttribute('data-filter');

            // 1. Update active states for filter buttons (aria-pressed)
            filterButtons.forEach(btn => {
                btn.setAttribute('aria-pressed', btn === button ? 'true' : 'false');
            });

            // 2. Filter projects and count visibility
            let visibleCount = 0;
            projectCards.forEach(card => {
                const projectCategories = card.getAttribute('data-category').split(' ');
                
                if (selectedCategory === 'all' || projectCategories.includes(selectedCategory)) {
                    card.style.display = 'flex';
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                }
            });

            // 3. Dynamic ARIA Live region announcement for screen readers
            if (liveAnnouncer) {
                const categoryText = button.textContent.trim();
                liveAnnouncer.textContent = `Showing ${visibleCount} ${categoryText} projects.`;
            }
        });
    });
}

/* ==========================================
   5. CONTACT FORM VALIDATION & ANNOUNCEMENTS
   ========================================== */
function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');
    if (!contactForm) return;

    const fields = [
        {
            element: document.getElementById('form-name'),
            errorMsg: document.getElementById('name-error'),
            validate: (value) => value.trim().length > 0 ? '' : 'Name is required.'
        },
        {
            element: document.getElementById('form-email'),
            errorMsg: document.getElementById('email-error'),
            validate: (value) => {
                if (value.trim().length === 0) return 'Email is required.';
                // RFC 5322 regex approximation
                const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
                return emailRegex.test(value) ? '' : 'Please enter a valid email address.';
            }
        },
        {
            element: document.getElementById('form-message'),
            errorMsg: document.getElementById('message-error'),
            validate: (value) => value.trim().length >= 10 ? '' : 'Message must be at least 10 characters long.'
        }
    ];

    // Helper to validate and update DOM semantic feedback
    function validateField(field, isSubmitting = false) {
        const value = field.element.value;
        const errorMessage = field.validate(value);

        if (errorMessage) {
            // Show error message and link to input via ARIA tags
            field.element.setAttribute('aria-invalid', 'true');
            field.errorMsg.textContent = errorMessage;
            field.errorMsg.classList.add('active');
            return false;
        } else {
            // Clear error and marks field as valid
            field.element.setAttribute('aria-invalid', 'false');
            field.errorMsg.textContent = '';
            field.errorMsg.classList.remove('active');
            return true;
        }
    }

    // Attach real-time validation on blur (prevents premature nagging)
    fields.forEach(field => {
        field.element.addEventListener('blur', () => validateField(field));
        
        // Clear errors as the user fixes them
        field.element.addEventListener('input', () => {
            if (field.element.getAttribute('aria-invalid') === 'true') {
                validateField(field);
            }
        });
    });

    // Form Submission Handling
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isFormValid = true;
        let firstInvalidElement = null;

        // Validate all fields
        fields.forEach(field => {
            const isValid = validateField(field, true);
            if (!isValid) {
                isFormValid = false;
                if (!firstInvalidElement) {
                    firstInvalidElement = field.element;
                }
            }
        });

        if (!isFormValid) {
            // Move focus to first invalid element to support screen readers/keyboard navigation
            if (firstInvalidElement) {
                firstInvalidElement.focus();
            }
            
            // Show submission error status
            if (formStatus) {
                formStatus.className = 'form-status-alert error';
                formStatus.innerHTML = '<span class="status-icon" aria-hidden="true">⚠️</span> Your form has errors. Please check the fields below and try again.';
                formStatus.focus();
            }
            return;
        }

        // Simulate sending mail (success state)
        if (formStatus) {
            formStatus.className = 'form-status-alert success';
            formStatus.innerHTML = '<span class="status-icon" aria-hidden="true">✅</span> Thank you! Your message has been sent successfully. I will get back to you shortly.';
            formStatus.focus();
            
            // Reset fields
            contactForm.reset();
            fields.forEach(field => {
                field.element.setAttribute('aria-invalid', 'false');
            });
        }
    });
}
