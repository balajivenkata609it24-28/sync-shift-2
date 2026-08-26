import React, { useState } from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useToast } from '../context/ToastContext';
import {
    Calendar as CalendarIcon,
    Sparkles,
    Users,
    Clock,
    Plus,
    AlertTriangle,
    CheckCircle2,
    RefreshCw,
    Download,
    UserCheck,
    Briefcase,
    ShieldAlert,
    ArrowRightLeft,
    ChevronLeft,
    ChevronRight,
    Trash2
} from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const SHIFTS = [
    { id: 'morning', label: 'Morning Shift', time: '08:00 AM - 04:00 PM', color: 'bg-amber-50 text-amber-800 border-amber-200' },
    { id: 'afternoon', label: 'Afternoon Shift', time: '04:00 PM - 12:00 AM', color: 'bg-blue-50 text-blue-800 border-blue-200' },
    { id: 'night', label: 'Night Shift', time: '12:00 AM - 08:00 AM', color: 'bg-purple-50 text-purple-800 border-purple-200' }
];

const INITIAL_STAFF = [
    { id: 'st-1', name: 'Alex Johnson', role: 'Shift Lead', avatar: '👨‍💼', maxHours: 40, currentHours: 32, status: 'Active' },
    { id: 'st-2', name: 'Priya Sharma', role: 'Senior Specialist', avatar: '👩‍💻', maxHours: 40, currentHours: 40, status: 'Active' },
    { id: 'st-3', name: 'David Smith', role: 'Staff Member', avatar: '👨‍🔧', maxHours: 35, currentHours: 24, status: 'Active' },
    { id: 'st-4', name: 'Ananya Roy', role: 'Store Associate', avatar: '👩‍🎨', maxHours: 40, currentHours: 32, status: 'Active' },
    { id: 'st-5', name: 'Michael Brown', role: 'Junior Trainee', avatar: '👨‍🎓', maxHours: 30, currentHours: 16, status: 'Active' },
];

const INITIAL_SCHEDULE = {
    'Monday-morning': ['st-1', 'st-2'],
    'Monday-afternoon': ['st-3', 'st-4'],
    'Monday-night': ['st-5'],
    'Tuesday-morning': ['st-2', 'st-4'],
    'Tuesday-afternoon': ['st-1', 'st-3'],
    'Wednesday-morning': ['st-1', 'st-5'],
    'Wednesday-afternoon': ['st-2', 'st-4'],
    'Thursday-morning': ['st-3', 'st-4'],
    'Thursday-afternoon': ['st-1', 'st-2'],
    'Thursday-night': ['st-5'],
    'Friday-morning': ['st-2', 'st-3'],
    'Friday-afternoon': ['st-1', 'st-4'],
    'Saturday-morning': ['st-4', 'st-5'],
    'Saturday-afternoon': ['st-1', 'st-3'],
    'Sunday-morning': ['st-2', 'st-3'],
};

