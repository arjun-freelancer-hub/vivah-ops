import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  ClipboardCheck,
  Wallet,
  Gift,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Upload,
  RotateCcw,
  Heart,
  MapPin,
  Phone,
  UserCheck,
  IndianRupee,
  Sparkles,
  Calendar,
  Menu,
  X,
  ChevronRight,
  Store,
  Check
} from 'lucide-react';

// --- INITIAL REALISTIC SAMPLE DATA ---
const INITIAL_DATA = {
  weddingDetails: {
    coupleName: "Aarav & Ananya",
    weddingDate: "2027-02-18",
    city: "Patna & Jaipur",
    totalBudget: 2500000,
  },
  guests: [
    {
      id: "g1",
      name: "Dr. Rajeshwar Sharma & Family",
      side: "Groom",
      headcount: 4,
      phone: "+91 98350 11223",
      address: "Boring Road, Near Pani Tanki, Patna, Bihar 800001",
      status: "Confirmed",
      notes: "Need 2 rooms at Hotel Maurya from Feb 17-19"
    },
    {
      id: "g2",
      name: "Vikramaditya Singhania & Family",
      side: "Bride",
      headcount: 5,
      phone: "+91 98290 44556",
      address: "C-Scheme, Ashok Marg, Jaipur, Rajasthan 302001",
      status: "Invited",
      notes: "VIP Family - Airport pickup required"
    },
    {
      id: "g3",
      name: "Suresh Chandra Verma",
      side: "Groom",
      headcount: 2,
      phone: "+91 94310 77889",
      address: "Kankarbagh Colony, Sector 4, Patna, Bihar 800020",
      status: "Card Printed",
      notes: "Deliver physical card personally this Sunday"
    },
    {
      id: "g4",
      name: "Neha & Rohan Kapoor",
      side: "Mutual",
      headcount: 2,
      phone: "+91 99100 33445",
      address: "DLF Phase 4, Gurugram, Haryana 122009",
      status: "Confirmed",
      notes: "Digital E-vite sent; arriving morning flight"
    },
    {
      id: "g5",
      name: "Pt. Harishankar Mishra",
      side: "Groom",
      headcount: 2,
      phone: "+91 93341 55667",
      address: "Rajendra Nagar, Road No. 3, Patna, Bihar 800016",
      status: "Pending",
      notes: "Family Priest - Must invite with traditional Tilak platter"
    }
  ],
  shopping: [
    {
      id: "s1",
      item: "Banarasi Silk Bridal & Trousseau Sarees (5 pcs)",
      category: "Outfits & Jewelry",
      quantity: "5 Sets",
      source: "Madanpura Silk Weavers, Varanasi",
      buyer: "Sunita Devi (Mother)",
      status: "Picked Up",
      notes: "Fall & pico completed"
    },
    {
      id: "s2",
      item: "Brass Pooja Thali, Kalash & Hawan Samagri",
      category: "Rituals/Puja",
      quantity: "1 Complete Kit",
      source: "Khetan Market & Bakarganj, Patna",
      buyer: "Ramesh Uncle",
      status: "Ordered",
      notes: "Check list with Panditji before pickup"
    },
    {
      id: "s3",
      item: "Dry Fruit & Saffron Welcome Hampers",
      category: "Hospitality/Food",
      quantity: "120 Boxes",
      source: "Khari Baoli Wholesale, Old Delhi",
      buyer: "Kabir (Brother)",
      status: "To Buy",
      notes: "Include custom printed thank-you note inside"
    },
    {
      id: "s4",
      item: "Marigold & Jasmine Floral Strings for Haldi",
      category: "Decor",
      quantity: "150 Garlands",
      source: "Phool Mandi, Bans Ghat, Patna",
      buyer: "Ankit (Cousin)",
      status: "Ordered",
      notes: "Delivery at 6:00 AM sharp on Haldi morning"
    },
    {
      id: "s5",
      item: "Custom Silver Safa & Kalgi for Baraat",
      category: "Outfits & Jewelry",
      quantity: "45 Pieces",
      source: "Johari Bazaar, Jaipur",
      buyer: "Aarav (Groom)",
      status: "Picked Up",
      notes: "Extra pins and turban tying artist booked"
    }
  ],
  tasks: [
    {
      id: "t1",
      title: "Finalize Menu & Live Chaat Counter Tasting",
      ceremony: "Reception",
      assignee: "Papa & Chacha Ji",
      deadline: "2027-01-25",
      priority: "High",
      status: "In Progress"
    },
    {
      id: "t2",
      title: "Coordinate Sangeet Dance Rehearsal & DJ Playlist",
      ceremony: "Sangeet",
      assignee: "Priya & Kabir",
      deadline: "2027-02-05",
      priority: "Medium",
      status: "In Progress"
    },
    {
      id: "t3",
      title: "Book Tempo Travellers & Innova Fleet for Baraat",
      ceremony: "Wedding Day",
      assignee: "Vikram (Cousin)",
      deadline: "2027-01-20",
      priority: "High",
      status: "Completed"
    },
    {
      id: "t4",
      title: "Confirm Mehendi Artists & Organic Cone Supply",
      ceremony: "Mehendi",
      assignee: "Ritu Bua",
      deadline: "2027-02-01",
      priority: "Medium",
      status: "Completed"
    },
    {
      id: "t5",
      title: "Hotel Room Key Allocation & Welcome Desk Setup",
      ceremony: "Pre-Wedding",
      assignee: "Siddharth",
      deadline: "2027-02-15",
      priority: "High",
      status: "Not Started"
    }
  ],
  expenses: [
    {
      id: "e1",
      category: "Venue",
      vendor: "Royal Heritage Lawn & Banquet",
      bookedBy: "Rajesh (Father)",
      totalCost: 850000,
      paidAmount: 500000,
      notes: "Includes 30 rooms + main mandap lawn"
    },
    {
      id: "e2",
      category: "Catering",
      vendor: "Shahi Dastarkhwan Caterers",
      bookedBy: "Suresh Uncle",
      totalCost: 650000,
      paidAmount: 250000,
      notes: "400 plates @ ₹1625/plate (Haldi + Wedding)"
    },
    {
      id: "e3",
      category: "Photography",
      vendor: "Knots & Frames Studio",
      bookedBy: "Aarav (Groom)",
      totalCost: 220000,
      paidAmount: 100000,
      notes: "Candid + Traditional + Drone + Pre-wedding"
    },
    {
      id: "e4",
      category: "Decor",
      vendor: "Utsav Floral & Theme Designers",
      bookedBy: "Ananya (Bride)",
      totalCost: 300000,
      paidAmount: 150000,
      notes: "Pastel Haldi theme & Royal Crimson Mandap"
    },
    {
      id: "e5",
      category: "Makeup",
      vendor: "Glow by Meera Bridal Studio",
      bookedBy: "Ananya (Bride)",
      totalCost: 95000,
      paidAmount: 45000,
      notes: "Bridal HD makeup + 4 family party makeups"
    }
  ],
  gifts: [
    {
      id: "gf1",
      recipient: "Groom's Grandmother (Dadi Ji)",
      relation: "Elder / VIP",
      giftItem: "Pure Pashmina Shawl + ₹11,000 Shagun",
      occasion: "Tilak",
      status: "Wrapped"
    },
    {
      id: "gf2",
      recipient: "Bride's Parents (Samdhi Ji)",
      relation: "In-Laws",
      giftItem: "Gold Coin (10g) + Kanjeevaram Saree & Raymond Suit",
      occasion: "Milni",
      status: "Purchased"
    },
    {
      id: "gf3",
      recipient: "Groom's Sisters (3 Sisters)",
      relation: "Siblings",
      giftItem: "Diamond Pendants + ₹5,100 Neg each",
      occasion: "Bidai",
      status: "Purchased"
    },
    {
      id: "gf4",
      recipient: "All Outstation Relatives (40 Families)",
      relation: "Guests",
      giftItem: "Brass Diya Set + Sweets & Mithai Box",
      occasion: "Reception",
      status: "Pending"
    }
  ]
};

