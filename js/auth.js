document.addEventListener('DOMContentLoaded', () => {
    
    // TODO: PASTE YOUR FIREBASE CONFIG OBJECT HERE
    // ВАЖЛИВО: Вставте сюди конфігурацію вашого проєкту Firebase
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
        // Не показуємо alert тут, бо він буде в main.js. Просто виходимо.
        console.error("Firebase config is missing in auth.js");
        return;
    }

    // Initialize Firebase
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const auth = firebase.auth();
    const db = firebase.firestore();

    const userActionsContainer = document.getElementById('user-actions');
    const mobileUserActionsContainer = document.getElementById('mobile-user-actions');
    const modalsContainer = document.getElementById('modals-container');

    // --- Modal HTML ---
    const modalHTML = `
        <!-- Login Modal -->
        <div id="login-modal" class="modal hidden fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-xl shadow-2xl w-full max-w-md p-8 relative">
                <button class="close-modal-button absolute top-4 right-4 text-gray-500 hover:text-gray-800">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
                <h2 class="text-2xl font-bold text-center text-gray-900 mb-6">Вхід в акаунт</h2>
                <form id="login-form">
                    <div class="mb-4">
                        <label for="login-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input type="email" id="login-email" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" required>
                    </div>
                    <div class="mb-6">
                        <label for="login-password" class="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
                        <input type="password" id="login-password" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" required>
                    </div>
                    <button type="submit" class="w-full bg-amber-500 text-white font-bold py-3 rounded-lg hover:bg-amber-600">Увійти</button>
                    <p class="text-center text-sm text-gray-600 mt-4">
                        Немає акаунту? <button type="button" class="switch-to-register font-semibold text-amber-600 hover:underline">Зареєструватись</button>
                    </p>
                </form>
            </div>
        </div>
        <!-- Register Modal -->
        <div id="register-modal" class="modal hidden fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-xl shadow-2xl w-full max-w-md p-8 relative">
                <button class="close-modal-button absolute top-4 right-4 text-gray-500 hover:text-gray-800">
                     <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
                <h2 class="text-2xl font-bold text-center text-gray-900 mb-6">Створення акаунту</h2>
                <form id="register-form">
                    <div class="mb-4">
                        <label for="register-name" class="block text-sm font-medium text-gray-700 mb-1">Ваше ім'я</label>
                        <input type="text" id="register-name" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg" required>
                    </div>
                    <div class="mb-4">
                        <label for="register-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input type="email" id="register-email" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg" required>
                    </div>
                    <div class="mb-6">
                        <label for="register-password" class="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
                        <input type="password" id="register-password" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg" required>
                    </div>
                    <button type="submit" class="w-full bg-amber-500 text-white font-bold py-3 rounded-lg hover:bg-amber-600">Зареєструватись</button>
                    <p class="text-center text-sm text-gray-600 mt-4">
                        Вже є акаунт? <button type="button" class="switch-to-login font-semibold text-amber-600 hover:underline">Увійти</button>
                    </p>
                </form>
            </div>
        </div>
    `;
    if (modalsContainer) {
        modalsContainer.innerHTML = modalHTML;
    }

    // --- UI State Management ---
    const showLoggedInState = (userData) => {
        const adminButton = userData.role === 'admin' 
            ? `<a href="admin.html" class="text-gray-600 font-semibold hover:text-amber-500">Адмін-панель</a>` 
            : '';
            
        const userActionsHTML = `
            <span class="text-gray-700">Вітаємо, ${userData.name}!</span>
            <a href="profile.html" class="bg-gray-200 text-gray-800 font-semibold px-4 py-2 rounded-lg hover:bg-gray-300">Профіль</a>
            ${adminButton}
            <button id="logout-btn" class="text-red-500 font-semibold hover:text-red-700">Вийти</button>
        `;
        const mobileUserActionsHTML = `
            <a href="profile.html" class="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100">Профіль</a>
             ${userData.role === 'admin' ? '<a href="admin.html" class="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100">Адмін-панель</a>' : ''}
            <button id="mobile-logout-btn" class="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-gray-100">Вийти</button>
        `;
        if (userActionsContainer) userActionsContainer.innerHTML = userActionsHTML;
        if (mobileUserActionsContainer) mobileUserActionsContainer.innerHTML = mobileUserActionsHTML;
    };

    const showLoggedOutState = () => {
        const userActionsHTML = `
            <button class="login-modal-trigger text-gray-600 font-semibold hover:text-amber-500">Увійти</button>
            <button class="register-modal-trigger bg-amber-500 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-amber-600 shadow-md">Реєстрація</button>
        `;
         const mobileUserActionsHTML = `
            <button class="login-modal-trigger w-full text-left block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100">Увійти</button>
            <button class="register-modal-trigger w-full text-left block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100">Реєстрація</button>
        `;
        if (userActionsContainer) userActionsContainer.innerHTML = userActionsHTML;
        if (mobileUserActionsContainer) mobileUserActionsContainer.innerHTML = mobileUserActionsHTML;
    };
    
    // --- Modal Control ---
    const setupModalControls = () => {
        const loginModal = document.getElementById('login-modal');
        const registerModal = document.getElementById('register-modal');
        if (!loginModal || !registerModal) return;

        const openModal = (modal) => modal.classList.remove('hidden');
        const closeModal = (modal) => modal.classList.add('hidden');

        document.body.addEventListener('click', (e) => {
            if (e.target.classList.contains('login-modal-trigger')) {
                closeModal(registerModal);
                openModal(loginModal);
            }
            if (e.target.classList.contains('register-modal-trigger')) {
                closeModal(loginModal);
                openModal(registerModal);
            }
            if (e.target.classList.contains('switch-to-login')) {
                closeModal(registerModal);
                openModal(loginModal);
            }
            if (e.target.classList.contains('switch-to-register')) {
                closeModal(loginModal);
                openModal(registerModal);
            }
            if (e.target.closest('.close-modal-button')) {
                closeModal(loginModal);
                closeModal(registerModal);
            }
            if (e.target.matches('.modal')) {
                closeModal(e.target);
            }
            if (e.target.matches('#logout-btn, #mobile-logout-btn, #logout-btn-profile')) {
                auth.signOut();
            }
        });

        // --- Form Submissions ---
        document.getElementById('login-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            auth.signInWithEmailAndPassword(email, password)
                .then(() => closeModal(loginModal))
                .catch(error => alert(`Помилка входу: ${error.message}`));
        });

        document.getElementById('register-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('register-name').value;
            const email = document.getElementById('register-email').value;
            const password = document.getElementById('register-password').value;

            auth.createUserWithEmailAndPassword(email, password)
                .then(userCredential => {
                    return db.collection('users').doc(userCredential.user.uid).set({
                        name: name,
                        email: email,
                        role: 'user'
                    });
                })
                .then(() => closeModal(registerModal))
                .catch(error => alert(`Помилка реєстрації: ${error.message}`));
        });
    };

    // --- Auth State Listener ---
    auth.onAuthStateChanged(user => {
        if (user) {
            db.collection('users').doc(user.uid).get().then(doc => {
                if (doc.exists) {
                    showLoggedInState(doc.data());
                } else {
                    // This case might happen if user exists in Auth but not in Firestore
                    showLoggedInState({ name: user.email.split('@')[0], email: user.email, role: 'user' });
                }
                 // Update profile page if on it
                if (document.getElementById('profile-content')) {
                    document.getElementById('user-name').textContent = doc.data()?.name || user.email;
                    document.getElementById('user-email').textContent = user.email;
                    document.getElementById('profile-content').classList.remove('hidden');
                    document.getElementById('auth-redirect').classList.add('hidden');
                }
            });
        } else {
            showLoggedOutState();
            if (document.getElementById('profile-content')) {
                document.getElementById('profile-content').classList.add('hidden');
                document.getElementById('auth-redirect').classList.remove('hidden');
            }
        }
        setupModalControls();
    });
});

