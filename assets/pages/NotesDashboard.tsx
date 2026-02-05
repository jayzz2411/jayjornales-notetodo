import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Search, Plus, CheckCircle, Circle, Clock, LogOut, X } from 'lucide-react';

interface Note {
    id: number;
    title: string;
    content: string;
    category: string;
    status: 'new' | 'todo' | 'done';
}

interface DashboardProps {
    user: any;
    onLogout: () => void;
}

const CATEGORIES = ["Personal", "Work", "Ideas", "Shopping", "Other"];

const NotesDashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
    const [notes, setNotes] = useState<Note[]>([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Form states
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0]);

    const fetchNotes = async () => {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (statusFilter) params.append('status', statusFilter);
        if (categoryFilter) params.append('category', categoryFilter);

        const res = await axios.get(`/api/notes?${params.toString()}`);
        setNotes(res.data);
    };

    useEffect(() => {
        fetchNotes();
    }, [search, statusFilter, categoryFilter]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        await axios.post('/api/notes', { title, content, category });
        setTitle('');
        setContent('');
        setCategory(CATEGORIES[0]);
        setIsCreateModalOpen(false);
        fetchNotes();
    };

    const handleUpdateStatus = async (id: number, status: string) => {
        await axios.patch(`/api/notes/${id}`, { status });
        fetchNotes();
    };

    const handleDelete = async (id: number) => {
        if (confirm('Delete this note?')) {
            await axios.delete(`/api/notes/${id}`);
            fetchNotes();
        }
    };

    const handleLogout = async () => {
        try {
            await axios.get('/api/logout');
        } finally {
            onLogout();
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-4 md:p-8">
            <header className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">My Notes</h1>
                    <p className="text-sm text-gray-500">Logged in as {user.email}</p>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center text-gray-600 hover:text-red-600 transition-colors"
                >
                    <LogOut className="w-5 h-5 mr-1" /> Logout
                </button>
            </header>

            <div className="grid gap-6 md:grid-cols-4">
                {/* Sidebar / Filters */}
                <aside className="space-y-6">
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center justify-center w-full p-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-md transform active:scale-95"
                    >
                        <Plus className="w-5 h-5 mr-1" /> New Note
                    </button>

                    <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                        <h3 className="mb-3 font-semibold text-gray-700">Filters</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Status</label>
                                <select
                                    className="w-full mt-1 p-2 border rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                >
                                    <option value="">All Statuses</option>
                                    <option value="new">New</option>
                                    <option value="todo">To Do</option>
                                    <option value="done">Done</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Category</label>
                                <select
                                    className="w-full mt-1 p-2 border rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                >
                                    <option value="">All Categories</option>
                                    {CATEGORIES.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main content */}
                <main className="md:col-span-3 space-y-6">
                    {/* Search Bar */}
                    <div className="relative group">
                        <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            className="w-full pl-10 pr-4 py-3 border border-transparent rounded-xl bg-white focus:bg-white focus:ring-4 focus:ring-blue-50/50 shadow-sm transition-all outline-none"
                            placeholder="Search your notes..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Note List */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        {notes.map(note => (
                            <div key={note.id} className="group p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                <div className="flex justify-between items-start mb-3">
                                    <span className="px-2.5 py-1 text-[10px] font-bold tracking-widest text-blue-600 bg-blue-50 rounded-full uppercase">
                                        {note.category}
                                    </span>
                                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleUpdateStatus(note.id, 'done')} className={`p-1 rounded-md hover:bg-green-50 transition-colors ${note.status === 'done' ? 'text-green-600 bg-green-50' : 'text-gray-400 hover:text-green-600'}`}>
                                            <CheckCircle className="w-5 h-5" />
                                        </button>
                                        <button onClick={() => handleUpdateStatus(note.id, 'todo')} className={`p-1 rounded-md hover:bg-blue-50 transition-colors ${note.status === 'todo' ? 'text-blue-600 bg-blue-50' : 'text-gray-400 hover:text-blue-600'}`}>
                                            <Clock className="w-5 h-5" />
                                        </button>
                                        <button onClick={() => handleDelete(note.id)} className="p-1 text-gray-300 hover:text-red-500 transition-colors">
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-800 leading-tight">{note.title}</h3>
                                <p className="mt-2 text-sm text-gray-500 line-clamp-3 leading-relaxed">{note.content}</p>
                            </div>
                        ))}
                    </div>

                    {notes.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-100">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                <Plus className="w-8 h-8 text-gray-300" />
                            </div>
                            <p className="text-gray-400 font-medium">No notes found. Create your first note!</p>
                        </div>
                    )}
                </main>
            </div>

            {/* Create Note Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4 overflow-hidden">
                    <div
                        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
                        onClick={() => setIsCreateModalOpen(false)}
                    ></div>

                    <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl transform transition-all animate-in fade-in zoom-in duration-300">
                        <div className="flex items-center justify-between p-6 border-b border-gray-50">
                            <h3 className="text-xl font-bold text-gray-900">Create New Note</h3>
                            <button
                                onClick={() => setIsCreateModalOpen(false)}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form className="p-6 space-y-4" onSubmit={handleCreate}>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
                                <input
                                    className="w-full px-4 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
                                    placeholder="Enter note title..."
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Content</label>
                                <textarea
                                    className="w-full px-4 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500/20 transition-all outline-none h-40 resize-none"
                                    placeholder="Write your note content here..."
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                                    <select
                                        className="w-full px-4 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        required
                                    >
                                        {CATEGORIES.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4 space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-8 py-2.5 text-sm font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all transform active:scale-95"
                                >
                                    Save Note
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotesDashboard;