// --- UTILITY FORMATTERS ---
const formatINR = (num) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(num) || 0);
};

// --- MAIN APPLICATION COMPONENT ---
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persistent State
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem('vivahops_wedding_data_v1');
      return saved ? JSON.parse(saved) : INITIAL_DATA;
    } catch {
      return INITIAL_DATA;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('vivahops_wedding_data_v1', JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save to localStorage", e);
    }
  }, [data]);

  // Notification Toast
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Confirmation Modal State (Never use window.confirm)
  const [confirmDialog, setConfirmDialog] = useState(null);

  // --- COMPUTED METRICS ---
  const stats = useMemo(() => {
    const totalGuestsCount = data.guests.reduce((acc, g) => acc + (Number(g.headcount) || 0), 0);
    const confirmedGuestsCount = data.guests
      .filter(g => g.status === 'Confirmed')
      .reduce((acc, g) => acc + (Number(g.headcount) || 0), 0);
    const invitedFamilies = data.guests.filter(g => g.status === 'Invited' || g.status === 'Confirmed').length;

    const shoppingDone = data.shopping.filter(s => s.status === 'Picked Up').length;
    const tasksDone = data.tasks.filter(t => t.status === 'Completed').length;
    const giftsReady = data.gifts.filter(g => g.status === 'Wrapped' || g.status === 'Given' || g.status === 'Purchased').length;

    const totalCommitted = data.expenses.reduce((acc, e) => acc + (Number(e.totalCost) || 0), 0);
    const totalPaid = data.expenses.reduce((acc, e) => acc + (Number(e.paidAmount) || 0), 0);
    const totalDue = totalCommitted - totalPaid;

    return {
      totalGuestsCount,
      confirmedGuestsCount,
      invitedFamilies,
      totalFamilies: data.guests.length,
      shoppingDone,
      totalShopping: data.shopping.length,
      tasksDone,
      totalTasks: data.tasks.length,
      giftsReady,
      totalGifts: data.gifts.length,
      totalCommitted,
      totalPaid,
      totalDue,
      budgetRemaining: (Number(data.weddingDetails.totalBudget) || 0) - totalCommitted
    };
  }, [data]);

  // --- EXPORT / RESET HANDLERS ---
  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VivahOps_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast("Backup downloaded as JSON!");
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.guests && parsed.expenses && parsed.tasks) {
          setData(parsed);
          showToast("Wedding data restored successfully!");
        } else {
          showToast("Invalid backup file format.", "error");
        }
      } catch {
        showToast("Error reading backup file.", "error");
      }
    };
    reader.readAsText(file);
  };

  const handleResetToEmpty = () => {
    setConfirmDialog({
      title: "Clear Sample Data?",
      message: "This will clear all sample entries so you can start entering your own wedding details from scratch. Your budget and wedding header will remain.",
      onConfirm: () => {
        setData(prev => ({
          ...prev,
          guests: [],
          shopping: [],
          tasks: [],
          expenses: [],
          gifts: []
        }));
        setConfirmDialog(null);
        showToast("All lists cleared! Ready for your wedding data.");
      }
    });
  };

  const handleLoadSample = () => {
    setConfirmDialog({
      title: "Restore Sample Demo Data?",
      message: "This will replace your current entries with realistic Indian wedding sample records.",
      onConfirm: () => {
        setData(INITIAL_DATA);
        setConfirmDialog(null);
        showToast("Sample wedding data loaded!");
      }
    });
  };

  const navItems = [
    { id: 'dashboard', label: 'Master Overview', icon: LayoutDashboard },
    { id: 'guests', label: 'Guests & Invites', icon: Users, badge: data.guests.length },
    { id: 'shopping', label: 'What to Bring & Where', icon: ShoppingBag, badge: data.shopping.length },
    { id: 'tasks', label: 'Tasks & Duty Roster', icon: ClipboardCheck, badge: data.tasks.length },
    { id: 'expenses', label: 'Expenses & Bookings', icon: Wallet, badge: data.expenses.length },
    { id: 'gifts', label: 'Gifts & Shagun', icon: Gift, badge: data.gifts.length },
  ];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2D1E1E] font-sans flex flex-col md:flex-row">
      {/* TOAST BANNER */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-xl shadow-2xl border flex items-center gap-3 transition-all animate-bounce ${
          toast.type === 'error'
            ? 'bg-red-900 text-white border-red-700'
            : 'bg-[#5C162E] text-[#FDF8F2] border-[#D4AF37]'
        }`}>
          <Sparkles className="w-5 h-5 text-[#D4AF37]" />
          <span className="font-medium text-sm">{toast.msg}</span>
        </div>
      )}

      {/* CONFIRMATION DIALOG */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8D8C3]">
            <h3 className="text-xl font-bold text-[#5C162E] mb-2">{confirmDialog.title}</h3>
            <p className="text-stone-600 text-sm mb-6 leading-relaxed">{confirmDialog.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#7A1C3A] text-white hover:bg-[#5C162E] transition shadow-md"
              >
                Yes, Proceed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE TOP BAR */}
      <header className="md:hidden bg-[#5C162E] text-[#FDF8F2] px-4 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#D4AF37] text-[#5C162E] flex items-center justify-center font-bold shadow-inner">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight leading-none">VivahOps</h1>
            <p className="text-[11px] text-[#E8D8C3] mt-0.5">{data.weddingDetails.coupleName}</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* SIDEBAR NAVIGATION */}
      <aside className={`${
        mobileMenuOpen ? 'fixed inset-0 top-16 z-20 block' : 'hidden'
      } md:block md:w-72 md:shrink-0 bg-[#4A1023] text-[#FDF8F2] flex flex-col justify-between shadow-xl`}>
        <div className="p-6">
          {/* Brand Logo */}
          <div className="hidden md:flex items-center gap-3 pb-6 border-b border-white/10">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#F3D06B] to-[#B8860B] text-[#4A1023] flex items-center justify-center shadow-lg">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl tracking-wide text-white">VivahOps</h1>
              <p className="text-xs text-[#E8C872] font-medium">Wedding Command Center</p>
            </div>
          </div>

          {/* Couple Card */}
          <div className="mt-4 md:mt-6 bg-white/10 rounded-2xl p-4 border border-[#D4AF37]/30">
            <div className="flex items-center justify-between text-xs text-[#E8C872] font-semibold uppercase tracking-wider mb-1">
              <span>Celebration</span>
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <p className="font-bold text-base text-white truncate">{data.weddingDetails.coupleName}</p>
            <div className="flex items-center gap-2 text-xs text-[#E8D8C3] mt-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{data.weddingDetails.weddingDate}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="mt-6 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#D4AF37] to-[#C59B27] text-[#3B0D1C] font-bold shadow-md'
                      : 'text-[#F3E6D8] hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#3B0D1C]' : 'text-[#D4AF37]'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-[#4A1023] text-[#F3D06B]' : 'bg-white/15 text-white'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Data Controls */}
        <div className="p-6 border-t border-white/10 space-y-2.5 bg-[#3B0C1B]">
          <p className="text-[11px] uppercase tracking-wider text-[#E8C872]/80 font-semibold mb-2">
            Data & Backup
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleExportJSON}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
              Backup
            </button>
            <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
              Restore
              <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
            </label>
          </div>
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleResetToEmpty}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 hover:bg-red-950/60 text-xs text-stone-300 hover:text-white transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Sample
            </button>
            <button
              onClick={handleLoadSample}
              className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-white/15 hover:bg-white/10 text-xs text-stone-300 hover:text-white transition"
              title="Reload Demo Data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
        {activeTab === 'dashboard' && (
          <DashboardView
            data={data}
            setData={setData}
            stats={stats}
            setActiveTab={setActiveTab}
            showToast={showToast}
          />
        )}
        {activeTab === 'guests' && (
          <GuestsView
            guests={data.guests}
            setGuests={(newGuests) => setData(prev => ({ ...prev, guests: newGuests }))}
            showToast={showToast}
          />
        )}
        {activeTab === 'shopping' && (
          <ShoppingView
            shopping={data.shopping}
            setShopping={(newShopping) => setData(prev => ({ ...prev, shopping: newShopping }))}
            showToast={showToast}
          />
        )}
        {activeTab === 'tasks' && (
          <TasksView
            tasks={data.tasks}
            setTasks={(newTasks) => setData(prev => ({ ...prev, tasks: newTasks }))}
            showToast={showToast}
          />
        )}
        {activeTab === 'expenses' && (
          <ExpensesView
            expenses={data.expenses}
            setExpenses={(newExpenses) => setData(prev => ({ ...prev, expenses: newExpenses }))}
            totalBudget={data.weddingDetails.totalBudget}
            setTotalBudget={(b) => setData(prev => ({
              ...prev,
              weddingDetails: { ...prev.weddingDetails, totalBudget: Number(b) || 0 }
            }))}
            stats={stats}
            showToast={showToast}
          />
        )}
        {activeTab === 'gifts' && (
          <GiftsView
            gifts={data.gifts}
            setGifts={(newGifts) => setData(prev => ({ ...prev, gifts: newGifts }))}
            showToast={showToast}
          />
        )}
      </main>
    </div>
  );
}

