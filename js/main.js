document.addEventListener('DOMContentLoaded', () => {

    // TODO: PASTE YOUR FIREBASE CONFIG OBJECT HERE
    const firebaseConfig = {
  apiKey: "AIzaSyCb3E8tD3M2zys7uQOkqQIply7A2nemNTk",
  authDomain: "budexpert-site.firebaseapp.com",
  projectId: "budexpert-site",
  storageBucket: "budexpert-site.firebasestorage.app",
  messagingSenderId: "412506911477",
  appId: "1:412506911477:web:a353b0836f99249d07cbbc",
  measurementId: "G-EWLVLTE856"
};
    
    // Перевірка, чи вставлено конфігурацію. Якщо ні - показуємо попередження.
    if (firebaseConfig.apiKey === "YOUR_API_KEY") {
        alert("ПОМИЛКА: Будь ласка, вставте вашу конфігурацію Firebase у файли js/main.js, js/auth.js та js/admin.js. Детальна інструкція знаходиться у файлі firebase-setup.md.");
        return; // Зупиняємо виконання скрипту, якщо конфігурація недійсна
    }

    // Initialize Firebase if it hasn't been initialized yet
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const db = firebase.firestore();

    // --- Active Nav Link ---
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('nav-link-active');
        }
    });

    // --- Mobile Menu ---
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuButton) {
        mobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // --- Animate on Scroll ---
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                // Animate counters if they are visible
                if (entry.target.classList.contains('counter')) {
                    animateCounter(entry.target);
                }
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });
    animatedElements.forEach(el => observer.observe(el));
    
    // --- Counter Animation ---
    const animateCounter = (counter) => {
        const goal = +counter.dataset.goal;
        const suffix = counter.dataset.suffix || '';
        const duration = 2000;
        const frameRate = 1000 / 60;
        const totalFrames = Math.round(duration / frameRate);
        let currentFrame = 0;

        const easeOutQuad = t => t * (2 - t);

        const updateCount = () => {
            currentFrame++;
            const progress = easeOutQuad(currentFrame / totalFrames);
            const currentValue = Math.round(goal * progress);
            counter.textContent = currentValue + suffix;
            if (currentFrame < totalFrames) {
                requestAnimationFrame(updateCount);
            } else {
                counter.textContent = goal + suffix;
            }
        };
        requestAnimationFrame(updateCount);
    };

    // --- Swiper Sliders ---
    if (document.querySelector('.process-slider')) {
        new Swiper('.process-slider', {
            slidesPerView: 1,
            spaceBetween: 30,
            navigation: {
                nextEl: '.process-next',
                prevEl: '.process-prev',
            },
            breakpoints: {
                768: {
                    slidesPerView: 2,
                },
                1024: {
                    slidesPerView: 3,
                },
            }
        });
    }

    if (document.querySelector('.testimonials-slider')) {
        new Swiper('.testimonials-slider', {
            slidesPerView: 1,
            spaceBetween: 30,
            pagination: {
                el: '.testimonials-pagination',
                clickable: true,
            },
            autoplay: {
                delay: 5000,
            },
            loop: true,
        });
    }
    
    // --- Testimonial Popups on Homepage ---
    if (document.getElementById('toast-container')) {
        const testimonials = [
            { name: "Родина Петренків", text: "Побудували будинок нашої мрії!" },
            { name: "Олена Василенко, CEO", text: "Все чітко за графіком, жодних прихованих платежів." },
            { name: "Іван та Марія", text: "Наш новий дім просто фантастичний! Дякуємо!" },
            { name: "Андрій Ковальчук", text: "Справжні професіонали своєї справи." },
        ];

        const showRandomToast = () => {
            const toastContainer = document.getElementById('toast-container');
            if (!toastContainer) return;

            const randomTestimonial = testimonials[Math.floor(Math.random() * testimonials.length)];
            
            const toast = document.createElement('div');
            toast.className = 'toast-popup';
            toast.innerHTML = `
                <p class="font-bold">${randomTestimonial.name}</p>
                <p class="text-sm">${randomTestimonial.text}</p>
            `;

            // Random position
            const top = Math.random() * (window.innerHeight - 150) + 50; // Avoid edges
            const left = Math.random() * (window.innerWidth - 300) + 50;
            toast.style.top = `${top}px`;
            toast.style.left = `${left}px`;
            
            toastContainer.appendChild(toast);

            setTimeout(() => {
                toast.classList.add('show');
            }, 100);

            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => {
                    toast.remove();
                }, 500);
            }, 5000);
        };
        
        setInterval(showRandomToast, 8000);
    }
    
    // --- Fetch and Render Projects ---
    const projectsGrid = document.getElementById('projects-grid');
    const filterButtonsContainer = document.getElementById('filter-buttons');
    const loadingProjects = document.getElementById('loading-projects');

    if (projectsGrid) {
        db.collection('projects').get().then(snapshot => {
            const projects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            if (loadingProjects) loadingProjects.remove();

            const categories = ['Усі', ...new Set(projects.map(p => p.category))];
            
            // Render filter buttons
            if (filterButtonsContainer) {
                filterButtonsContainer.innerHTML = categories.map(cat => 
                    `<button class="filter-btn px-4 py-2 rounded-lg transition-colors ${cat === 'Усі' ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}" data-filter="${cat}">${cat}</button>`
                ).join('');
            }
            
            // Render projects
            const renderProjectsGrid = (filter = 'Усі') => {
                const filteredProjects = filter === 'Усі' ? projects : projects.filter(p => p.category === filter);
                projectsGrid.innerHTML = filteredProjects.map((p, index) => `
                    <div class="project-card group relative overflow-hidden rounded-xl shadow-lg animate-on-scroll fade-in-up" style="--animation-delay: ${index * 100}ms;" data-category="${p.category}">
                        <img src="${p.image}" alt="${p.title}" class="w-full h-64 object-cover transform group-hover:scale-110 transition-transform duration-500">
                        <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-70 transition-all duration-500 flex flex-col justify-end p-6">
                            <h3 class="text-xl font-bold text-white transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">${p.title}</h3>
                            <p class="text-gray-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">${p.description}</p>
                        </div>
                    </div>
                `).join('');
                 // Re-observe new elements for animation
                document.querySelectorAll('.project-card').forEach(el => observer.observe(el));
            };

            renderProjectsGrid();

            // Filter logic
             if (filterButtonsContainer) {
                filterButtonsContainer.addEventListener('click', (e) => {
                    if (e.target.classList.contains('filter-btn')) {
                        const filter = e.target.dataset.filter;
                        // Update active button style
                        document.querySelectorAll('.filter-btn').forEach(btn => {
                            btn.classList.remove('bg-amber-500', 'text-white');
                            btn.classList.add('bg-gray-200', 'text-gray-700', 'hover:bg-gray-300');
                        });
                        e.target.classList.add('bg-amber-500', 'text-white');
                        e.target.classList.remove('bg-gray-200', 'text-gray-700', 'hover:bg-gray-300');
                        
                        renderProjectsGrid(filter);
                    }
                });
            }

        }).catch(error => {
            console.error("Error fetching projects: ", error);
            if (loadingProjects) loadingProjects.textContent = "Не вдалося завантажити проєкти.";
        });
    }

    // --- Fetch and Render Vacancies ---
    const vacanciesContainer = document.getElementById('vacancies-container');
    const loadingVacancies = document.getElementById('loading-vacancies');

    if (vacanciesContainer) {
        db.collection('vacancies').get().then(snapshot => {
            const vacancies = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            if (loadingVacancies) loadingVacancies.remove();
            
            vacanciesContainer.innerHTML = vacancies.map((v, index) => `
                <div class="bg-white p-6 rounded-lg shadow-md animate-on-scroll fade-in-up" style="--animation-delay: ${index * 150}ms;">
                    <div class="flex justify-between items-center">
                        <div>
                            <h3 class="text-xl font-bold text-gray-900">${v.title}</h3>
                            <p class="text-gray-500">${v.details}</p>
                        </div>
                        <a href="contact.html?vacancy=${v.title}" class="bg-amber-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-amber-600 transition-colors">Відгукнутись</a>
                    </div>
                    <p class="mt-4 text-gray-600">${v.description}</p>
                </div>
            `).join('');
            // Re-observe new elements for animation
            document.querySelectorAll('#vacancies-container > div').forEach(el => observer.observe(el));
        }).catch(error => {
            console.error("Error fetching vacancies: ", error);
            if (loadingVacancies) loadingVacancies.textContent = "Не вдалося завантажити вакансії.";
        });
    }

});

