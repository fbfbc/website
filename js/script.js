// 1. Mobile Menu Toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const navbar = document.getElementById('navbar');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        const isHidden = window.getComputedStyle(mobileMenu).display === 'none';
        if (isHidden) {
            mobileMenu.style.display = 'flex';
        } else {
            mobileMenu.style.display = 'none';
        }
    });
}

// 4. Navbar Background on Scroll
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// ============================================================
// SCROLL SPY (Highlight Nav Link) - NEW SECTION
// ============================================================

const navSpyOptions = {
    root: null,
    // This margin creates a "line" roughly 30% from the top of the screen.
    // The event triggers when a section crosses this line.
    rootMargin: '-30% 0px -60% 0px', 
    threshold: 0
};

const navSpyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            updateActiveNavLink(id);
        }
    });
}, navSpyOptions);

function updateActiveNavLink(id) {
    // 1. Remove active class from all links
    document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(link => {
        link.classList.remove('nav-link-active');
    });

    // 2. Add active class to the link matching the current section ID
    if (id) {
        const activeLinks = document.querySelectorAll(`.nav-links a[href="#${id}"], .mobile-menu a[href="#${id}"]`);
        activeLinks.forEach(link => {
            link.classList.add('nav-link-active');
        });
    }
}

// Function to attach the spy to any section elements found
function observeSectionsForSpy() {
    const allSections = document.querySelectorAll('section');
    allSections.forEach(section => {
        navSpyObserver.observe(section);
    });
}

// Initialize spy for the static Hero section immediately
document.addEventListener('DOMContentLoaded', () => {
    observeSectionsForSpy();
    // Set Home as active initially
    updateActiveNavLink('home');
});


// ============================================================
// MODAL LOGIC
// ============================================================
const modal = document.getElementById('infoModal');
const modalImg = document.getElementById('modalImg');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalDetailsText = document.getElementById('modalDetailsText');

function openModal(element) {
    const title = element.getAttribute('data-title');
    const desc = element.getAttribute('data-desc');
    const img = element.getAttribute('data-img');
    const details = element.getAttribute('data-details');

    modalTitle.textContent = title;
    modalDesc.textContent = desc;
    modalImg.src = img;
    modalDetailsText.innerHTML = details;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(event) {
    if (event.target === modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function closeModalDirectly() {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// ============================================================
// DYNAMIC CONTENT LOADING (Infinite Scroll)
// ============================================================

const contentContainer = document.getElementById('dynamic-content');
const loadingIndicator = document.getElementById('loading-indicator');

// List of sections to load in order
const sections = [
    'sections/about.html',
    'sections/ministries.html',
    'sections/services.html',
    'sections/events.html',
    'sections/social.html',
];

let currentSectionIndex = 0;
let isLoading = false;

async function loadNextSection() {
    if (isLoading || currentSectionIndex >= sections.length) return;

    isLoading = true;
    if (loadingIndicator) loadingIndicator.style.display = 'block';

    try {
        const response = await fetch(sections[currentSectionIndex]);
        
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }
        
        const html = await response.text();
        
        // Create temporary container
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;

        // Append to main container
        while (tempDiv.firstChild) {
            const child = tempDiv.firstChild;
            if (child.nodeType === 1) { // Element node
                contentContainer.appendChild(child);
                
                // ANIMATION OBSERVER
                setTimeout(() => observeAnimations(child), 50);
                
                // SCROLL SPY OBSERVER (Add new section to spy list)
                if (child.tagName === 'SECTION') {
                    navSpyObserver.observe(child);
                }
            } else {
                contentContainer.appendChild(child);
            }
        }

        // Special handling for Events section button
        if (sections[currentSectionIndex].includes('events.html')) {
            attachEventsListener();
        }

        currentSectionIndex++;

    } catch (error) {
        console.error('Error loading section:', error);
        
        // VISUAL ERROR HANDLER FOR USER
        if (window.location.protocol === 'file:') {
            showError(`
                <div style="text-align:center; padding: 40px; background: #330000; border: 1px solid red; margin: 20px; border-radius: 10px;">
                    <h3 style="color: #ff6b6b; margin-bottom: 10px;">⚠️ Browser Security Block</h3>
                    <p>Browsers block loading files dynamically when using the <strong>file://</strong> protocol.</p>
                    <p style="margin-top:10px; color: #ddd;">To fix this, you must use a <strong>Local Server</strong> (like VS Code "Live Server").</p>
                </div>
            `);
        } else {
            showError(`<p style="text-align:center; padding:20px; color:red;">Error loading content: ${error.message}. Check that the "sections" folder exists.</p>`);
        }
    } finally {
        isLoading = false;
        if (loadingIndicator) loadingIndicator.style.display = 'none';
        
        // If there are more sections, keep observing the bottom
        if (currentSectionIndex < sections.length) {
            const sentinel = document.getElementById('scroll-sentinel');
            if(sentinel) scrollObserver.observe(sentinel);
        }
    }
}

function showError(messageHTML) {
    const errorDiv = document.createElement('div');
    errorDiv.innerHTML = messageHTML;
    contentContainer.appendChild(errorDiv);
}

// Intersection Observer (for Loading)
const scrollObserverOptions = {
    root: null,
    rootMargin: '200px',
    threshold: 0.1
};

const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            loadNextSection();
            scrollObserver.unobserve(entry.target);
        }
    });
}, scrollObserverOptions);

