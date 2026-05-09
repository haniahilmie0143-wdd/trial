import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Plus, Users, DollarSign, BookOpen, Video, AlertCircle, X } from 'lucide-react';

export default function InstructorDashboard() {
  const [courses,    setCourses]    = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [error,      setError]      = useState('');
  const [formError,  setFormError]  = useState('');
  const [saving,     setSaving]     = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', category: '', level: 'beginner', price: '',
  });

  useEffect(() => {
    api.get('/courses/mine')
      .then(({ data }) => setCourses(data.courses || []))
      .catch(() => setError('Failed to load your courses.'));
  }, []);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const { data } = await api.post('/courses', form);
      setCourses((prev) => [data.course, ...prev]);
      setShowCreate(false);
      setForm({ title: '', description: '', category: '', level: 'beginner', price: '' });
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to create course.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (courseId, current) => {
    try {
      await api.put(`/courses/${courseId}`, { isPublished: !current });
      setCourses((prev) =>
        prev.map((c) => c._id === courseId ? { ...c, isPublished: !current } : c)
      );
    } catch {
      setError('Failed to update course status.');
    }
  };

  const totalStudents = courses.reduce((a, c) => a + (c.enrolledCount || 0), 0);

  const stats = [
    { icon: BookOpen,   label: 'Total courses',  value: courses.length,                              color: 'text-blue-600 bg-blue-50' },
    { icon: Users,      label: 'Total students', value: totalStudents,                               color: 'text-green-600 bg-green-50' },
    { icon: DollarSign, label: 'Revenue',        value: '$—',                                        color: 'text-purple-600 bg-purple-50' },
    { icon: Video,      label: 'Published',      value: courses.filter((c) => c.isPublished).length, color: 'text-amber-600 bg-amber-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Instructor Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your courses and students</p>
        </div>
        <button
          onClick={() => { setShowCreate(true); setFormError(''); }}
          className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-brand-700 transition-colors text-sm flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          New course
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-6 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-sm text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Courses table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Course', 'Students', 'Price', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-semibold text-gray-600 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {courses.map((c) => (
                <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900 max-w-xs">
                    <span className="block truncate">{c.title}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{c.enrolledCount || 0}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{c.isFree ? 'Free' : `$${c.price}`}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      c.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {c.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button
                      onClick={() => togglePublish(c._id, c.isPublished)}
                      className="text-brand-600 hover:text-brand-800 hover:underline text-xs font-semibold"
                    >
                      {c.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {courses.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <BookOpen className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            No courses yet — create your first one!
          </div>
        )}
      </div>

      {/* Create course modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-900">Create new course</h2>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">{formError}</div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              {[
                { name: 'title',    label: 'Course title',        type: 'text',   placeholder: 'e.g. Complete React Course 2024', required: true },
                { name: 'category', label: 'Category',            type: 'text',   placeholder: 'e.g. Web Development',            required: true },
                { name: 'price',    label: 'Price (0 for free)',  type: 'number', placeholder: '29.99',                          required: false },
              ].map(({ name, label, type, placeholder, required }) => (
                <div key={name}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input
                    type={type}
                    name={name}
                    placeholder={placeholder}
                    value={form[name]}
                    onChange={handleChange}
                    required={required}
                    min={name === 'price' ? 0 : undefined}
                    step={name === 'price' ? '0.01' : undefined}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  />
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
                <select
                  name="level"
                  value={form.level}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  required
                  placeholder="What will students learn from this course?"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition resize-none"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="flex-1 border border-gray-300 rounded-xl py-2.5 text-sm font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-brand-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-brand-700 transition-colors disabled:opacity-60"
                >
                  {saving ? 'Creating…' : 'Create course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
