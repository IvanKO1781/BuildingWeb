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
        return; 
    }

    // Initialize Firebase
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    const auth = firebase.auth();
    const db = firebase.firestore();
    const projectsCollection = db.collection('projects');
    const vacanciesCollection = db.collection('vacancies');

    const adminPanel = document.getElementById('admin-panel');
    const logoutBtn = document.getElementById('logout-btn');

    // --- Authentication Check ---
    auth.onAuthStateChanged(user => {
        if (user) {
            db.collection('users').doc(user.uid).get().then(doc => {
                if (doc.exists && doc.data().role === 'admin') {
                    adminPanel.classList.remove('hidden');
                    loadDataAndRender();
                } else {
                    alert('Доступ заборонено. Потрібні права адміністратора.');
                    window.location.href = 'index.html';
                }
            });
        } else {
            alert('Будь ласка, увійдіть як адміністратор.');
            window.location.href = 'index.html';
        }
    });

    logoutBtn.addEventListener('click', () => {
        auth.signOut();
    });

    let projects = [];
    let vacancies = [];

    // --- Data Rendering ---
    const renderProjects = () => {
        const list = document.getElementById('projects-list');
        list.innerHTML = projects.map(p => `
            <div class="p-4 border rounded-md flex justify-between items-center">
                <div>
                    <p class="font-semibold">${p.title}</p>
                    <p class="text-sm text-gray-500">${p.category}</p>
                </div>
                <div>
                    <button class="edit-project-btn text-blue-500 hover:underline mr-4" data-id="${p.id}">Редагувати</button>
                    <button class="delete-project-btn text-red-500 hover:underline" data-id="${p.id}">Видалити</button>
                </div>
            </div>
        `).join('');
    };
    
    const renderVacancies = () => {
        const list = document.getElementById('vacancies-list');
        list.innerHTML = vacancies.map(v => `
            <div class="p-4 border rounded-md flex justify-between items-center">
                <div>
                    <p class="font-semibold">${v.title}</p>
                     <p class="text-sm text-gray-500">${v.details}</p>
                </div>
                <div>
                    <button class="edit-vacancy-btn text-blue-500 hover:underline mr-4" data-id="${v.id}">Редагувати</button>
                    <button class="delete-vacancy-btn text-red-500 hover:underline" data-id="${v.id}">Видалити</button>
                </div>
            </div>
        `).join('');
    };

    const loadDataAndRender = async () => {
        try {
            // Fetch Projects
            const projectsSnapshot = await projectsCollection.get();
            projects = projectsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            renderProjects();

            // Fetch Vacancies
            const vacanciesSnapshot = await vacanciesCollection.get();
            vacancies = vacanciesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            renderVacancies();
        } catch (error) {
            console.error("Error loading data: ", error);
            alert('Не вдалося завантажити дані з бази.');
        }
    };

    // --- Form Handling ---
    const projectForm = document.getElementById('project-form');
    const projectFormTitle = document.getElementById('project-form-title');
    const cancelEditProjectBtn = document.getElementById('cancel-edit-project');
    const projectIdInput = document.getElementById('project-id');
    const projectTitleInput = document.getElementById('project-title');
    const projectCategoryInput = document.getElementById('project-category');
    const projectImageInput = document.getElementById('project-image');
    const projectDescriptionInput = document.getElementById('project-description');

    projectForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = projectIdInput.value;
        const projectData = {
            title: projectTitleInput.value,
            category: projectCategoryInput.value,
            image: projectImageInput.value,
            description: projectDescriptionInput.value,
        };

        try {
            if (id) {
                // Update existing project
                await projectsCollection.doc(id).update(projectData);
            } else {
                // Add new project
                await projectsCollection.add(projectData);
            }
            loadDataAndRender();
            resetProjectForm();
        } catch (error) {
            console.error("Error saving project: ", error);
            alert('Помилка збереження проєкту.');
        }
    });
    
    document.getElementById('projects-list').addEventListener('click', async (e) => {
        const id = e.target.dataset.id;
        if (e.target.classList.contains('delete-project-btn')) {
            if (confirm('Ви впевнені, що хочете видалити цей проєкт?')) {
                try {
                    await projectsCollection.doc(id).delete();
                    loadDataAndRender();
                } catch (error) {
                    console.error("Error deleting project: ", error);
                    alert('Помилка видалення проєкту.');
                }
            }
        }
        
        if (e.target.classList.contains('edit-project-btn')) {
            const project = projects.find(p => p.id === id);
            projectFormTitle.textContent = 'Редагувати проєкт';
            projectIdInput.value = project.id;
            projectTitleInput.value = project.title;
            projectCategoryInput.value = project.category;
            projectImageInput.value = project.image;
            projectDescriptionInput.value = project.description;
            cancelEditProjectBtn.classList.remove('hidden');
        }
    });

    const resetProjectForm = () => {
        projectForm.reset();
        projectFormTitle.textContent = 'Додати новий проєкт';
        projectIdInput.value = '';
        cancelEditProjectBtn.classList.add('hidden');
    };
    
    cancelEditProjectBtn.addEventListener('click', resetProjectForm);

    const vacancyForm = document.getElementById('vacancy-form');
    const vacancyFormTitle = document.getElementById('vacancy-form-title');
    const cancelEditVacancyBtn = document.getElementById('cancel-edit-vacancy');
    const vacancyIdInput = document.getElementById('vacancy-id');
    const vacancyTitleInput = document.getElementById('vacancy-title');
    const vacancyDetailsInput = document.getElementById('vacancy-details');
    const vacancyDescriptionInput = document.getElementById('vacancy-description');

    vacancyForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = vacancyIdInput.value;
        const vacancyData = {
            title: vacancyTitleInput.value,
            details: vacancyDetailsInput.value,
            description: vacancyDescriptionInput.value,
        };

        try {
            if (id) {
                await vacanciesCollection.doc(id).update(vacancyData);
            } else {
                await vacanciesCollection.add(vacancyData);
            }
            loadDataAndRender();
            resetVacancyForm();
        } catch (error) {
            console.error("Error saving vacancy: ", error);
            alert('Помилка збереження вакансії.');
        }
    });

    document.getElementById('vacancies-list').addEventListener('click', async (e) => {
        const id = e.target.dataset.id;
        if (e.target.classList.contains('delete-vacancy-btn')) {
            if (confirm('Ви впевнені, що хочете видалити цю вакансію?')) {
                try {
                    await vacanciesCollection.doc(id).delete();
                    loadDataAndRender();
                } catch (error) {
                    console.error("Error deleting vacancy: ", error);
                    alert('Помилка видалення вакансії.');
                }
            }
        }
        
        if (e.target.classList.contains('edit-vacancy-btn')) {
            const vacancy = vacancies.find(v => v.id === id);
            vacancyFormTitle.textContent = 'Редагувати вакансію';
            vacancyIdInput.value = vacancy.id;
            vacancyTitleInput.value = vacancy.title;
            vacancyDetailsInput.value = vacancy.details;
            vacancyDescriptionInput.value = vacancy.description;
            cancelEditVacancyBtn.classList.remove('hidden');
        }
    });

    const resetVacancyForm = () => {
        vacancyForm.reset();
        vacancyFormTitle.textContent = 'Додати нову вакансію';
        vacancyIdInput.value = '';
        cancelEditVacancyBtn.classList.add('hidden');
    };
    
    cancelEditVacancyBtn.addEventListener('click', resetVacancyForm);
});

