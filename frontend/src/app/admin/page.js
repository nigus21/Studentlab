'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { showNotification } from '@/components/Notification';
import * as api from '@/utils/api';

export default function AdminDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('stats');
    const [stats, setStats] = useState({ total_users: 0, total_files: 0, total_views: 0 });
    const [examTypes, setExamTypes] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [years, setYears] = useState([]);
    const [allFiles, setAllFiles] = useState([]);
    const [users, setUsers] = useState([]);
    const [requests, setRequests] = useState([]);
    const [settings, setSettings] = useState([]);
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(false);

    // Form States
    const [newExamType, setNewExamType] = useState({ name: '', description: '' });
    const [editingExamType, setEditingExamType] = useState(null);
    const [newDept, setNewDept] = useState({ name: '' });
    const [uploadFile, setUploadFile] = useState({ title: '', description: '', file_type: 'exam', category_id: '', department_id: '', year: '', duration_minutes: 120, file: null });
    const [newBlog, setNewBlog] = useState({ title: '', content: '', excerpt: '', image_url: '' });

    // User Management States
    const [editingUser, setEditingUser] = useState(null);
    const [isCreatingUser, setIsCreatingUser] = useState(false);
    const [newUserForm, setNewUserForm] = useState({ name: '', email: '', password: '', role: 'student', is_verified: 1 });

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (!token || role !== 'admin') {
            router.push('/login');
            return;
        }
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'stats') {
                const data = await api.fetchAdminStats();
                setStats(data);
            } else if (activeTab === 'exam_types') {
                const data = await api.fetchCategories();
                setExamTypes(data);
            } else if (activeTab === 'departments') {
                const data = await api.fetchGlobalDepartments();
                setDepartments(data);
            } else if (activeTab === 'resources') {
                const filesData = await api.fetchAllFiles();
                setAllFiles(filesData);
                const catData = await api.fetchCategories();
                setExamTypes(catData);
                const deptData = await api.fetchGlobalDepartments();
                setDepartments(deptData);
            } else if (activeTab === 'blogs') {
                const data = await api.fetchBlogs();
                setBlogs(data);
            } else if (activeTab === 'users') {
                const data = await api.fetchAllUsers();
                setUsers(data);
            } else if (activeTab === 'requests') {
                const data = await api.fetchAllRequests();
                setRequests(data);
            } else if (activeTab === 'settings') {
                const data = await api.fetchSystemSettings();
                setSettings(data);
            }
        } catch (err) {
            console.error("Dashboard Load Error", err);
            if (err.message.includes("401") || err.message.toLowerCase().includes("token") || err.message.toLowerCase().includes("user not found")) {
                showNotification("Session expired. Please login again.", "error");
                localStorage.clear();
                router.push('/login');
            } else {
                showNotification(`Failed to load ${activeTab}: ${err.message}`, "error");
            }
        } finally {
            setLoading(false);
        }
    };

    // --- Content Management Handlers ---

    const handleCreateExamType = async (e) => {
        e.preventDefault();
        try {
            await api.createCategory(newExamType.name, newExamType.description);
            showNotification("Exam Type created");
            setNewExamType({ name: '', description: '' });
            loadData();
        } catch (err) { showNotification(err.message, "error"); }
    };

    const handleUpdateExamType = async (e) => {
        e.preventDefault();
        try {
            await api.updateCategory(editingExamType.id, editingExamType.name, editingExamType.description);
            showNotification("Exam Type updated");
            setEditingExamType(null);
            loadData();
        } catch (err) { showNotification(err.message, "error"); }
    };

    const handleUpdateUser = async (id, updateData) => {
        try {
            await api.adminUpdateUser(id, updateData);
            showNotification("User updated successfully");
            setEditingUser(null);
            loadData();
        } catch (err) { showNotification(err.message, "error"); }
    };

    const handleAdminCreateUser = async (e) => {
        e.preventDefault();
        try {
            await api.adminCreateUser(newUserForm);
            showNotification("User created successfully");
            setIsCreatingUser(false);
            setNewUserForm({ name: '', email: '', password: '', role: 'student', is_verified: 1 });
            loadData();
        } catch (err) { showNotification(err.message, "error"); }
    };

    const handleDeleteUser = async (id) => {
        if (!confirm("Are you sure you want to delete this user? This cannot be undone.")) return;
        try {
            const token = localStorage.getItem('token');
            await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/admin/users/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            showNotification("User deleted");
            loadData();
        } catch (err) { showNotification(err.message, "error"); }
    };

    const handleCreateDept = async (e) => {
        e.preventDefault();
        try {
            await api.createGlobalDepartment({ name: newDept.name });
            showNotification("Department created successfully");
            setNewDept({ name: '' });
            loadData();
        } catch (err) { showNotification(err.message, "error"); }
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        if (uploadFile.category_id) formData.append('category_id', uploadFile.category_id);
        if (uploadFile.department_id) formData.append('department_id', uploadFile.department_id);
        if (uploadFile.year) formData.append('year', uploadFile.year);
        formData.append('title', uploadFile.title);
        formData.append('description', uploadFile.description);
        formData.append('file_type', uploadFile.file_type);
        formData.append('duration_minutes', uploadFile.duration_minutes);
        formData.append('file', uploadFile.file);
        formData.append('user_id', '1');

        try {
            await api.uploadFile(formData);
            showNotification("PDF Uploaded!");
            setUploadFile({ title: '', description: '', file_type: 'exam', category_id: '', department_id: '', year: '', duration_minutes: 120, file: null });
            loadData();
        } catch (err) { showNotification(err.message, "error"); }
    };

    const handleCreateBlog = async (e) => {
        e.preventDefault();
        try {
            await api.createBlogPost(newBlog);
            showNotification("Blog post published!");
            setNewBlog({ title: '', content: '', excerpt: '', image_url: '' });
            loadData();
        } catch (err) { showNotification(err.message, "error"); }
    };

    const handleDeleteBlog = async (id) => {
        if (!confirm("Delete this post?")) return;
        try {
            await api.deleteBlogPost(id);
            showNotification("Post deleted");
            loadData();
        } catch (err) { showNotification(err.message, "error"); }
    };

    const handleLogout = () => {
        localStorage.clear();
        router.push('/');
    };

    return (
        <div className="container animate" style={{ marginTop: '2rem' }}>
            <div className="flex justify-between align-center" style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800' }}>Admin Console</h1>
                <button className="glass" onClick={handleLogout} style={{ padding: '0.5rem 1.2rem', backgroundColor: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca', borderRadius: 'var(--radius)' }}>Logout</button>
            </div>

            <div className="flex gap-1" style={{ minHeight: '600px' }}>
                {/* Sidebar */}
                <div style={{ flex: 1 }}>
                    <div className="card" style={{ padding: '0.5rem', position: 'sticky', top: '100px' }}>
                        {[
                            { id: 'stats', label: 'Analytics', icon: '📊' },
                            { id: 'exam_types', label: 'Exam Types', icon: '🏷️' },
                            { id: 'departments', label: 'Departments', icon: '🏢' },
                            { id: 'resources', label: 'Resources', icon: '📄' },
                            { id: 'blogs', label: 'Manage Blog', icon: '✍️' },
                            { id: 'users', label: 'Users', icon: '👥' },
                            { id: 'requests', label: 'Requests', icon: '📩' },
                            { id: 'settings', label: 'Settings', icon: '⚙️' }
                        ].map(item => (
                            <button key={item.id} onClick={() => setActiveTab(item.id)}
                                style={{
                                    width: '100%', textAlign: 'left', padding: '0.8rem 1rem', borderRadius: '8px',
                                    background: activeTab === item.id ? 'var(--primary)' : 'transparent',
                                    color: activeTab === item.id ? 'white' : 'var(--text)',
                                    border: 'none', cursor: 'pointer', marginBottom: '0.2rem', fontWeight: '600'
                                }}>
                                {item.icon} {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Content Area */}
                <div style={{ flex: 3 }}>
                    {loading && <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                        <div style={{ color: 'var(--primary)', fontWeight: '700' }}>Connecting to Secure Server...</div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>This may take a moment on slow connections.</p>
                    </div>}

                    {!loading && activeTab === 'stats' && (
                        <div className="grid grid-3 gap-1">
                            <div className="card" style={{ background: 'var(--primary)', color: 'white' }}>
                                <div style={{ fontSize: '2rem', fontWeight: '800' }}>{stats.total_users || 0}</div>
                                <div>Students</div>
                            </div>
                            <div className="card" style={{ background: 'var(--primary-light)', color: 'white' }}>
                                <div style={{ fontSize: '2rem', fontWeight: '800' }}>{stats.total_files || 0}</div>
                                <div>Resources</div>
                            </div>
                            <div className="card" style={{ background: 'var(--accent)', color: 'white' }}>
                                <div style={{ fontSize: '2rem', fontWeight: '800' }}>{stats.total_views || 0}</div>
                                <div>Total Reads</div>
                            </div>
                        </div>
                    )}

                    {!loading && activeTab === 'blogs' && (
                        <div className="flex gap-1" style={{ flexDirection: 'column' }}>
                            <div className="card">
                                <h3>Publish New Blog Post</h3>
                                <form onSubmit={handleCreateBlog} className="flex gap-1" style={{ flexDirection: 'column', marginTop: '1rem' }}>
                                    <input value={newBlog.title} onChange={e => setNewBlog({ ...newBlog, title: e.target.value })} placeholder="Article Title" required style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)' }} />
                                    <input value={newBlog.image_url} onChange={e => setNewBlog({ ...newBlog, image_url: e.target.value })} placeholder="Feature Image URL (Optional)" style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)' }} />
                                    <textarea value={newBlog.excerpt} onChange={e => setNewBlog({ ...newBlog, excerpt: e.target.value })} placeholder="Short Excerpt (shows in list view)" style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)', minHeight: '80px' }} />
                                    <textarea value={newBlog.content} onChange={e => setNewBlog({ ...newBlog, content: e.target.value })} placeholder="Main content (Write your article here...)" required style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)', minHeight: '200px' }} />
                                    <button type="submit" style={{ padding: '1rem', backgroundColor: 'var(--primary)', color: 'white', borderRadius: '8px', fontWeight: '700' }}>Publish Article</button>
                                </form>
                            </div>
                            <div className="card">
                                <h3>Existing Articles</h3>
                                <div style={{ marginTop: '1rem' }}>
                                    {blogs.map(post => (
                                        <div key={post.id} className="flex justify-between align-center" style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
                                            <div>
                                                <div style={{ fontWeight: '700' }}>{post.title}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Created {new Date(post.created_at).toLocaleDateString()}</div>
                                            </div>
                                            <button onClick={() => handleDeleteBlog(post.id)} style={{ color: '#ef4444', background: 'none', border: 'none' }}>Delete</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {!loading && activeTab === 'exam_types' && (
                        <div className="card">
                            <h3>Main Exam Categories</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Define high-level groups like "National Exams", "Exit Exams", "Model Exams".</p>

                            <form onSubmit={handleCreateExamType} className="flex gap-1" style={{ marginBottom: '2rem' }}>
                                <input
                                    value={newExamType.name}
                                    onChange={e => setNewExamType({ ...newExamType, name: e.target.value })}
                                    placeholder="Category Name (e.g. Exit Exams)"
                                    required
                                    style={{ flex: 1, padding: '0.8rem' }}
                                />
                                <input
                                    value={newExamType.description}
                                    onChange={e => setNewExamType({ ...newExamType, description: e.target.value })}
                                    placeholder="Short description..."
                                    style={{ flex: 2, padding: '0.8rem' }}
                                />
                                <button type="submit" style={{ padding: '0.8rem 2rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '700' }}>Add Category</button>
                            </form>

                            {editingExamType && (
                                <div className="card" style={{ marginBottom: '2rem', border: '1px solid var(--warning)', background: '#fffbeb' }}>
                                    <h4 style={{ marginTop: 0 }}>Edit Category</h4>
                                    <form onSubmit={handleUpdateExamType} className="flex gap-1">
                                        <input value={editingExamType.name} onChange={e => setEditingExamType({ ...editingExamType, name: e.target.value })} style={{ flex: 1, padding: '0.7rem' }} />
                                        <input value={editingExamType.description} onChange={e => setEditingExamType({ ...editingExamType, description: e.target.value })} style={{ flex: 2, padding: '0.7rem' }} />
                                        <button type="submit" style={{ backgroundColor: '#f59e0b', color: 'white', padding: '0.7rem 1.5rem', border: 'none', fontWeight: '700' }}>Update</button>
                                        <button type="button" onClick={() => setEditingExamType(null)} style={{ background: 'none', border: '1px solid var(--border)' }}>Cancel</button>
                                    </form>
                                </div>
                            )}

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
                                {examTypes.map(c => (
                                    <div key={c.id} className="card" style={{ border: '1px solid var(--border)', background: '#f8fafc' }}>
                                        <div className="flex justify-between align-start">
                                            <div>
                                                <div style={{ fontWeight: '700', color: 'var(--primary)' }}>{c.name}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>{c.description || 'No description provided.'}</div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.3rem' }}>
                                                <button onClick={() => setEditingExamType(c)} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}>Edit</button>
                                                <button onClick={async () => {
                                                    if (!confirm("Delete category?")) return;
                                                    await api.deleteCategory(c.id);
                                                    loadData();
                                                }} style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}>Delete</button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {!loading && activeTab === 'departments' && (
                        <div className="card">
                            <h3>Manage Academic Departments</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Create global departments (e.g. Mechanical Engineering) that apply across the system.</p>
                            <form onSubmit={handleCreateDept} className="flex gap-1" style={{ flexDirection: 'column' }}>
                                <input value={newDept.name} onChange={e => setNewDept({ ...newDept, name: e.target.value })} placeholder="Department Name (e.g. Computer Science)" required style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)' }} />
                                <button type="submit" style={{ padding: '1rem', backgroundColor: 'var(--primary)', color: 'white', borderRadius: '8px', fontWeight: '700' }}>Create Department</button>
                            </form>

                            <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                                {departments.map(d => (
                                    <div key={d.id} className="card flex justify-between align-center" style={{ padding: '1rem', border: '1px solid var(--border)', background: '#f8fafc' }}>
                                        <span style={{ fontWeight: '700', color: 'var(--primary)' }}>{d.name}</span>
                                        <button onClick={async () => {
                                            if (!confirm("Delete department?")) return;
                                            await api.deleteDepartment(d.id);
                                            loadData();
                                        }} style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: '700', cursor: 'pointer' }}>Del</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {!loading && activeTab === 'resources' && (
                        <div className="card">
                            <h3>Upload Resource</h3>
                            <form onSubmit={handleFileUpload} className="flex gap-1" style={{ flexDirection: 'column', marginTop: '1rem' }}>
                                <select value={uploadFile.category_id} onChange={(e) => setUploadFile({ ...uploadFile, category_id: e.target.value })} style={{ padding: '0.8rem', borderRadius: '8px' }} required>
                                    <option value="">1. Exam Category</option>
                                    {examTypes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <select value={uploadFile.department_id} onChange={(e) => setUploadFile({ ...uploadFile, department_id: e.target.value })} style={{ padding: '0.8rem', borderRadius: '8px' }}>
                                    <option value="">2. Specific Department (Leave empty for All Departments)</option>
                                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                                <input type="number" value={uploadFile.year} onChange={e => setUploadFile({ ...uploadFile, year: e.target.value })} placeholder="3. Year (e.g., 2024)" required style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border)' }} />
                                <input value={uploadFile.title} onChange={e => setUploadFile({ ...uploadFile, title: e.target.value })} placeholder="Document Title" required style={{ padding: '0.8rem', borderRadius: '8px' }} />
                                <input type="number" value={uploadFile.duration_minutes} onChange={e => setUploadFile({ ...uploadFile, duration_minutes: parseInt(e.target.value) || 120 })} placeholder="Duration (Minutes)" required style={{ padding: '0.8rem', borderRadius: '8px' }} />
                                <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setUploadFile({ ...uploadFile, file: e.target.files[0] })} required style={{ padding: '1rem', border: '2px dashed #cbd5e1', borderRadius: '8px', width: '100%' }} />
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Upload PDF or Image (JPG, PNG). The AI will process it automatically.</span>
                                <button type="submit" style={{ padding: '1rem', backgroundColor: 'var(--primary)', color: 'white', borderRadius: '8px', fontWeight: '700' }}>Confirm Upload & Process AI</button>
                            </form>

                            <h3 style={{ marginTop: '3rem' }}>All Resources</h3>
                            <div style={{ marginTop: '1rem' }}>
                                {allFiles.map(f => (
                                    <div key={f.id} className="flex justify-between align-center" style={{ padding: '0.8rem', borderBottom: '1px solid var(--border)' }}>
                                        <span>{f.title}</span>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{f.view_count} views</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {!loading && activeTab === 'users' && (
                        <div className="card">
                            <div className="flex justify-between align-center" style={{ marginBottom: '1rem' }}>
                                <h3 style={{ margin: 0 }}>Registered Students & Staff</h3>
                                <button onClick={() => setIsCreatingUser(true)} style={{ backgroundColor: 'var(--primary)', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: 'var(--radius)', fontWeight: '700', cursor: 'pointer' }}>+ Add New User</button>
                            </div>

                            {isCreatingUser && (
                                <div className="card" style={{ marginBottom: '2rem', border: '1px solid var(--primary)', background: '#f0f9ff' }}>
                                    <h4 style={{ marginTop: 0 }}>Register New User</h4>
                                    <form onSubmit={handleAdminCreateUser} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <input placeholder="Full Name" value={newUserForm.name} onChange={e => setNewUserForm({ ...newUserForm, name: e.target.value })} required style={{ padding: '0.7rem' }} />
                                        <input placeholder="Email" type="email" value={newUserForm.email} onChange={e => setNewUserForm({ ...newUserForm, email: e.target.value })} required style={{ padding: '0.7rem' }} />
                                        <input placeholder="Initial Password" type="password" value={newUserForm.password} onChange={e => setNewUserForm({ ...newUserForm, password: e.target.value })} required style={{ padding: '0.7rem' }} />
                                        <select value={newUserForm.role} onChange={e => setNewUserForm({ ...newUserForm, role: e.target.value })} style={{ padding: '0.7rem' }}>
                                            <option value="student">Student</option>
                                            <option value="moderator">Moderator</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                        <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem' }}>
                                            <button type="submit" style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '0.7rem 2rem', borderRadius: 'var(--radius)', border: 'none', fontWeight: '700' }}>Create User</button>
                                            <button type="button" onClick={() => setIsCreatingUser(false)} style={{ background: 'none', border: '1px solid var(--border)', padding: '0.7rem', borderRadius: 'var(--radius)' }}>Cancel</button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {editingUser && (
                                <div className="card" style={{ marginBottom: '2rem', border: '1px solid var(--warning)', background: '#fffbeb' }}>
                                    <h4 style={{ marginTop: 0 }}>Edit User: {editingUser.name}</h4>
                                    <form onSubmit={(e) => { e.preventDefault(); handleUpdateUser(editingUser.id, editingUser); }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div>
                                            <label style={{ fontSize: '0.8rem', fontWeight: '700' }}>Name</label>
                                            <input value={editingUser.name} onChange={e => setEditingUser({ ...editingUser, name: e.target.value })} style={{ width: '100%', padding: '0.7rem' }} />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.8rem', fontWeight: '700' }}>Email</label>
                                            <input value={editingUser.email} onChange={e => setEditingUser({ ...editingUser, email: e.target.value })} style={{ width: '100%', padding: '0.7rem' }} />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.8rem', fontWeight: '700' }}>Role</label>
                                            <select value={editingUser.role} onChange={e => setEditingUser({ ...editingUser, role: e.target.value })} style={{ width: '100%', padding: '0.7rem' }}>
                                                <option value="student">Student</option>
                                                <option value="moderator">Moderator</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.8rem', fontWeight: '700' }}>Status</label>
                                            <select value={editingUser.is_active} onChange={e => setEditingUser({ ...editingUser, is_active: parseInt(e.target.value) })} style={{ width: '100%', padding: '0.7rem' }}>
                                                <option value={1}>Active</option>
                                                <option value={0}>Blocked / Deactivated</option>
                                            </select>
                                        </div>
                                        <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem' }}>
                                            <button type="submit" style={{ backgroundColor: '#f59e0b', color: 'white', padding: '0.7rem 2rem', borderRadius: 'var(--radius)', border: 'none', fontWeight: '700' }}>Save Changes</button>
                                            <button type="button" onClick={() => setEditingUser(null)} style={{ background: 'none', border: '1px solid var(--border)', padding: '0.7rem', borderRadius: 'var(--radius)' }}>Cancel</button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                                    <thead style={{ background: '#f8fafc', borderBottom: '2px solid var(--border)' }}>
                                        <tr>
                                            <th style={{ textAlign: 'left', padding: '1rem' }}>User Info</th>
                                            <th style={{ textAlign: 'left', padding: '1rem' }}>Academic Context</th>
                                            <th style={{ textAlign: 'left', padding: '1rem' }}>Status</th>
                                            <th style={{ textAlign: 'left', padding: '1rem' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.length === 0 ? (
                                            <tr><td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No users found.</td></tr>
                                        ) : (
                                            users.map(u => (
                                                <tr key={u.id} style={{ borderBottom: '1px solid var(--border)', hover: { background: '#f1f5f9' } }}>
                                                    <td style={{ padding: '1rem' }}>
                                                        <div style={{ fontWeight: '700' }}>{u.name}</div>
                                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.email}</div>
                                                        <div style={{ fontSize: '0.75rem', marginTop: '0.3rem' }}>
                                                            <span style={{
                                                                background: u.role === 'admin' ? '#fee2e2' : u.role === 'moderator' ? '#f0f9ff' : '#f1f5f9',
                                                                color: u.role === 'admin' ? '#dc2626' : u.role === 'moderator' ? '#0ea5e9' : '#64748b',
                                                                padding: '0.1rem 0.5rem',
                                                                borderRadius: '4px',
                                                                fontWeight: '700',
                                                                fontSize: '0.7rem'
                                                            }}>{u.role.toUpperCase()}</span>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '1rem' }}>
                                                        <div style={{ fontSize: '0.85rem', fontWeight: '600' }}>{u.university || 'N/A'}</div>
                                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.department || 'N/A'}</div>
                                                        <div style={{ fontSize: '0.75rem' }}>Year {u.year}, Sem {u.semester}</div>
                                                    </td>
                                                    <td style={{ padding: '1rem' }}>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: u.is_verified ? '#10b981' : '#f59e0b' }}></span>
                                                                <span style={{ fontSize: '0.75rem', fontWeight: '600' }}>{u.is_verified ? 'Verified' : 'Unverified'}</span>
                                                            </div>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: u.is_active ? '#10b981' : '#ef4444' }}></span>
                                                                <span style={{ fontSize: '0.75rem', fontWeight: '600' }}>{u.is_active ? 'Active' : 'Blocked'}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={{ padding: '1rem' }}>
                                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                            <button onClick={() => setEditingUser(u)} style={{ padding: '0.3rem 0.7rem', borderRadius: '4px', background: '#f1f5f9', border: '1px solid var(--border)', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}>Edit</button>
                                                            {u.is_verified ? (
                                                                <button onClick={() => handleUpdateUser(u.id, { is_verified: 0 })} style={{ padding: '0.3rem 0.7rem', borderRadius: '4px', background: 'none', border: '1px solid #f97316', color: '#f97316', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}>Unverify</button>
                                                            ) : (
                                                                <button onClick={() => handleUpdateUser(u.id, { is_verified: 1 })} style={{ padding: '0.3rem 0.7rem', borderRadius: '4px', background: '#10b981', color: 'white', border: 'none', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}>Verify</button>
                                                            )}
                                                            <button onClick={() => handleDeleteUser(u.id)} style={{ padding: '0.3rem 0.7rem', borderRadius: '4px', background: 'white', color: '#ef4444', border: '1px solid #ef4444', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}>Delete</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {!loading && activeTab === 'requests' && (
                        <div className="card">
                            <div className="flex justify-between align-center" style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ margin: 0 }}>Student File Requests</h3>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{requests.length} pending requests</div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {requests.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No requests found.</div>
                                ) : (
                                    requests.map(req => (
                                        <div key={req.id} className="card" style={{ border: '1px solid var(--border)', background: '#f8fafc' }}>
                                            <div className="flex justify-between align-start">
                                                <div>
                                                    <div style={{ fontWeight: '800', fontSize: '1.1rem', color: 'var(--primary)' }}>{req.exam_type_name}</div>
                                                    <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>Year: {req.year_name}</div>
                                                    {req.details && <p style={{ margin: '0.5rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>"{req.details}"</p>}
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <span style={{
                                                        fontSize: '0.75rem',
                                                        padding: '0.2rem 0.6rem',
                                                        borderRadius: '12px',
                                                        background: req.status === 'pending' ? '#fef3c7' : '#d1fae5',
                                                        color: req.status === 'pending' ? '#92400e' : '#065f46',
                                                        fontWeight: '700',
                                                        textTransform: 'uppercase'
                                                    }}>
                                                        {req.status}
                                                    </span>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                                        {new Date(req.request_date).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed #cbd5e1', display: 'flex', gap: '0.5rem' }}>
                                                {req.status === 'pending' && <button onClick={async () => { await api.updateRequestStatus(req.id, 'fulfilled'); showNotification("Request fulfilled"); loadData(); }} style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', backgroundColor: 'var(--primary)', color: 'white', border: 'none', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}>Mark Fulfilled</button>}
                                                {req.status === 'pending' && <button onClick={async () => { await api.updateRequestStatus(req.id, 'rejected'); showNotification("Request dismissed"); loadData(); }} style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', backgroundColor: 'white', color: '#ef4444', border: '1px solid #fca5a5', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer' }}>Dismiss</button>}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {!loading && activeTab === 'settings' && (
                        <div className="card">
                            <h3>Platform Settings</h3>
                            <div style={{ marginTop: '2rem' }}>
                                <div className="flex justify-between align-center" style={{ padding: '1.5rem', border: '1px solid var(--border)', borderRadius: '12px', background: '#f8fafc' }}>
                                    <div>
                                        <div style={{ fontWeight: '700' }}>Email Verification</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Requires students to verify their email before logging in.</div>
                                    </div>
                                    <button
                                        onClick={async () => {
                                            const current = settings.find(s => s.key === "email_verification")?.value === "true";
                                            await api.saveSystemSetting("email_verification", !current ? "true" : "false");
                                            showNotification(`Email verification ${!current ? 'enabled' : 'disabled'}`);
                                            loadData();
                                        }}
                                        style={{
                                            padding: '0.6rem 1.5rem',
                                            borderRadius: '20px',
                                            backgroundColor: settings.find(s => s.key === "email_verification")?.value === "true" ? 'var(--primary)' : '#e2e8f0',
                                            color: settings.find(s => s.key === "email_verification")?.value === "true" ? 'white' : 'var(--text)',
                                            fontWeight: '700'
                                        }}
                                    >
                                        {settings.find(s => s.key === "email_verification")?.value === "true" ? 'ENABLED' : 'DISABLED'}
                                    </button>
                                </div>
                                <div className="flex justify-between align-center" style={{ marginTop: '1rem', padding: '1.5rem', border: '1px solid var(--border)', borderRadius: '12px', background: '#f8fafc' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: '700' }}>Gemini AI API Key</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Required for automatic extraction of exams to Interactive Mode.</div>
                                        <div className="flex gap-1">
                                            <input
                                                id="gemini_api_key_input"
                                                type="password"
                                                defaultValue={settings.find(s => s.key === "gemini_api_key")?.value || ""}
                                                placeholder="AIzaSy..."
                                                style={{ padding: '0.6rem', width: '100%', maxWidth: '400px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                            />
                                            <button
                                                onClick={async () => {
                                                    const val = document.getElementById('gemini_api_key_input').value;
                                                    await api.saveSystemSetting("gemini_api_key", val);
                                                    showNotification("Gemini API Key saved.");
                                                    loadData();
                                                }}
                                                style={{ padding: '0.6rem 1.5rem', backgroundColor: 'var(--primary)', color: 'white', borderRadius: '8px', border: 'none', fontWeight: '700' }}
                                            >Save Key</button>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                    <div className="card" style={{ padding: '1.5rem', border: '1px solid var(--border)' }}>
                                        <h4 style={{ marginBottom: '1.5rem' }}>Visual Branding</h4>
                                        <div className="flex gap-1" style={{ flexDirection: 'column' }}>
                                            <div>
                                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem' }}>Platform Name</label>
                                                <div className="flex gap-1">
                                                    <input
                                                        type="text"
                                                        defaultValue={settings.find(s => s.key === "platform_name")?.value || "EthioExamHub"}
                                                        id="platform_name_input"
                                                        style={{ flex: 1, padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                                                    />
                                                    <button
                                                        onClick={async () => {
                                                            const val = document.getElementById('platform_name_input').value;
                                                            await api.saveSystemSetting("platform_name", val);
                                                            showNotification("Platform name updated");
                                                            loadData();
                                                        }}
                                                        style={{ padding: '0.6rem 1rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '700' }}
                                                    >Update</button>
                                                </div>
                                            </div>

                                            <div style={{ marginTop: '1rem' }}>
                                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem' }}>Platform Logo</label>
                                                <input
                                                    type="file"
                                                    onChange={async (e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            await api.uploadBrandAsset('logo', file);
                                                            showNotification("Logo uploaded successfully");
                                                            loadData();
                                                        }
                                                    }}
                                                    style={{ fontSize: '0.85rem' }}
                                                />
                                            </div>

                                            <div style={{ marginTop: '1rem' }}>
                                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem' }}>Favicon (ICO/PNG)</label>
                                                <input
                                                    type="file"
                                                    onChange={async (e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            await api.uploadBrandAsset('favicon', file);
                                                            showNotification("Favicon updated");
                                                            loadData();
                                                        }
                                                    }}
                                                    style={{ fontSize: '0.85rem' }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="card" style={{ padding: '1.5rem', background: '#f8fafc', border: '1px solid var(--border)' }}>
                                        <h4 style={{ marginBottom: '1rem' }}>Current Logo Preview</h4>
                                        <div style={{ padding: '2rem', background: 'white', borderRadius: '12px', textAlign: 'center', border: '1px dashed var(--border)' }}>
                                            {settings.find(s => s.key === "platform_logo")?.value ? (
                                                <img
                                                    src={`${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/${settings.find(s => s.key === "platform_logo")?.value}`}
                                                    alt="Logo"
                                                    style={{ maxHeight: '60px' }}
                                                />
                                            ) : (
                                                <span style={{ color: 'var(--text-muted)' }}>No logo uploaded</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card" style={{ padding: '1.5rem', border: '1px solid var(--border)', marginTop: '2rem' }}>
                                <h4 style={{ marginBottom: '1.5rem' }}>SMTP Email Configuration</h4>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>Configure these settings to allow the platform to send automated verification emails to students.</p>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                                    {[
                                        { id: 'smtp_host', label: 'SMTP Host', placeholder: 'smtp.gmail.com' },
                                        { id: 'smtp_port', label: 'SMTP Port', placeholder: '587' },
                                        { id: 'smtp_email', label: 'SMTP Email Username', placeholder: 'youremail@gmail.com' },
                                        { id: 'smtp_password', label: 'SMTP Password', placeholder: 'App Password' },
                                        { id: 'smtp_encryption', label: 'Encryption', placeholder: 'tls or ssl' },
                                        { id: 'smtp_sender_name', label: 'Sender Name', placeholder: 'EthioExam Hub' }
                                    ].map(field => (
                                        <div key={field.id}>
                                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.5rem' }}>{field.label}</label>
                                            <input
                                                type={field.id === 'smtp_password' ? 'password' : 'text'}
                                                id={field.id}
                                                defaultValue={settings.find(s => s.key === field.id)?.value || ''}
                                                placeholder={field.placeholder}
                                                style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--border)' }}
                                            />
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={async () => {
                                        const fields = ['smtp_host', 'smtp_port', 'smtp_email', 'smtp_password', 'smtp_encryption', 'smtp_sender_name'];
                                        for (let f of fields) {
                                            const val = document.getElementById(f).value;
                                            await api.saveSystemSetting(f, val);
                                        }
                                        showNotification("SMTP settings saved successfully.");
                                        loadData();
                                    }}
                                    style={{ marginTop: '1.5rem', padding: '0.6rem 1.5rem', backgroundColor: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}
                                >Save SMTP Configuration</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
