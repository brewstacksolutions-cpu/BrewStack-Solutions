/* ==========================================================================
   BREWSTACK CORE FRONTEND SCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons if loaded
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    /* ----------------------------------------------------------------------
       1. NAVBAR SCROLL EFFECT & MOBILE MENU TOGGLE
       ---------------------------------------------------------------------- */
    const navbar = document.querySelector('.navbar');
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.querySelector('.nav-links');

    // Add translucent navbar background on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            navbar?.classList.add('scrolled');
        } else {
            navbar?.classList.remove('scrolled');
        }
    });

    // Toggle dropdown mobile menu
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            menuToggle.classList.toggle('open');
        });

        // Close menu automatically on selecting a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                menuToggle.classList.remove('open');
            });
        });
    }

    /* ----------------------------------------------------------------------
       2. FAQ ACCORDION TOGGLE
       ---------------------------------------------------------------------- */
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        if (questionBtn) {
            questionBtn.addEventListener('click', () => {
                const isActive = item.classList.contains('active');

                // Close all other active dropdown items
                faqItems.forEach(i => i.classList.remove('active'));

                // Open active item if not already open
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });

    /* ----------------------------------------------------------------------
       3. CONTACT FORM SUBMISSION
       ---------------------------------------------------------------------- */
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Clear previous form status feedback
            if (formStatus) {
                formStatus.style.display = 'none';
                formStatus.textContent = '';
                formStatus.style.color = '';
            }

            // Retrieve form field values
            const name = document.getElementById('name')?.value.trim();
            const email = document.getElementById('email')?.value.trim();
            const rawPhone = document.getElementById('phone')?.value.trim() || '';
            const message = document.getElementById('message')?.value.trim();

            // Sanitize international phone numbers (retains leading '+' while stripping hyphens/spaces)
            const cleanedPhone = rawPhone.replace(/(?!^\+)[^\d]/g, '');

            // Construct payload for Express/Nodemailer backend
            const payload = {
                name: name,
                email: email,
                phone: cleanedPhone,
                message: message
            };

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Send Message';

            // Automatically route request to backend endpoint
            const API_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
                ? 'http://localhost:5000/api/contact'
                : '/api/contact';

            try {
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Sending...';
                }

                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    if (formStatus) {
                        formStatus.style.display = 'block';
                        formStatus.style.color = '#4ade80'; // Success green
                        formStatus.textContent = '✓ Message sent successfully! We will get back to you shortly.';
                    }
                    contactForm.reset();
                } else {
                    throw new Error(result.error || 'Server error occurred while sending message.');
                }
            } catch (error) {
                console.error('Submission error:', error);
                if (formStatus) {
                    formStatus.style.display = 'block';
                    formStatus.style.color = '#f87171'; // Error red
                    
                    if (error.message.includes('Failed to fetch')) {
                        formStatus.textContent = '✕ Server connection failed. Ensure your Node.js backend is running.';
                    } else {
                        formStatus.textContent = `✕ ${error.message}`;
                    }
                }
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                }
            }
        });
    }
});
