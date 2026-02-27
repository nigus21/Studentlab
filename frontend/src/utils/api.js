const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
import { setGlobalLoading } from '@/components/GlobalLoader';

let activeRequests = 0;

export async function customFetch(url, options = {}) {
    activeRequests++;
    setGlobalLoading(true);
    let res;
    try {
        res = await fetch(url, options);
    } finally {
        activeRequests--;
        if (activeRequests === 0) {
            setGlobalLoading(false);
        }
    }
    return res;
}

async function handleResponse(res) {
    const contentType = res.headers.get("content-type");
    let data;
    if (contentType && contentType.includes("application/json")) {
        data = await res.json();
    } else {
        const text = await res.text();
        try {
            data = JSON.parse(text);
        } catch {
            data = { detail: text };
        }
    }

    if (!res.ok) {
        throw new Error(data.detail || data.message || `Error: ${res.status}`);
    }
    return data;
}

export async function fetchPublicSettings() {
    const res = await customFetch(`${API_URL}/public/settings`);
    return handleResponse(res);
}

// --- Auth ---
export async function loginUser(email, password) {
    const res = await customFetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    return handleResponse(res);
}

export async function registerUser(userData) {
    const res = await customFetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    });
    return handleResponse(res);
}

// --- Profiling & Public Info ---
export async function getCurrentUser() {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

export async function completeProfile(userId, profileData) {
    const res = await customFetch(`${API_URL}/auth/complete-profile/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData)
    });
    return handleResponse(res);
}

export async function fetchUniversities() {
    const res = await customFetch(`${API_URL}/universities`);
    return handleResponse(res);
}

export async function fetchUnivDepartments(univId) {
    const res = await customFetch(`${API_URL}/universities/${univId}/departments`);
    return handleResponse(res);
}

export async function fetchGlobalDepartments() {
    const res = await customFetch(`${API_URL}/departments`);
    return handleResponse(res);
}

export async function createGlobalDepartment(data) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/departments`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
    return handleResponse(res);
}

export async function deleteDepartment(id) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/departments/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

export async function fetchDepartments(univId) {
    const res = await customFetch(`${API_URL}/universities/${univId}/departments`);
    return handleResponse(res);
}

export async function fetchPublicStats() {
    const res = await customFetch(`${API_URL}/stats`);
    return handleResponse(res);
}

export async function fetchBlogs() {
    const res = await customFetch(`${API_URL}/blog`);
    return handleResponse(res);
}

export async function fetchFileById(fileId) {
    const res = await customFetch(`${API_URL}/files/${fileId}`);
    return handleResponse(res);
}

export async function fetchFileQuestions(fileId) {
    const res = await customFetch(`${API_URL}/files/${fileId}/questions`);
    return handleResponse(res);
}

export async function startExamAttempt(fileId) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/attempts/start?file_id=${fileId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

export async function updateExamProgress(attemptId, progressData) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/attempts/${attemptId}/progress`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(progressData)
    });
    return handleResponse(res);
}

export async function submitExamAttempt(attemptId, finalData) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/attempts/${attemptId}/submit`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(finalData)
    });
    return handleResponse(res);
}

export async function fetchMyAttempts() {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/my-attempts`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

export async function trackView(fileId) {
    const res = await customFetch(`${API_URL}/files/${fileId}/view`, { method: 'POST' });
    return handleResponse(res);
}

// --- National Exam Hierarchy ---
export async function fetchCategories() {
    const res = await customFetch(`${API_URL}/categories`);
    return handleResponse(res);
}

export async function fetchExamTypes(catId) {
    const res = await customFetch(`${API_URL}/categories/${catId}/exam-types`);
    return handleResponse(res);
}

export async function fetchExamYears(examTypeId) {
    const res = await customFetch(`${API_URL}/exam-types/${examTypeId}/years`);
    return handleResponse(res);
}

export async function fetchFiles(query = {}) {
    const params = new URLSearchParams();
    if (query.category_id) params.append('category_id', query.category_id);
    if (query.department_id) params.append('department_id', query.department_id);
    if (query.year) params.append('year', query.year);

    const res = await customFetch(`${API_URL}/files?${params.toString()}`);
    return handleResponse(res);
}

// --- Requests ---
export async function createFileRequest(requestData) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/requests`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestData)
    });
    return handleResponse(res);
}

// --- ADMIN SECTION ---

// Admin Stats & Lists
export async function fetchAdminStats() {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

export async function fetchAllUsers() {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

export async function fetchAllFiles() {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/files`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

export async function fetchAllRequests() {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/requests`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

export async function updateRequestStatus(id, status) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/requests/${id}?status=${status}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

// Admin Blog Management
export async function createBlogPost(blogData) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/blog`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(blogData)
    });
    return handleResponse(res);
}

export async function deleteBlogPost(id) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/blog/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

// Admin Category/Content Management
export async function createCategory(name, description) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/categories`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, description })
    });
    return handleResponse(res);
}

export async function updateCategory(id, name, description) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/categories/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, description })
    });
    return handleResponse(res);
}

export async function deleteCategory(id) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

export async function createExamType(name, categoryId) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/exam-types`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, category_id: parseInt(categoryId) })
    });
    return handleResponse(res);
}

export async function createExamYear(year, etId) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/years`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ year, exam_type_id: parseInt(etId) })
    });
    return handleResponse(res);
}

export async function uploadFile(formData) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/files/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
    });
    return handleResponse(res);
}

// Admin User Profile Management
export async function adminCreateUser(userData) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/users`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(userData)
    });
    return handleResponse(res);
}

export async function adminUpdateUser(id, userData) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/users/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(userData)
    });
    return handleResponse(res);
}

// Admin System Settings
export async function fetchSystemSettings() {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/settings`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return handleResponse(res);
}

export async function saveSystemSetting(key, value) {
    const token = localStorage.getItem('token');
    const res = await customFetch(`${API_URL}/admin/settings`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ key, value })
    });
    return handleResponse(res);
}

export async function uploadBrandAsset(type, file) {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('asset_type', type);
    formData.append('file', file);

    const res = await fetch(`${API_URL}/admin/upload-brand`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
    });
    return handleResponse(res);
}

export async function verifyEmail(token) {
    const res = await fetch(`${API_URL}/auth/verify?token=${token}`);
    return handleResponse(res);
}
