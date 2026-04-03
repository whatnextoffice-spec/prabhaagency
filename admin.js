/* 
  Prabha Agencies - Admin Script (V5 - Full CRUD with Editing)
*/

document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const loginSection = document.getElementById('login-section');
    const dashboardSection = document.getElementById('dashboard-section');
    const loginForm = document.getElementById('login-form');
    const logoutBtn = document.getElementById('logout-btn');
    const projectForm = document.getElementById('project-form');
    const projImageInput = document.getElementById('proj-image');
    const imagePreviewBox = document.getElementById('image-preview-box');
    const adminProjectsList = document.getElementById('admin-projects-list');
    
    // Edit Mode Elements
    const formTitle = document.getElementById('form-title');
    const submitBtn = document.getElementById('submit-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const editingIdInput = document.getElementById('editing-id');

    // State: Accumulate selected files here
    let currentFiles = [];
    let isEditMode = false;

    // 1. Check existing session
    if (sessionStorage.getItem('admin_logged_in') === 'true') {
        showDashboard();
    }

    // 2. Authentication Logic
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        if (username === 'admin' && password === '1234') {
            sessionStorage.setItem('admin_logged_in', 'true');
            showDashboard();
        } else {
            document.getElementById('login-error').style.display = 'block';
        }
    });

    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('admin_logged_in');
        location.reload();
    });

    function showDashboard() {
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'block';
        renderAdminProjects();
    }

    // 3. Image Selection & Preview
    projImageInput.addEventListener('change', function() {
        const newFiles = Array.from(this.files);
        newFiles.forEach(file => {
            if (!currentFiles.some(f => f.name === file.name && f.size === file.size)) {
                currentFiles.push(file);
            }
        });
        projImageInput.value = '';
        renderPreviews();
    });

    function renderPreviews() {
        // If we're in edit mode and no NEW files were picked, we show a message
        if (currentFiles.length === 0 && isEditMode) {
            imagePreviewBox.innerHTML = '<p style="color: #444; font-size: 0.9rem;">Keeping existing photos. Select new ones to replace them.</p>';
            return;
        }

        imagePreviewBox.innerHTML = '';
        if (currentFiles.length === 0) {
            imagePreviewBox.innerHTML = '<p style="color: #999;">No images selected</p>';
            return;
        }

        currentFiles.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                const div = document.createElement('div');
                div.className = 'preview-item';
                div.innerHTML = `
                    <img src="${e.target.result}" alt="Preview">
                    <button type="button" class="remove-img-btn" onclick="removeImg(${index})">×</button>
                `;
                imagePreviewBox.appendChild(div);
            };
            reader.readAsDataURL(file);
        });
    }

    window.removeImg = function(index) {
        currentFiles.splice(index, 1);
        renderPreviews();
    };

    // 4. Image Compression Helper
    async function compressImage(base64Str) {
        if (base64Str.startsWith('assets/')) return base64Str; // Don't compress static assets
        return new Promise((resolve) => {
            const img = new Image();
            img.src = base64Str;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 1000;
                let width = img.width;
                let height = img.height;
                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
        });
    }

    // 5. Submit Handler (Create or Update)
    projectForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('proj-title').value;
        const desc = document.getElementById('proj-desc').value;
        const editingId = editingIdInput.value;

        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing...';

        try {
            let projects = JSON.parse(localStorage.getItem('prabha_projects_v2')) || [];
            let finalImages = [];

            if (currentFiles.length > 0) {
                // Process NEW images
                const rawPromises = currentFiles.map(file => {
                    return new Promise((r) => {
                        const reader = new FileReader();
                        reader.onload = (ev) => r(ev.target.result);
                        reader.readAsDataURL(file);
                    });
                });
                const raws = await Promise.all(rawPromises);
                finalImages = await Promise.all(raws.map(r => compressImage(r)));
            } else if (isEditMode) {
                // If editing and no new images, keep old ones
                const existingProj = projects.find(p => p.id == editingId);
                finalImages = existingProj ? (existingProj.images || []) : [];
            } else {
                alert('Please select at least one image for a new project!');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Add Project';
                return;
            }

            if (isEditMode) {
                // UPDATE logic
                const index = projects.findIndex(p => p.id == editingId);
                if (index !== -1) {
                    projects[index] = {
                        ...projects[index],
                        title: title,
                        description: desc,
                        images: finalImages
                    };
                }
            } else {
                // CREATE logic
                const newProject = {
                    id: Date.now(),
                    title: title,
                    description: desc,
                    images: finalImages,
                    status: "Recently Added"
                };
                projects.unshift(newProject);
            }

            localStorage.setItem('prabha_projects_v2', JSON.stringify(projects));
            resetForm();
            renderAdminProjects();
            alert(isEditMode ? 'Project updated successfully!' : 'Project added successfully!');
        } catch (err) {
            console.error(err);
            alert("Storage error! Try using fewer images or clearing space.");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = isEditMode ? 'Update Project' : 'Add Project';
        }
    });

    // 6. Edit Trigger
    window.editProject = function(id) {
        const projects = JSON.parse(localStorage.getItem('prabha_projects_v2')) || [];
        const proj = projects.find(p => p.id == id);
        
        if (proj) {
            isEditMode = true;
            editingIdInput.value = proj.id;
            document.getElementById('proj-title').value = proj.title;
            document.getElementById('proj-desc').value = proj.description;
            
            // UI Feedback
            formTitle.textContent = "Edit Project";
            submitBtn.textContent = "Update Project";
            cancelBtn.style.display = "block";
            
            currentFiles = []; // Reset current file selection
            renderPreviews();
            
            // Smooth scroll to form
            projectForm.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // 7. Reset / Cancel Logic
    function resetForm() {
        projectForm.reset();
        currentFiles = [];
        isEditMode = false;
        editingIdInput.value = "";
        formTitle.textContent = "Add New Project";
        submitBtn.textContent = "Add Project";
        cancelBtn.style.display = "none";
        renderPreviews();
    }

    cancelBtn.addEventListener('click', resetForm);

    function renderAdminProjects() {
        const projects = JSON.parse(localStorage.getItem('prabha_projects_v2')) || [];
        adminProjectsList.innerHTML = '';
        projects.forEach((proj) => {
            const item = document.createElement('div');
            item.className = 'project-item-admin';
            const displayImg = (proj.images && proj.images.length > 0) ? proj.images[0] : 'assets/hero.png';
            
            item.innerHTML = `
                <div class="project-item-info">
                    <img src="${displayImg}" alt="proj">
                    <div>
                        <strong>${proj.title}</strong>
                        <p style="font-size: 0.8rem; color: #666;">${proj.status} (${proj.images ? proj.images.length : 1} photos)</p>
                    </div>
                </div>
                <div style="display: flex; gap: 10px;">
                    <button onclick="editProject(${proj.id})" class="btn" style="background: #eef2ff; color: #4338ca; border: 1px solid #4338ca; padding: 5px 15px;">Edit</button>
                    <button class="btn" style="background: #fee2e2; color: #b91c1c; border: 1px solid #b91c1c; padding: 5px 15px;" id="del-${proj.id}">Delete</button>
                </div>
            `;
            
            // Setup dynamic delete
            item.querySelector(`#del-${proj.id}`).onclick = () => {
                if (confirm('Delete this project?')) {
                    let all = JSON.parse(localStorage.getItem('prabha_projects_v2')) || [];
                    const filtered = all.filter(p => p.id != proj.id);
                    localStorage.setItem('prabha_projects_v2', JSON.stringify(filtered));
                    renderAdminProjects();
                }
            };
            
            adminProjectsList.appendChild(item);
        });
    }
});
