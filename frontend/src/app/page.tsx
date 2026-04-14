"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Users, IndianRupee, CalendarOff, ArrowUpRight, ArrowDownRight, ClipboardList } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

type Helper = {
  _id: string;
  name: string;
  role: string;
  salary: number;
  photo_url: string;
  allowed_leaves: number;
  leaves: any[];
};

export default function Home() {
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchHelpers();
  }, []);

  const fetchHelpers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/helpers");
      setHelpers(res.data);
    } catch (err) {
      toast.error("Failed to fetch helpers. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const getLeavesTakenThisMonth = (leaves: any[]) => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    return leaves.filter((l) => {
      const d = new Date(l.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).length;
  };

  // derived state
  const totalSalary = helpers.reduce((sum, h) => sum + h.salary, 0);
  const totalLeavesThisMonth = helpers.reduce((sum, h) => sum + getLeavesTakenThisMonth(h.leaves), 0);

  return (
    <main className="animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Welcome back, Kushagra!</h1>
          <p className="text-gray-500 mt-2 text-sm">Real-time information and activities of your household staff.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-[var(--color-primary)] text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-sm hover:opacity-90 transition-opacity"
        >
          <Plus size={16} /> New Helper
        </button>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-card p-6 flex flex-col justify-between">
          <div className="flex items-center gap-3 text-gray-600 mb-4">
            <span className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-500"><Users size={18} /></span>
            <span className="font-medium text-sm">Total Staff</span>
          </div>
          <div>
            <h2 className="text-3xl font-bold">{helpers.length}</h2>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-2">
              <ArrowUpRight size={14} /> +1 New this month
            </p>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col justify-between">
          <div className="flex items-center gap-3 text-gray-600 mb-4">
            <span className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500"><IndianRupee size={18} /></span>
            <span className="font-medium text-sm">Base Payouts</span>
          </div>
          <div>
            <h2 className="text-3xl font-bold">₹{totalSalary.toLocaleString('en-IN')}</h2>
            <p className="text-xs text-gray-500 flex items-center gap-1 mt-2">
              Before leave deductions
            </p>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col justify-between">
          <div className="flex items-center gap-3 text-gray-600 mb-4">
            <span className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-500"><CalendarOff size={18} /></span>
            <span className="font-medium text-sm">Leaves Taken</span>
          </div>
          <div>
            <h2 className="text-3xl font-bold">{totalLeavesThisMonth}</h2>
            <p className="text-xs text-red-500 flex items-center gap-1 mt-2">
              <ArrowDownRight size={14} /> Recorded this month
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main List */}
        <div className="xl:col-span-2 glass-card p-0 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white">
            <h3 className="font-bold text-gray-900 text-lg">Staff Directory</h3>
            <span className="text-sm font-medium text-[var(--color-primary)] cursor-pointer">View All</span>
          </div>

          <div className="p-0 bg-white min-h-[300px]">
            {loading ? (
              <div className="p-8 text-center text-gray-400 animate-pulse">Loading directory...</div>
            ) : helpers.length === 0 ? (
              <div className="text-center py-16">
                <ClipboardList size={40} className="mx-auto text-gray-300 mb-4" />
                <p className="text-sm text-gray-500">No staff added yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {helpers.map((helper) => {
                  const leavesTaken = getLeavesTakenThisMonth(helper.leaves);
                  const isExceeded = leavesTaken > helper.allowed_leaves;

                  return (
                    <Link href={`/helper/${helper._id}`} key={helper._id} className="flex items-center justify-between p-5 hover:bg-gray-50/50 transition-colors group">
                      <div className="flex items-center gap-4">
                        <img
                          src={helper.photo_url || "https://api.dicebear.com/7.x/notionists/svg?seed=fallback"}
                          alt={helper.name}
                          onError={(e) => { e.currentTarget.src = "https://api.dicebear.com/7.x/notionists/svg?seed=fallback"; }}
                          className="w-12 h-12 rounded-full object-cover border border-gray-100 bg-white group-hover:scale-105 transition-transform"
                        />
                        <div>
                          <h4 className="font-semibold text-gray-900 group-hover:text-[var(--color-primary)] transition-colors">{helper.name}</h4>
                          <p className="text-xs text-gray-500 mt-0.5">{helper.role} • ₹{helper.salary.toLocaleString()}/mo</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-8">
                        <div className="text-right hidden sm:block">
                          <p className="text-sm font-medium text-gray-900">{leavesTaken} / {helper.allowed_leaves}</p>
                          <p className="text-xs text-gray-500">Leaves</p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-semibold w-24 text-center ${isExceeded ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                          {isExceeded ? 'Exceeded' : 'Normal'}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Side Panel / AI insight equivalent */}
        <div className="glass-card bg-gradient-to-b from-blue-50/50 to-white overflow-hidden flex flex-col relative h-[450px]">
          <div className="absolute top-0 inset-x-0 h-1 bg-[var(--color-primary)] opacity-80" />
          <div className="p-6 pb-2 text-center mt-4">
            <div className="w-12 h-12 bg-blue-100 text-[var(--color-primary)] rounded-2xl mx-auto flex items-center justify-center mb-4 transform rotate-3">
              <ClipboardList size={24} />
            </div>
            <h3 className="font-bold text-gray-900 text-lg mb-1">Status Overview</h3>
            <p className="text-xs text-gray-500 leading-relaxed px-4">
              Here is a quick snapshot of your active staff limits.
            </p>
          </div>

          <div className="p-6 space-y-4 flex-1">
            <div className="bg-white p-4 rounded-xl border border-blue-50 shadow-sm">
              <h4 className="text-sm font-bold text-gray-800 mb-1">
                {helpers.filter(h => getLeavesTakenThisMonth(h.leaves) > h.allowed_leaves).length} staff exceeded limits.
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed mb-3">Review their deductions on the profile view to correctly payout salary.</p>
              <span className="text-xs font-semibold text-[var(--color-primary)] cursor-pointer">Review Attendance →</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-blue-50 shadow-sm">
              <h4 className="text-sm font-bold text-gray-800 mb-1">Quick Insights</h4>
              <div className="space-y-2 mt-3">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Total Staff</span>
                  <span className="font-semibold text-gray-900">{helpers.length}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Est. Deductions</span>
                  <span className="font-semibold text-orange-500">Pending Eval</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <AddHelperModal onClose={() => setIsModalOpen(false)} onAdded={fetchHelpers} />
      )}
    </main>
  );
}

function AddHelperModal({ onClose, onAdded }: { onClose: () => void, onAdded: () => void }) {
  const [formData, setFormData] = useState({
    name: "", phone: "", role: "Maid", salary: "", visits_per_day: "1", allowed_leaves: "2", photo_url: ""
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post("http://localhost:5000/helper", formData);
      toast.success("Helper added successfully!");
      onAdded();
      onClose();
    } catch (err) {
      toast.error("Failed to add helper.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 animate-in fade-in zoom-in duration-200">
        <div className="border-b border-gray-100 pb-4 mb-4">
          <h2 className="text-xl font-bold">New Helper Profile</h2>
          <p className="text-xs text-gray-500 mt-1">Add a new household staff member.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">Name</label>
            <input required type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">Role</label>
              <select className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                <option>Maid</option>
                <option>Cook</option>
                <option>Cleaner</option>
                <option>Driver</option>
                <option>Nanny</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">Phone</label>
              <input required type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">Monthly Salary</label>
              <input required type="number" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.salary} onChange={e => setFormData({ ...formData, salary: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">Visits / Day</label>
              <input required type="number" min="1" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.visits_per_day} onChange={e => setFormData({ ...formData, visits_per_day: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">Allowed Leaves/Mo</label>
              <input required type="number" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.allowed_leaves} onChange={e => setFormData({ ...formData, allowed_leaves: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">Photo URL</label>
              <input type="text" placeholder="https://..." className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.photo_url} onChange={e => setFormData({ ...formData, photo_url: e.target.value })} />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 mt-4">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-100 transition-colors">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl text-sm font-medium bg-[var(--color-primary)] text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
              {saving ? 'Adding...' : 'Save Helper'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
