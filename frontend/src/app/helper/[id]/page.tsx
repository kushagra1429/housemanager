"use client";

import { useEffect, useState, use } from "react";
import axios from "axios";
import { ArrowLeft, Phone, Calendar as CalendarIcon, Briefcase, IndianRupee, ClipboardList, Wallet, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { format, isSameDay } from "date-fns";

type Leave = { date: string; missed_visits: number };

type Helper = {
  _id: string;
  name: string;
  role: string;
  salary: number;
  phone: string;
  visits_per_day: number;
  allowed_leaves: number;
  join_date: string;
  photo_url: string;
  leaves: Leave[];
};

type Salary = {
  year: number;
  month: number;
  days_in_month: number;
  monthly_salary: number;
  per_day_salary: number;
  per_visit_salary: number;
  total_leaves_taken: number;
  allowed_leaves: number;
  extra_leaves: number;
  deduction_amount: number;
  final_payable_salary: number;
};

export default function HelperDetail({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;
  const [helper, setHelper] = useState<Helper | null>(null);
  const [salary, setSalary] = useState<Salary | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedLeaveDate, setSelectedLeaveDate] = useState<string | null>(null);
  const [isAddingLeave, setIsAddingLeave] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [helperRes, salaryRes] = await Promise.all([
        axios.get(`http://localhost:5000/helper/${id}`),
        axios.get(`http://localhost:5000/helper/${id}/salary`)
      ]);
      setHelper(helperRes.data);
      setSalary(salaryRes.data);
    } catch (err) {
      toast.error("Failed to load details");
    } finally {
      setLoading(false);
    }
  };

  const handleDayClick = (value: Date) => {
    // Prevent adding leave in future if we want, but let's just allow it
    const dateStr = format(value, "yyyy-MM-dd");
    if (!helper) return;

    // Check if already marked as leave
    if (helper.leaves.find(l => l.date === dateStr)) {
      toast.error("Leave already marked for this date");
      return;
    }

    setSelectedLeaveDate(dateStr);
  };

  const confirmLeave = async () => {
    if (!selectedLeaveDate || !helper) return;
    setIsAddingLeave(true);
    try {
      await axios.post(`http://localhost:5000/helper/${id}/leave`, {
        date: selectedLeaveDate,
        missed_visits: helper.visits_per_day
      });
      toast.success("Leave added");
      setSelectedLeaveDate(null);
      fetchData(); // refresh data
    } catch (err) {
      toast.error("Failed to add leave");
    } finally {
      setIsAddingLeave(false);
    }
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await axios.delete(`http://localhost:5000/helper/${id}`);
      toast.success("Helper deleted");
      router.push("/");
    } catch (err) {
      toast.error("Failed to delete helper");
      setIsDeleting(false);
    }
  };

  if (loading) return <div className="p-20 text-center animate-pulse text-gray-400">Loading...</div>;
  if (!helper || !salary) return <div className="text-center p-10">Not found</div>;

  const tileClassName = ({ date, view }: { date: Date, view: string }) => {
    if (view === 'month') {
      const isLeave = helper.leaves.find(l => isSameDay(new Date(l.date), date));
      if (isLeave) return "bg-red-100 text-red-600 font-bold border-red-200 border rounded-lg !important";
      
      const joinDate = new Date(helper.join_date);
      const today = new Date();
      if (date >= joinDate && date <= today && !isLeave) {
        return "bg-green-50 text-green-700 font-medium rounded-lg !important";
      }
    }
    return null;
  };

  return (
    <main>
      <Link href="/" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors">
        <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
      </Link>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 align-top">
        {/* Profile Card */}
        <div className="lg:col-span-1 glass-card p-6 h-fit text-center relative">
          <button 
            onClick={() => setIsDeleteModalOpen(true)}
            className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
            title="Delete helper"
          >
            <Trash2 size={18} />
          </button>
          
          <img 
            src={helper.photo_url || "https://api.dicebear.com/7.x/notionists/svg?seed=fallback"} 
            alt={helper.name} 
            onError={(e) => { e.currentTarget.src = "https://api.dicebear.com/7.x/notionists/svg?seed=fallback"; }}
            className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-white shadow-xl mb-4 bg-white" 
          />
          <h2 className="text-2xl font-bold">{helper.name}</h2>
          <p className="text-gray-500 font-medium mb-6">{helper.role}</p>

          <div className="space-y-4 text-left border-t pt-4 border-gray-100">
            <div className="flex items-center gap-3 text-sm">
              <Phone size={18} className="text-gray-400" />
              <span>{helper.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <CalendarIcon size={18} className="text-gray-400" />
              <span>Joined {helper.join_date}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <ClipboardList size={18} className="text-gray-400" />
              <span>{helper.visits_per_day} visits/day</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Briefcase size={18} className="text-gray-400" />
              <span>{helper.allowed_leaves} allowed leaves/mo</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {/* Salary Breakdown Card */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
              <Wallet className="text-[var(--color-primary)]" /> Salary Calculation ({format(new Date(salary.year, salary.month - 1), 'MMMM yyyy')})
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Base Salary</p>
                <p className="text-xl font-bold flex items-center"><IndianRupee size={16} />{salary.monthly_salary}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Leaves Taken</p>
                <p className="text-xl font-bold">{salary.total_leaves_taken}</p>
              </div>
              <div className={`p-4 rounded-xl border ${salary.deduction_amount > 0 ? 'bg-red-50 border-red-100' : 'bg-gray-50 border-gray-100'}`}>
                <p className={`text-xs uppercase font-semibold mb-1 ${salary.deduction_amount > 0 ? 'text-red-500' : 'text-gray-500'}`}>Deductions</p>
                <p className="text-xl font-bold flex items-center text-red-600">
                  <IndianRupee size={16} />{salary.deduction_amount.toFixed(0)}
                </p>
              </div>
              <div className="bg-[var(--color-primary)] text-white p-4 rounded-xl shadow-md">
                <p className="text-xs text-primary-foreground/80 uppercase font-semibold mb-1">Final Payable</p>
                <p className="text-2xl font-bold flex items-center"><IndianRupee size={20} />{salary.final_payable_salary.toFixed(0)}</p>
              </div>
            </div>

            <div className="text-sm text-gray-500 bg-blue-50/50 p-3 rounded-lg border border-blue-100">
              <p>Per day salary is computed as <strong className="text-gray-700">₹{salary.per_day_salary.toFixed(2)}</strong> ({salary.monthly_salary} / {salary.days_in_month} days).</p>
              {salary.extra_leaves > 0 ? (
                <p className="mt-1">Deduction is for <strong className="text-gray-700">{salary.extra_leaves} extra leaves</strong>.</p>
              ) : (
                <p className="mt-1 text-green-600">No extra leaves taken.</p>
              )}
            </div>
          </div>

          {/* Calendar Section */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-1">
              <CalendarIcon className="text-[var(--color-primary)]" /> Attendance & Leaves
            </h3>
            <p className="text-sm text-gray-500 mb-4">Click any date to mark a leave. Working days are highlighted green.</p>
            <div className="flex justify-center">
              <Calendar 
                onClickDay={handleDayClick}
                tileClassName={tileClassName}
                className="w-full max-w-lg border-none! font-sans shadow-sm rounded-xl overflow-hidden"
              />
            </div>
          </div>
        </div>
      </div>

      {selectedLeaveDate && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 glass-card animate-in fade-in zoom-in duration-200">
            <h2 className="text-xl font-semibold mb-2">Mark Leave?</h2>
            <p className="text-gray-500 text-sm mb-6">
              Are you sure you want to mark <span className="font-semibold text-gray-800">{selectedLeaveDate}</span> as a leave day for {helper.name}?
            </p>
            <div className="flex justify-end gap-3 flex-wrap">
              <button 
                onClick={() => setSelectedLeaveDate(null)} 
                className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
                disabled={isAddingLeave}
              >
                Cancel
              </button>
              <button 
                onClick={confirmLeave} 
                className="px-4 py-2 rounded-lg text-sm font-medium bg-[var(--color-danger)] text-white hover:opacity-90 disabled:opacity-50 transition-colors flex items-center gap-2"
                disabled={isAddingLeave}
              >
                {isAddingLeave ? 'Saving...' : 'Yes, mark leave'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 glass-card animate-in fade-in zoom-in duration-200">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-500 flex items-center justify-center mb-4">
              <Trash2 size={24} />
            </div>
            <h2 className="text-xl font-semibold mb-2">Delete Helper?</h2>
            <p className="text-gray-500 text-sm mb-6">
              Are you sure you want to permanently delete <span className="font-semibold text-gray-800">{helper.name}</span>? This action cannot be undone and all their attendance records will be lost.
            </p>
            <div className="flex justify-end gap-3 flex-wrap">
              <button 
                onClick={() => setIsDeleteModalOpen(false)} 
                className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete} 
                className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