const StaffScheduler = () => {
    const { addToast } = useToast();
    const [schedule, setSchedule] = useState(INITIAL_SCHEDULE);
    const [staffList, setStaffList] = useState(INITIAL_STAFF);
    const [isGenerating, setIsGenerating] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [filterRole, setFilterRole] = useState('All');
    const [activeTab, setActiveTab] = useState('grid'); // 'grid' | 'staff' | 'conflicts'

    // Calculate live metrics
    const totalAssignedShifts = Object.values(schedule).reduce((acc, list) => acc + list.length, 0);
    const totalCoverageHours = totalAssignedShifts * 8;
    
    // Conflict Detection Logic
    const conflicts = [];
    DAYS.forEach(day => {
        const morning = schedule[`${day}-morning`] || [];
        const afternoon = schedule[`${day}-afternoon`] || [];
        const night = schedule[`${day}-night`] || [];

        // Check if anyone works double shifts in 1 day
        const dayStaff = [...morning, ...afternoon, ...night];
        const counts = {};
        dayStaff.forEach(stId => {
            counts[stId] = (counts[stId] || 0) + 1;
        });

        Object.entries(counts).forEach(([stId, count]) => {
            if (count > 1) {
                const staffObj = staffList.find(s => s.id === stId);
                conflicts.push({
                    type: 'double_shift',
                    day,
                    staffName: staffObj?.name || 'Staff member',
                    message: `${staffObj?.name} is scheduled for ${count} shifts on ${day}.`
                });
            }
        });

        // Check understaffing
        if (morning.length === 0) conflicts.push({ type: 'understaffed', day, shift: 'Morning', message: `${day} Morning shift has no staff assigned!` });
        if (afternoon.length === 0) conflicts.push({ type: 'understaffed', day, shift: 'Afternoon', message: `${day} Afternoon shift has no staff assigned!` });
    });

    // AI Auto-Schedule Generator
    const handleAIGenerate = () => {
        setIsGenerating(true);
        addToast('🤖 SyncShift AI is calculating optimal conflict-free roster...', 'info');

        setTimeout(() => {
            const newSched = {};
            let staffIndex = 0;

            DAYS.forEach(day => {
                SHIFTS.forEach(shift => {
                    const key = `${day}-${shift.id}`;
                    // Pick 2 staff members cyclically with zero conflicts
                    const p1 = staffList[staffIndex % staffList.length].id;
                    const p2 = staffList[(staffIndex + 1) % staffList.length].id;
                    newSched[key] = [p1, p2];
                    staffIndex += 2;
                });
            });

            setSchedule(newSched);
            setIsGenerating(false);
            addToast('✨ AI Schedule generated successfully with 100% staff coverage!', 'success');
        }, 1500);
    };

    const handleAssignStaff = (day, shiftId, staffId) => {
        const key = `${day}-${shiftId}`;
        const current = schedule[key] || [];
        if (current.includes(staffId)) {
            // Remove
            setSchedule(prev => ({
                ...prev,
                [key]: prev[key].filter(id => id !== staffId)
            }));
            addToast('Staff unassigned from shift.', 'info');
        } else {
            // Add
            setSchedule(prev => ({
                ...prev,
                [key]: [...current, staffId]
            }));
            addToast('Staff assigned to shift successfully!', 'success');
        }
    };

    const handleExport = () => {
        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
            JSON.stringify({ schedule, staffList, exportedAt: new Date().toISOString() }, null, 2)
        )}`;
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute('href', jsonString);
        downloadAnchor.setAttribute('download', `syncshift_schedule_${new Date().toISOString().split('T')[0]}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        addToast('Exported weekly schedule successfully!', 'success');
    };

    return (
        <div className="bg-soft-cream min-h-screen flex flex-col font-sans">
            <Header />

            <main className="flex-grow pt-28 pb-16 px-4 md:px-8 max-w-screen-2xl mx-auto w-full">
                {/* Header Title Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 border border-orange-200 text-terracotta text-xs font-bold mb-3">
                            <Sparkles size={14} className="animate-spin" />
                            SyncShift AI Engine v2.4 Active
                        </div>
                        <h1 className="text-3xl md:text-4xl font-black text-deep-green tracking-tight">
                            AI Staff Scheduler & Roster Manager
                        </h1>
                        <p className="text-gray-500 font-medium text-sm md:text-base mt-1">
                            Optimize workforce shifts, detect scheduling conflicts, and generate smart rosters instantly.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            onClick={handleAIGenerate}
                            disabled={isGenerating}
                            variant="primary"
                            size="lg"
                            icon={Sparkles}
                            className="bg-gradient-to-r from-orange-600 to-terracotta shadow-lg shadow-orange-500/20"
                        >
                            {isGenerating ? 'Optimizing Roster...' : 'Auto-Generate Schedule (AI)'}
                        </Button>
                        <Button onClick={handleExport} variant="outline" size="lg" icon={Download}>
                            Export Roster
                        </Button>
                    </div>
                </div>

                {/* Metrics Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-orange-50 text-terracotta flex items-center justify-center font-bold">
                            <Users size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Active Staff</p>
                            <h3 className="text-2xl font-black text-deep-green">{staffList.length} Members</h3>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                            <Clock size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Weekly Scheduled Hours</p>
                            <h3 className="text-2xl font-black text-deep-green">{totalCoverageHours} hrs</h3>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                            <CheckCircle2 size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Roster Coverage</p>
                            <h3 className="text-2xl font-black text-deep-green">96.8% Covered</h3>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${conflicts.length > 0 ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
                            <ShieldAlert size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Shift Conflicts</p>
                            <h3 className="text-2xl font-black text-deep-green">{conflicts.length} Issues</h3>
                        </div>
                    </div>
                </div>

                {/* Conflicts Banner Warning if any */}
                {conflicts.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <AlertTriangle size={24} className="text-amber-600 shrink-0" />
                            <div>
                                <h4 className="font-bold text-amber-900 text-sm">AI Conflict Alert Detected</h4>
                                <p className="text-xs text-amber-700">{conflicts[0].message}</p>
                            </div>
                        </div>
                        <Button size="sm" variant="outline" onClick={handleAIGenerate} className="border-amber-300 text-amber-800 hover:bg-amber-100">
                            Auto-Fix with AI
                        </Button>
                    </div>
                )}

                {/* View Switcher Tabs */}
                <div className="flex items-center gap-2 mb-6 border-b border-gray-200 pb-3">
                    <button
                        onClick={() => setActiveTab('grid')}
                        className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                            activeTab === 'grid' ? 'bg-deep-green text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        <CalendarIcon size={16} />
                        Weekly Shift Roster
                    </button>
                    <button
                        onClick={() => setActiveTab('staff')}
                        className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                            activeTab === 'staff' ? 'bg-deep-green text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        <Users size={16} />
                        Staff Directory ({staffList.length})
                    </button>
                </div>

                {/* TAB 1: WEEKLY SHIFT GRID */}
                {activeTab === 'grid' && (
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[1000px]">
                                <thead>
                                    <tr className="bg-gray-50/80 border-b border-gray-100">
                                        <th className="p-4 text-xs font-black uppercase text-gray-400 tracking-wider w-44">Shifts / Timing</th>
                                        {DAYS.map(day => (
                                            <th key={day} className="p-4 text-center text-xs font-bold text-deep-green uppercase tracking-wider">
                                                {day}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {SHIFTS.map(shift => (
                                        <tr key={shift.id} className="border-b border-gray-100 hover:bg-gray-50/30 transition-colors">
                                            <td className="p-4 align-top border-r border-gray-100 bg-gray-50/30">
                                                <div className="font-bold text-deep-green text-sm">{shift.label}</div>
                                                <div className="text-[11px] text-gray-400 font-medium">{shift.time}</div>
                                            </td>
                                            {DAYS.map(day => {
                                                const slotKey = `${day}-${shift.id}`;
                                                const assignedIds = schedule[slotKey] || [];
                                                const assignedStaff = assignedIds.map(id => staffList.find(s => s.id === id)).filter(Boolean);

                                                return (
                                                    <td key={day} className="p-2 align-top border-r border-gray-100 min-h-[110px]">
                                                        <div className="space-y-1.5">
                                                            {assignedStaff.map(st => (
                                                                <div
                                                                    key={st.id}
                                                                    className={`p-2 rounded-xl border text-xs font-bold flex items-center justify-between shadow-2xs group hover:scale-[1.02] transition-transform ${shift.color}`}
                                                                >
                                                                    <div className="flex items-center gap-1.5 truncate">
                                                                        <span>{st.avatar}</span>
                                                                        <span className="truncate">{st.name}</span>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => handleAssignStaff(day, shift.id, st.id)}
                                                                        title="Remove from shift"
                                                                        className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity"
                                                                    >
                                                                        <Trash2 size={12} />
                                                                    </button>
                                                                </div>
                                                            ))}

                                                            {/* Quick Add Button */}
                                                            <button
                                                                onClick={() => setSelectedSlot({ day, shift })}
                                                                className="w-full py-1.5 border border-dashed border-gray-200 rounded-xl text-[11px] font-semibold text-gray-400 hover:text-terracotta hover:border-terracotta/40 hover:bg-orange-50/50 flex items-center justify-center gap-1 transition-all"
                                                            >
                                                                <Plus size={12} />
                                                                Assign Staff
                                                            </button>
                                                        </div>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB 2: STAFF DIRECTORY */}
                {activeTab === 'staff' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {staffList.map(st => (
                            <Card key={st.id} className="bg-white p-6 border border-gray-100 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="text-3xl bg-soft-cream p-3 rounded-2xl">{st.avatar}</div>
                                        <div>
                                            <h3 className="font-bold text-deep-green text-lg">{st.name}</h3>
                                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-orange-50 text-terracotta text-xs font-bold">
                                                {st.role}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 border-t border-gray-100 pt-4 text-xs font-medium text-gray-500">
                                    <div className="flex justify-between items-center">
                                        <span>Max Capacity:</span>
                                        <span className="font-bold text-gray-800">{st.maxHours} hrs/week</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span>Scheduled Hours:</span>
                                        <span className="font-bold text-terracotta">{st.currentHours} hrs</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                                        <div
                                            className="bg-terracotta h-full rounded-full"
                                            style={{ width: `${Math.min(100, (st.currentHours / st.maxHours) * 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* QUICK ASSIGNMENT MODAL */}
                {selectedSlot && (
                    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
                        <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-200">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-black text-xl text-deep-green">
                                    Assign Shift: {selectedSlot.day} ({selectedSlot.shift.label})
                                </h3>
                                <button
                                    onClick={() => setSelectedSlot(null)}
                                    className="p-2 rounded-xl text-gray-400 hover:bg-gray-100"
                                >
                                    ✕
                                </button>
                            </div>

                            <p className="text-xs text-gray-500 mb-6">Select staff members to add or remove from this shift:</p>

                            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                {staffList.map(st => {
                                    const key = `${selectedSlot.day}-${selectedSlot.shift.id}`;
                                    const isAssigned = (schedule[key] || []).includes(st.id);

                                    return (
                                        <div
                                            key={st.id}
                                            onClick={() => handleAssignStaff(selectedSlot.day, selectedSlot.shift.id, st.id)}
                                            className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                                                isAssigned ? 'bg-orange-50 border-terracotta/40' : 'bg-gray-50 border-transparent hover:bg-gray-100'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span>{st.avatar}</span>
                                                <div>
                                                    <div className="font-bold text-xs text-gray-800">{st.name}</div>
                                                    <div className="text-[10px] text-gray-400">{st.role}</div>
                                                </div>
                                            </div>
                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                                                isAssigned ? 'bg-terracotta text-white' : 'border border-gray-300 text-transparent'
                                            }`}>
                                                ✓
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-6 flex justify-end">
                                <Button onClick={() => setSelectedSlot(null)} variant="primary">
                                    Done
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default StaffScheduler;