// ============================================================================
// 1. MASTER DASHBOARD VIEW
// ============================================================================
function DashboardView({ data, setData, stats, setActiveTab, showToast }) {
  const [editingHeader, setEditingHeader] = useState(false);
  const [headerForm, setHeaderForm] = useState(data.weddingDetails);

  const saveHeader = (e) => {
    e.preventDefault();
    setData(prev => ({ ...prev, weddingDetails: headerForm }));
    setEditingHeader(false);
    showToast("Wedding details updated!");
  };

  const budgetPercent = data.weddingDetails.totalBudget > 0
    ? Math.min(100, Math.round((stats.totalCommitted / data.weddingDetails.totalBudget) * 100))
    : 0;

  return (
    <div className="space-y-6">
      {/* Hero Wedding Banner */}
      <div className="bg-gradient-to-r from-[#5C162E] via-[#7A1C3A] to-[#5C162E] rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-[#D4AF37]/40 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#F3D06B] text-xs font-semibold tracking-wide mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Shubh Vivah Command Center</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {data.weddingDetails.coupleName}
            </h2>
            <p className="text-[#F3E6D8] mt-2 text-sm sm:text-base flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#D4AF37]" />
                Wedding Date: <strong>{data.weddingDetails.weddingDate}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#D4AF37]" />
                Location: <strong>{data.weddingDetails.city}</strong>
              </span>
            </p>
          </div>
          <button
            onClick={() => {
              setHeaderForm(data.weddingDetails);
              setEditingHeader(!editingHeader);
            }}
            className="self-start lg:self-center px-4 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C148] text-[#3B0D1C] font-bold text-sm flex items-center gap-2 shadow-lg transition"
          >
            <Edit3 className="w-4 h-4" />
            Customize Wedding Info
          </button>
        </div>

        {/* Inline Edit Form */}
        {editingHeader && (
          <form onSubmit={saveHeader} className="mt-6 pt-6 border-t border-white/20 grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-[#F3D06B] mb-1">Couple Names</label>
              <input
                type="text"
                required
                value={headerForm.coupleName}
                onChange={e => setHeaderForm({ ...headerForm, coupleName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#F3D06B] mb-1">Wedding Date</label>
              <input
                type="date"
                required
                value={headerForm.weddingDate}
                onChange={e => setHeaderForm({ ...headerForm, weddingDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#F3D06B] mb-1">City / Venue</label>
              <input
                type="text"
                required
                value={headerForm.city}
                onChange={e => setHeaderForm({ ...headerForm, city: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm transition shadow"
              >
                Save Details
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 4 Key KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveTab('guests')}
          className="bg-white p-5 rounded-2xl border border-[#E8D8C3] shadow-xs hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Total Guests</span>
            <div className="p-2.5 rounded-xl bg-rose-50 text-[#7A1C3A] group-hover:bg-[#7A1C3A] group-hover:text-white transition">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-[#2D1E1E] mt-3">{stats.totalGuestsCount}</p>
          <p className="text-xs text-stone-600 mt-1">
            <span className="text-emerald-700 font-semibold">{stats.confirmedGuestsCount} Confirmed</span> across {stats.totalFamilies} families
          </p>
        </div>

        <div
          onClick={() => setActiveTab('expenses')}
          className="bg-white p-5 rounded-2xl border border-[#E8D8C3] shadow-xs hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Total Booked</span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-800 group-hover:bg-amber-700 group-hover:text-white transition">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-[#2D1E1E] mt-3">{formatINR(stats.totalCommitted)}</p>
          <p className="text-xs text-stone-600 mt-1">
            Paid: <span className="text-emerald-700 font-semibold">{formatINR(stats.totalPaid)}</span> • Due: <span className="text-rose-700 font-semibold">{formatINR(stats.totalDue)}</span>
          </p>
        </div>

        <div
          onClick={() => setActiveTab('shopping')}
          className="bg-white p-5 rounded-2xl border border-[#E8D8C3] shadow-xs hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Sourcing & Items</span>
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-800 group-hover:bg-purple-800 group-hover:text-white transition">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-[#2D1E1E] mt-3">
            {stats.shoppingDone}<span className="text-lg text-stone-400 font-semibold">/{stats.totalShopping}</span>
          </p>
          <p className="text-xs text-stone-600 mt-1">Items picked up & ready</p>
        </div>

        <div
          onClick={() => setActiveTab('tasks')}
          className="bg-white p-5 rounded-2xl border border-[#E8D8C3] shadow-xs hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Duty Roster</span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 group-hover:bg-emerald-700 group-hover:text-white transition">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-[#2D1E1E] mt-3">
            {stats.tasksDone}<span className="text-lg text-stone-400 font-semibold">/{stats.totalTasks}</span>
          </p>
          <p className="text-xs text-stone-600 mt-1">Assigned responsibilities done</p>
        </div>
      </div>

      {/* Progress & Quick Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Readiness Tracker */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#E8D8C3] shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#5C162E]">Preparation & Readiness Progress</h3>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#FAF6F0] text-[#7A1C3A] border border-[#E8D8C3]">
              Live Tracker
            </span>
          </div>

          <ProgressBar
            label="Invitations Sent / Confirmed"
            current={stats.invitedFamilies}
            total={stats.totalFamilies}
            color="bg-[#7A1C3A]"
          />
          <ProgressBar
            label="Shopping & Ritual Items Procured"
            current={stats.shoppingDone}
            total={stats.totalShopping}
            color="bg-amber-600"
          />
          <ProgressBar
            label="Family & Coordinator Tasks Completed"
            current={stats.tasksDone}
            total={stats.totalTasks}
            color="bg-emerald-600"
          />
          <ProgressBar
            label="Gifts & Shagun Purchased/Wrapped"
            current={stats.giftsReady}
            total={stats.totalGifts}
            color="bg-purple-700"
          />

          <div className="pt-2">
            <div className="flex justify-between text-sm font-semibold mb-1.5">
              <span className="text-stone-700">Budget Allocation ({formatINR(stats.totalCommitted)} of {formatINR(data.weddingDetails.totalBudget)})</span>
              <span className={budgetPercent > 100 ? 'text-red-600' : 'text-[#5C162E]'}>{budgetPercent}%</span>
            </div>
            <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${budgetPercent > 100 ? 'bg-red-600' : 'bg-[#D4AF37]'}`}
                style={{ width: `${budgetPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Jump Actions */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8D8C3] shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#5C162E] mb-1">Quick Command Actions</h3>
            <p className="text-xs text-stone-500 mb-4">Jump straight into any wedding module</p>
            <div className="space-y-2.5">
              {[
                { tab: 'guests', label: 'Add Guest & Address', sub: 'Track invitations & stay' },
                { tab: 'shopping', label: 'Add Item to Bring', sub: 'Specify market & buyer' },
                { tab: 'tasks', label: 'Assign a Duty', sub: 'Delegate to family/team' },
                { tab: 'expenses', label: 'Log Vendor Booking', sub: 'Track who booked & paid' },
                { tab: 'gifts', label: 'Add Gift / Shagun', sub: 'Track Tilak, Milni & Bidai gifts' },
              ].map((action) => (
                <button
                  key={action.tab}
                  onClick={() => setActiveTab(action.tab)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-[#FAF6F0] hover:bg-[#F3E9DC] border border-[#E8D8C3]/80 transition text-left group"
                >
                  <div>
                    <p className="text-sm font-bold text-[#2D1E1E] group-hover:text-[#7A1C3A]">{action.label}</p>
                    <p className="text-xs text-stone-500">{action.sub}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-[#7A1C3A] group-hover:translate-x-0.5 transition" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProgressBar({ label, current, total, color }) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm font-semibold mb-1.5">
        <span className="text-stone-700">{label}</span>
        <span className="text-stone-900">{current} / {total} ({pct}%)</span>
      </div>
      <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ============================================================================
// 2. GUEST LIST & INVITATIONS VIEW
// ============================================================================
function GuestsView({ guests, setGuests, showToast }) {
  const [search, setSearch] = useState('');
  const [filterSide, setFilterSide] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: '',
    side: 'Groom',
    headcount: 2,
    phone: '',
    address: '',
    status: 'Pending',
    notes: ''
  };
  const [form, setForm] = useState(emptyForm);

  const filteredGuests = guests.filter(g => {
    const matchesSearch =
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.address.toLowerCase().includes(search.toLowerCase()) ||
      g.phone.includes(search);
    const matchesSide = filterSide === 'All' || g.side === filterSide;
    const matchesStatus = filterStatus === 'All' || g.status === filterStatus;
    return matchesSearch && matchesSide && matchesStatus;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      setGuests(guests.map(g => (g.id === editingId ? { ...form, id: editingId } : g)));
      showToast("Guest details updated!");
    } else {
      setGuests([{ ...form, id: Date.now().toString() }, ...guests]);
      showToast("Guest added to invitation list!");
    }
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (guest) => {
    setForm(guest);
    setEditingId(guest.id);
    setShowForm(true);
  };

  const cycleStatus = (id) => {
    const order = ['Pending', 'Card Printed', 'Invited', 'Confirmed'];
    setGuests(guests.map(g => {
      if (g.id !== id) return g;
      const next = order[(order.indexOf(g.status) + 1) % order.length];
      return { ...g, status: next };
    }));
  };

  const statusColors = {
    'Pending': 'bg-stone-100 text-stone-700 border-stone-300',
    'Card Printed': 'bg-amber-100 text-amber-800 border-amber-300',
    'Invited': 'bg-blue-100 text-blue-800 border-blue-300',
    'Confirmed': 'bg-emerald-100 text-emerald-800 border-emerald-300',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#5C162E]">Guest List & Invitation Tracker</h2>
          <p className="text-sm text-stone-600">Manage addresses, headcounts, invitation delivery status & travel notes</p>
        </div>
        <button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="px-5 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-semibold text-sm flex items-center gap-2 shadow-md transition self-start"
        >
          <Plus className="w-4 h-4" />
          Add Guest / Family
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border-2 border-[#D4AF37] shadow-lg space-y-4">
          <div className="flex justify-between items-center border-b border-stone-100 pb-3">
            <h3 className="font-bold text-lg text-[#5C162E]">{editingId ? 'Edit Guest Entry' : 'Add New Guest / Family'}</h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-stone-400 hover:text-stone-700">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-stone-700 mb-1">Guest / Family Name *</label>
              <input
                type="text"
                required
                placeholder="e.g., Dr. R.K. Verma & Family"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:border-[#7A1C3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Side</label>
              <select
                value={form.side}
                onChange={e => setForm({ ...form, side: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:border-[#7A1C3A] focus:outline-none"
              >
                <option value="Groom">Groom Side</option>
                <option value="Bride">Bride Side</option>
                <option value="Mutual">Mutual / Friends</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Total Members (Headcount)</label>
              <input
                type="number"
                min="1"
                required
                value={form.headcount}
                onChange={e => setForm({ ...form, headcount: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:border-[#7A1C3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Phone Number</label>
              <input
                type="text"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:border-[#7A1C3A] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-stone-700 mb-1">Full Postal Address (For Card Delivery) *</label>
              <input
                type="text"
                required
                placeholder="House No, Street, Area, City, Pincode"
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:border-[#7A1C3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Invitation Status</label>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:border-[#7A1C3A] focus:outline-none"
              >
                <option value="Pending">Pending</option>
                <option value="Card Printed">Card Printed</option>
                <option value="Invited">Invited / Card Delivered</option>
                <option value="Confirmed">Confirmed (RSVP)</option>
              </select>
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-stone-700 mb-1">Accommodation / Pickup / Special Notes</label>
              <input
                type="text"
                placeholder="e.g., Need 1 hotel room, arriving by Rajdhani Express on 17th"
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:border-[#7A1C3A] focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-[#7A1C3A] text-white font-bold text-sm hover:bg-[#5C162E] shadow"
            >
              {editingId ? 'Update Guest' : 'Save Guest'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8D8C3] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by guest name, city/address, or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] text-sm focus:outline-none focus:border-[#7A1C3A]"
          />
        </div>
        <select
          value={filterSide}
          onChange={e => setFilterSide(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] text-sm font-medium"
        >
          <option value="All">All Sides</option>
          <option value="Groom">Groom Side</option>
          <option value="Bride">Bride Side</option>
          <option value="Mutual">Mutual</option>
        </select>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] text-sm font-medium"
        >
          <option value="All">All Invite Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Card Printed">Card Printed</option>
          <option value="Invited">Invited / Delivered</option>
          <option value="Confirmed">Confirmed</option>
        </select>
      </div>

      {/* Guest List Cards/Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredGuests.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-2xl border border-[#E8D8C3] text-center text-stone-500">
            No guests match your filters. Click <strong>"Add Guest / Family"</strong> to add someone!
          </div>
        ) : (
          filteredGuests.map((guest) => (
            <div key={guest.id} className="bg-white p-5 rounded-2xl border border-[#E8D8C3] shadow-xs hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-base text-[#2D1E1E]">{guest.name}</h3>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#FAF6F0] text-[#7A1C3A] border border-[#E8D8C3]">
                        {guest.side} • {guest.headcount} Guests
                      </span>
                    </div>
                    {guest.phone && (
                      <p className="text-xs text-stone-600 flex items-center gap-1.5 mt-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#7A1C3A]" />
                        {guest.phone}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => cycleStatus(guest.id)}
                    title="Click to cycle invitation status"
                    className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer shrink-0 ${statusColors[guest.status]}`}
                  >
                    {guest.status}
                  </button>
                </div>

                <div className="mt-3 p-3 rounded-xl bg-[#FAF6F0] text-xs text-stone-700 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#7A1C3A] shrink-0 mt-0.5" />
                  <span>{guest.address}</span>
                </div>

                {guest.notes && (
                  <p className="mt-2.5 text-xs text-stone-500 italic">
                    Note: {guest.notes}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                <span className="text-stone-400">Tap status pill to update</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(guest)}
                    className="p-1.5 rounded-lg text-stone-600 hover:bg-stone-100 hover:text-[#7A1C3A] transition"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setGuests(guests.filter(g => g.id !== guest.id));
                      showToast("Guest removed");
                    }}
                    className="p-1.5 rounded-lg text-stone-600 hover:bg-red-50 hover:text-red-600 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3. SOURCING & SHOPPING VIEW ("WHAT TO BRING & FROM WHERE")
// ============================================================================
function ShoppingView({ shopping, setShopping, showToast }) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    item: '',
    category: 'Rituals/Puja',
    quantity: '',
    source: '',
    buyer: '',
    status: 'To Buy',
    notes: ''
  };
  const [form, setForm] = useState(emptyForm);

  const filtered = shopping.filter(s => {
    const matchesSearch =
      s.item.toLowerCase().includes(search.toLowerCase()) ||
      s.source.toLowerCase().includes(search.toLowerCase()) ||
      s.buyer.toLowerCase().includes(search.toLowerCase());
    const matchesCat = filterCat === 'All' || s.category === filterCat;
    return matchesSearch && matchesCat;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      setShopping(shopping.map(s => (s.id === editingId ? { ...form, id: editingId } : s)));
      showToast("Item updated!");
    } else {
      setShopping([{ ...form, id: Date.now().toString() }, ...shopping]);
      showToast("Added to shopping & sourcing list!");
    }
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const cycleStatus = (id) => {
    const order = ['To Buy', 'Ordered', 'Picked Up'];
    setShopping(shopping.map(s => {
      if (s.id !== id) return s;
      const next = order[(order.indexOf(s.status) + 1) % order.length];
      return { ...s, status: next };
    }));
  };

  const badgeStyles = {
    'To Buy': 'bg-rose-100 text-rose-800 border-rose-300',
    'Ordered': 'bg-amber-100 text-amber-800 border-amber-300',
    'Picked Up': 'bg-emerald-100 text-emerald-800 border-emerald-300',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#5C162E]">What to Bring & From Where</h2>
          <p className="text-sm text-stone-600">Track rituals items, outfits, decor, exact markets/shops & assigned buyers</p>
        </div>
        <button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="px-5 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-semibold text-sm flex items-center gap-2 shadow-md transition self-start"
        >
          <Plus className="w-4 h-4" />
          Add Item to Bring
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border-2 border-[#D4AF37] shadow-lg space-y-4">
          <div className="flex justify-between items-center border-b border-stone-100 pb-3">
            <h3 className="font-bold text-lg text-[#5C162E]">{editingId ? 'Edit Item' : 'Add Item to Source'}</h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-stone-400 hover:text-stone-700">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-stone-700 mb-1">What to Bring (Item Name) *</label>
              <input
                type="text"
                required
                placeholder="e.g., Brass Kalash, Haldi Platters, Dry Fruit Hampers"
                value={form.item}
                onChange={e => setForm({ ...form, item: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:border-[#7A1C3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
              >
                <option value="Rituals/Puja">Rituals / Puja Samagri</option>
                <option value="Outfits & Jewelry">Outfits & Jewelry</option>
                <option value="Decor">Decor & Flowers</option>
                <option value="Hospitality/Food">Hospitality & Sweets</option>
                <option value="Misc">Miscellaneous</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">From Where (Market / Shop / City) *</label>
              <input
                type="text"
                required
                placeholder="e.g., Khetan Market Patna / Chandni Chowk"
                value={form.source}
                onChange={e => setForm({ ...form, source: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:border-[#7A1C3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Quantity</label>
              <input
                type="text"
                placeholder="e.g., 50 Boxes / 2 Sets"
                value={form.quantity}
                onChange={e => setForm({ ...form, quantity: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:border-[#7A1C3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Who Will Bring It (Assigned Buyer)</label>
              <input
                type="text"
                placeholder="e.g., Ramesh Uncle / Kabir"
                value={form.buyer}
                onChange={e => setForm({ ...form, buyer: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:border-[#7A1C3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
              >
                <option value="To Buy">To Buy</option>
                <option value="Ordered">Ordered</option>
                <option value="Picked Up">Picked Up / Ready</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-stone-700 mb-1">Notes</label>
              <input
                type="text"
                placeholder="Any specific instructions or shop contact"
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:border-[#7A1C3A] focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm text-stone-600 hover:bg-stone-100">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2 rounded-xl bg-[#7A1C3A] text-white font-bold text-sm hover:bg-[#5C162E]">
              {editingId ? 'Update Item' : 'Save Item'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8D8C3] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search item, market/source, or buyer name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] text-sm focus:outline-none focus:border-[#7A1C3A]"
          />
        </div>
        <select
          value={filterCat}
          onChange={e => setFilterCat(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] text-sm font-medium"
        >
          <option value="All">All Categories</option>
          <option value="Rituals/Puja">Rituals / Puja</option>
          <option value="Outfits & Jewelry">Outfits & Jewelry</option>
          <option value="Decor">Decor</option>
          <option value="Hospitality/Food">Hospitality / Food</option>
          <option value="Misc">Misc</option>
        </select>
      </div>

      {/* Responsive Table */}
      <div className="bg-white rounded-2xl border border-[#E8D8C3] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF6F0] border-b border-[#E8D8C3] text-xs font-bold uppercase tracking-wider text-[#5C162E]">
                <th className="py-3.5 px-4">Item & Qty</th>
                <th className="py-3.5 px-4">From Where (Source)</th>
                <th className="py-3.5 px-4">Assigned Buyer</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-stone-500">
                    No items found. Add things you need to buy or collect!
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF6F0]/60 transition">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-[#2D1E1E]">{item.item}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                          {item.category}
                        </span>
                        {item.quantity && <span className="text-xs text-stone-500">Qty: {item.quantity}</span>}
                      </div>
                      {item.notes && <p className="text-xs text-stone-400 mt-1">{item.notes}</p>}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-medium text-stone-800">
                        <Store className="w-4 h-4 text-[#7A1C3A] shrink-0" />
                        <span>{item.source}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200">
                        <UserCheck className="w-3.5 h-3.5" />
                        {item.buyer || 'Unassigned'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => cycleStatus(item.id)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition ${badgeStyles[item.status]}`}
                      >
                        {item.status}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => {
                          setForm(item);
                          setEditingId(item.id);
                          setShowForm(true);
                        }}
                        className="p-1.5 text-stone-500 hover:text-[#7A1C3A] rounded-lg hover:bg-stone-100 mr-1"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setShopping(shopping.filter(s => s.id !== item.id));
                          showToast("Item removed");
                        }}
                        className="p-1.5 text-stone-500 hover:text-red-600 rounded-lg hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. TASKS & RESPONSIBILITY MATRIX ("WHO HANDLES WHAT")
// ============================================================================
function TasksView({ tasks, setTasks, showToast }) {
  const [filterCeremony, setFilterCeremony] = useState('All');
  const [filterPerson, setFilterPerson] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: '',
    ceremony: 'Wedding Day',
    assignee: '',
    deadline: '',
    priority: 'High',
    status: 'Not Started'
  };
  const [form, setForm] = useState(emptyForm);

  const filtered = tasks.filter(t => {
    const matchesCeremony = filterCeremony === 'All' || t.ceremony === filterCeremony;
    const matchesPerson =
      !filterPerson ||
      t.assignee.toLowerCase().includes(filterPerson.toLowerCase()) ||
      t.title.toLowerCase().includes(filterPerson.toLowerCase());
    return matchesCeremony && matchesPerson;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      setTasks(tasks.map(t => (t.id === editingId ? { ...form, id: editingId } : t)));
      showToast("Task updated!");
    } else {
      setTasks([{ ...form, id: Date.now().toString() }, ...tasks]);
      showToast("Responsibility assigned!");
    }
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const toggleComplete = (id) => {
    setTasks(tasks.map(t => {
      if (t.id !== id) return t;
      const next = t.status === 'Completed' ? 'In Progress' : 'Completed';
      return { ...t, status: next };
    }));
  };

  const priorityColors = {
    High: 'bg-rose-100 text-rose-800',
    Medium: 'bg-amber-100 text-amber-800',
    Low: 'bg-stone-100 text-stone-700'
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#5C162E]">Who Will Handle Which Task</h2>
          <p className="text-sm text-stone-600">Assign responsibilities across family members, friends & event coordinators</p>
        </div>
        <button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="px-5 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-semibold text-sm flex items-center gap-2 shadow-md transition self-start"
        >
          <Plus className="w-4 h-4" />
          Assign New Task
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border-2 border-[#D4AF37] shadow-lg space-y-4">
          <h3 className="font-bold text-lg text-[#5C162E]">{editingId ? 'Edit Responsibility' : 'Assign New Responsibility'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-stone-700 mb-1">Task / Duty Description *</label>
              <input
                type="text"
                required
                placeholder="e.g., Manage Baraat Welcome & Garland Distribution"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Who Will Handle It (Person) *</label>
              <input
                type="text"
                required
                placeholder="e.g., Vikram Bhaiya & Ritu"
                value={form.assignee}
                onChange={e => setForm({ ...form, assignee: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Ceremony / Function</label>
              <select
                value={form.ceremony}
                onChange={e => setForm({ ...form, ceremony: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
              >
                <option value="Pre-Wedding">Pre-Wedding</option>
                <option value="Haldi">Haldi</option>
                <option value="Mehendi">Mehendi</option>
                <option value="Sangeet">Sangeet</option>
                <option value="Wedding Day">Wedding Day / Baraat</option>
                <option value="Reception">Reception</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Deadline Date</label>
              <input
                type="date"
                value={form.deadline}
                onChange={e => setForm({ ...form, deadline: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Priority & Status</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={form.priority}
                  onChange={e => setForm({ ...form, priority: e.target.value })}
                  className="px-2.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <select
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                  className="px-2.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm text-stone-600">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2 rounded-xl bg-[#7A1C3A] text-white font-bold text-sm">
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8D8C3] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Filter by person responsible or task keyword..."
            value={filterPerson}
            onChange={e => setFilterPerson(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] text-sm"
          />
        </div>
        <select
          value={filterCeremony}
          onChange={e => setFilterCeremony(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] text-sm font-medium"
        >
          <option value="All">All Ceremonies</option>
          <option value="Pre-Wedding">Pre-Wedding</option>
          <option value="Haldi">Haldi</option>
          <option value="Mehendi">Mehendi</option>
          <option value="Sangeet">Sangeet</option>
          <option value="Wedding Day">Wedding Day</option>
          <option value="Reception">Reception</option>
        </select>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-[#E8D8C3] text-center text-stone-500">
            No tasks match your filters.
          </div>
        ) : (
          filtered.map((task) => {
            const isDone = task.status === 'Completed';
            return (
              <div
                key={task.id}
                className={`bg-white p-4 sm:p-5 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-[#E8D8C3]'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    onClick={() => toggleComplete(task.id)}
                    className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${
                      isDone
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-stone-300 hover:border-[#7A1C3A]'
                    }`}
                  >
                    {isDone && <Check className="w-4 h-4 stroke-[3]" />}
                  </button>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#5C162E] text-[#F3D06B]">
                        {task.ceremony}
                      </span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${priorityColors[task.priority]}`}>
                        {task.priority} Priority
                      </span>
                      {task.deadline && (
                        <span className="text-xs text-stone-500 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Due: {task.deadline}
                        </span>
                      )}
                    </div>
                    <h3 className={`font-bold text-base mt-1.5 ${isDone ? 'line-through text-stone-400' : 'text-[#2D1E1E]'}`}>
                      {task.title}
                    </h3>
                    <p className="text-xs text-stone-600 mt-1 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[#7A1C3A]" />
                      In-Charge: <strong className="text-[#5C162E]">{task.assignee}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 self-end sm:self-center">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    isDone
                      ? 'bg-emerald-100 text-emerald-800'
                      : task.status === 'In Progress'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-stone-100 text-stone-700'
                  }`}>
                    {task.status}
                  </span>
                  <button
                    onClick={() => {
                      setForm(task);
                      setEditingId(task.id);
                      setShowForm(true);
                    }}
                    className="p-2 text-stone-500 hover:text-[#7A1C3A] rounded-lg hover:bg-stone-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setTasks(tasks.filter(t => t.id !== task.id));
                      showToast("Task deleted");
                    }}
                    className="p-2 text-stone-500 hover:text-red-600 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 5. BUDGET, EXPENSES & WHO BOOKED WHICH VENDOR VIEW
// ============================================================================
function ExpensesView({ expenses, setExpenses, totalBudget, setTotalBudget, stats, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState(totalBudget);

  const emptyForm = {
    category: 'Venue',
    vendor: '',
    bookedBy: '',
    totalCost: '',
    paidAmount: '',
    notes: ''
  };
  const [form, setForm] = useState(emptyForm);

  const handleSubmit = (e) => {
    e.preventDefault();
    const record = {
      ...form,
      totalCost: Number(form.totalCost) || 0,
      paidAmount: Number(form.paidAmount) || 0
    };
    if (editingId) {
      setExpenses(expenses.map(ex => (ex.id === editingId ? { ...record, id: editingId } : ex)));
      showToast("Expense & booking updated!");
    } else {
      setExpenses([{ ...record, id: Date.now().toString() }, ...expenses]);
      showToast("Vendor booking & expense recorded!");
    }
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#5C162E]">Expenses & Vendor Booking Tracker</h2>
          <p className="text-sm text-stone-600">Complete track of total costs, advance paid, balance due & who booked each vendor</p>
        </div>
        <button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="px-5 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-semibold text-sm flex items-center gap-2 shadow-md transition self-start"
        >
          <Plus className="w-4 h-4" />
          Add Expense / Booking
        </button>
      </div>

      {/* 4 Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E8D8C3]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-stone-500">Planned Budget</span>
            <button
              onClick={() => {
                setBudgetInput(totalBudget);
                setEditingBudget(!editingBudget);
              }}
              className="text-xs font-semibold text-[#7A1C3A] hover:underline"
            >
              Edit
            </button>
          </div>
          {editingBudget ? (
            <div className="mt-2 flex gap-2">
              <input
                type="number"
                value={budgetInput}
                onChange={e => setBudgetInput(e.target.value)}
                className="w-full px-2.5 py-1 rounded-lg border border-stone-300 text-sm font-bold"
              />
              <button
                onClick={() => {
                  setTotalBudget(budgetInput);
                  setEditingBudget(false);
                  showToast("Budget target updated!");
                }}
                className="px-3 py-1 bg-[#7A1C3A] text-white rounded-lg text-xs font-bold"
              >
                Save
              </button>
            </div>
          ) : (
            <p className="text-2xl font-extrabold text-[#2D1E1E] mt-2">{formatINR(totalBudget)}</p>
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8D8C3]">
          <span className="text-xs font-bold uppercase text-stone-500">Total Booked Cost</span>
          <p className="text-2xl font-extrabold text-[#5C162E] mt-2">{formatINR(stats.totalCommitted)}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8D8C3]">
          <span className="text-xs font-bold uppercase text-stone-500">Total Paid (Advance)</span>
          <p className="text-2xl font-extrabold text-emerald-700 mt-2">{formatINR(stats.totalPaid)}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8D8C3]">
          <span className="text-xs font-bold uppercase text-stone-500">Balance Pending</span>
          <p className="text-2xl font-extrabold text-rose-700 mt-2">{formatINR(stats.totalDue)}</p>
        </div>
      </div>

      {/* Add/Edit Booking Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border-2 border-[#D4AF37] shadow-lg space-y-4">
          <h3 className="font-bold text-lg text-[#5C162E]">{editingId ? 'Edit Booking & Expense' : 'Record New Vendor Booking / Expense'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
              >
                <option value="Venue">Venue & Banquets</option>
                <option value="Catering">Catering & Food</option>
                <option value="Photography">Photography & Video</option>
                <option value="Decor">Decor & Tent</option>
                <option value="Makeup">Bridal Makeup & Mehendi</option>
                <option value="Travel">Travel & Baraat Logistics</option>
                <option value="Outfits & Jewelry">Outfits & Jewelry</option>
                <option value="Rituals">Pandit & Rituals</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Vendor / Expense Name *</label>
              <input
                type="text"
                required
                placeholder="e.g., Royal Heritage Banquet"
                value={form.vendor}
                onChange={e => setForm({ ...form, vendor: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Booked By (Person Name) *</label>
              <input
                type="text"
                required
                placeholder="e.g., Rajesh (Father) / Aarav"
                value={form.bookedBy}
                onChange={e => setForm({ ...form, bookedBy: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Total Agreed Cost (₹) *</label>
              <input
                type="number"
                min="0"
                required
                placeholder="500000"
                value={form.totalCost}
                onChange={e => setForm({ ...form, totalCost: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Amount Paid So Far (₹)</label>
              <input
                type="number"
                min="0"
                placeholder="200000"
                value={form.paidAmount}
                onChange={e => setForm({ ...form, paidAmount: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Payment / Contract Notes</label>
              <input
                type="text"
                placeholder="e.g., Paid via UPI, remaining on wedding day"
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm text-stone-600">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2 rounded-xl bg-[#7A1C3A] text-white font-bold text-sm">
              Save Booking
            </button>
          </div>
        </form>
      )}

      {/* Expenses Table */}
      <div className="bg-white rounded-2xl border border-[#E8D8C3] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF6F0] border-b border-[#E8D8C3] text-xs font-bold uppercase tracking-wider text-[#5C162E]">
                <th className="py-3.5 px-4">Vendor & Category</th>
                <th className="py-3.5 px-4">Booked By</th>
                <th className="py-3.5 px-4">Total Cost</th>
                <th className="py-3.5 px-4">Paid</th>
                <th className="py-3.5 px-4">Balance Due</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-stone-500">
                    No bookings or expenses logged yet.
                  </td>
                </tr>
              ) : (
                expenses.map((ex) => {
                  const due = (Number(ex.totalCost) || 0) - (Number(ex.paidAmount) || 0);
                  return (
                    <tr key={ex.id} className="hover:bg-[#FAF6F0]/60 transition">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[#2D1E1E]">{ex.vendor}</p>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FAF6F0] text-[#7A1C3A] border border-[#E8D8C3]">
                          {ex.category}
                        </span>
                        {ex.notes && <p className="text-xs text-stone-500 mt-1">{ex.notes}</p>}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-purple-50 text-purple-900 border border-purple-200">
                          <UserCheck className="w-3.5 h-3.5" />
                          {ex.bookedBy}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-stone-900">{formatINR(ex.totalCost)}</td>
                      <td className="py-3.5 px-4 font-semibold text-emerald-700">{formatINR(ex.paidAmount)}</td>
                      <td className="py-3.5 px-4">
                        {due <= 0 ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            Fully Paid
                          </span>
                        ) : (
                          <span className="font-bold text-rose-700">{formatINR(due)}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => {
                            setForm(ex);
                            setEditingId(ex.id);
                            setShowForm(true);
                          }}
                          className="p-1.5 text-stone-500 hover:text-[#7A1C3A] rounded-lg hover:bg-stone-100 mr-1"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setExpenses(expenses.filter(item => item.id !== ex.id));
                            showToast("Expense deleted");
                          }}
                          className="p-1.5 text-stone-500 hover:text-red-600 rounded-lg hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. GIFTS & SHAGUN REGISTRY ("GIFTS TO GIVE & TRACK")
// ============================================================================
function GiftsView({ gifts, setGifts, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    recipient: '',
    relation: 'In-Laws',
    giftItem: '',
    occasion: 'Milni',
    status: 'Pending'
  };
  const [form, setForm] = useState(emptyForm);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      setGifts(gifts.map(g => (g.id === editingId ? { ...form, id: editingId } : g)));
      showToast("Gift entry updated!");
    } else {
      setGifts([{ ...form, id: Date.now().toString() }, ...gifts]);
      showToast("Added to Gifts & Shagun list!");
    }
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const cycleStatus = (id) => {
    const order = ['Pending', 'Purchased', 'Wrapped', 'Given'];
    setGifts(gifts.map(g => {
      if (g.id !== id) return g;
      const next = order[(order.indexOf(g.status) + 1) % order.length];
      return { ...g, status: next };
    }));
  };

  const statusColors = {
    Pending: 'bg-rose-100 text-rose-800 border-rose-300',
    Purchased: 'bg-amber-100 text-amber-800 border-amber-300',
    Wrapped: 'bg-blue-100 text-blue-800 border-blue-300',
    Given: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#5C162E]">Gifts & Shagun Registry (To Give)</h2>
          <p className="text-sm text-stone-600">Track gifts, sarees, jewelry & cash shagun for Tilak, Milni, Bidai & return favors</p>
        </div>
        <button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="px-5 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-semibold text-sm flex items-center gap-2 shadow-md transition self-start"
        >
          <Plus className="w-4 h-4" />
          Add Gift / Shagun
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border-2 border-[#D4AF37] shadow-lg space-y-4">
          <h3 className="font-bold text-lg text-[#5C162E]">{editingId ? 'Edit Gift Entry' : 'Add Gift / Shagun to Give'}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Recipient Name / Group *</label>
              <input
                type="text"
                required
                placeholder="e.g., Bride's Uncle / All Outstation Guests"
                value={form.recipient}
                onChange={e => setForm({ ...form, recipient: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Relation</label>
              <input
                type="text"
                placeholder="e.g., In-Laws, Sister, Elder, VIP Guest"
                value={form.relation}
                onChange={e => setForm({ ...form, relation: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Occasion / Ritual</label>
              <select
                value={form.occasion}
                onChange={e => setForm({ ...form, occasion: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
              >
                <option value="Tilak">Tilak / Roka</option>
                <option value="Milni">Milni (Baraat Welcome)</option>
                <option value="Kanyadaan / Pheras">Wedding / Pheras</option>
                <option value="Bidai">Bidai</option>
                <option value="Reception">Reception Return Gift</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-stone-700 mb-1">Gift Item / Shagun Amount *</label>
              <input
                type="text"
                required
                placeholder="e.g., Silk Saree + Silver Coin + ₹5,100 Shagun Envelope"
                value={form.giftItem}
                onChange={e => setForm({ ...form, giftItem: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Preparation Status</label>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
              >
                <option value="Pending">Pending</option>
                <option value="Purchased">Purchased</option>
                <option value="Wrapped">Wrapped & Labeled</option>
                <option value="Given">Given / Gifted</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm text-stone-600">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2 rounded-xl bg-[#7A1C3A] text-white font-bold text-sm">
              Save Gift
            </button>
          </div>
        </form>
      )}

      {/* Gifts Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {gifts.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-2xl border border-[#E8D8C3] text-center text-stone-500">
            No gifts added yet. Start tracking gifts and shagun envelopes!
          </div>
        ) : (
          gifts.map((gift) => (
            <div key={gift.id} className="bg-white p-5 rounded-2xl border border-[#E8D8C3] shadow-xs hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#FAF6F0] text-[#7A1C3A] border border-[#E8D8C3]">
                      {gift.occasion} • {gift.relation}
                    </span>
                    <h3 className="font-bold text-base text-[#2D1E1E] mt-2">{gift.recipient}</h3>
                  </div>
                  <button
                    onClick={() => cycleStatus(gift.id)}
                    title="Click to update gift status"
                    className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition ${statusColors[gift.status]}`}
                  >
                    {gift.status}
                  </button>
                </div>

                <div className="mt-3 p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 flex items-center gap-2.5">
                  <Gift className="w-5 h-5 text-[#7A1C3A] shrink-0" />
                  <span className="text-sm font-semibold text-stone-800">{gift.giftItem}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                <span className="text-stone-400">Click status badge to advance</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setForm(gift);
                      setEditingId(gift.id);
                      setShowForm(true);
                    }}
                    className="p-1.5 text-stone-500 hover:text-[#7A1C3A] rounded-lg hover:bg-stone-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setGifts(gifts.filter(g => g.id !== gift.id));
                      showToast("Gift entry deleted");
                    }}
                    className="p-1.5 text-stone-500 hover:text-red-600 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}