document.addEventListener('DOMContentLoaded', () => {
    const sentinel = document.getElementById('scroll-sentinel');
    if (sentinel) {
        scrollObserver.observe(sentinel);
    } else {
        // Fallback if sentinel is missing, just load first section immediately
        loadNextSection();
    }
});

// Animation Observer
const animationObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            animationObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

function observeAnimations(container) {
    if (container.classList && container.classList.contains('fade-in-up')) {
        animationObserver.observe(container);
    }
    if (container.querySelectorAll) {
        container.querySelectorAll('.fade-in-up').forEach(el => {
            animationObserver.observe(el);
        });
    }
}

// Initial observation
document.querySelectorAll('.fade-in-up').forEach(el => {
    animationObserver.observe(el);
});

// Events Logic
function attachEventsListener() {
    const viewPastEventsBtn = document.getElementById('viewPastEventsBtn');
    const pastEventsContainer = document.getElementById('pastEventsContainer');

    if (viewPastEventsBtn && pastEventsContainer) {
        viewPastEventsBtn.addEventListener('click', () => {
            if (pastEventsContainer.classList.contains('hidden')) {
                pastEventsContainer.classList.remove('hidden');
                setTimeout(() => {
                     pastEventsContainer.classList.add('fade-in-up');
                     pastEventsContainer.classList.add('visible');
                }, 10);
                viewPastEventsBtn.textContent = "Hide Past Events";
            } else {
                pastEventsContainer.classList.add('hidden');
                pastEventsContainer.classList.remove('visible');
                viewPastEventsBtn.textContent = "View Past Events";
            }
        });
    }
}

// Smooth Scroll for dynamic links
document.addEventListener('click', async (e) => {
    const anchor = e.target.closest('a');
    if (!anchor) return;
    
    const href = anchor.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    
    const targetId = href.substring(1);
    
    e.preventDefault();

    // Manual Update of Active Link on Click
    updateActiveNavLink(targetId);

    let element = document.getElementById(targetId);
    
    // If element isn't loaded yet, force load everything
    if (!element) {
        if (loadingIndicator) loadingIndicator.style.display = 'block';
        while(currentSectionIndex < sections.length) {
            await loadNextSection();
            element = document.getElementById(targetId);
            if(element) break; 
        }
    }

    if (element) {
        const headerOffset = 90;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;

        window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
        });
        
        if(mobileMenu) mobileMenu.style.display = 'none';
    }
});