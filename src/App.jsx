import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from 'firebase/auth';
import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    arrayUnion,
    arrayRemove,
    onSnapshot
} from 'firebase/firestore';
import {
    Dumbbell,
    Flame,
    Plus,
    Trash2,
    Settings,
    LogOut,
    ChevronRight,
    Search,
    Utensils,
    Target,
    Scale,
    Activity
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utils ---
function cn(...inputs) {
    return twMerge(clsx(inputs));
}

// --- Firebase Configuration ---
// REPLACE THESE WITH YOUR OWN FIREBASE CONFIG KEYS
const firebaseConfig = {
    apiKey: "AIzaSyCYzV0jX17bYHxW7uaCIpjLE5zzPX8WCcA",
    authDomain: "protracker-460b6.firebaseapp.com",
    projectId: "protracker-460b6",
    storageBucket: "protracker-460b6.firebasestorage.app",
    messagingSenderId: "212087323038",
    appId: "1:212087323038:web:27e51f9c69f1ce2a05fe8f",
    measurementId: "G-41CCCC9NCE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- Mock Database ---
const MOCK_DB = [
    { name: "Chicken Breast", baseAmount: 100, unit: "g", baseProtein: 31 },
    { name: "Egg (Large)", baseAmount: 1, unit: "unit", baseProtein: 6 },
    { name: "Whey Protein Scoop", baseAmount: 1, unit: "scoop", baseProtein: 24 },
    { name: "Greek Yogurt", baseAmount: 1, unit: "cup", baseProtein: 20 },
    { name: "Salmon", baseAmount: 100, unit: "g", baseProtein: 20 },
    { name: "Tuna Can", baseAmount: 1, unit: "can", baseProtein: 25 },
    { name: "Tofu", baseAmount: 100, unit: "g", baseProtein: 8 },
    { name: "Protein Bar", baseAmount: 1, unit: "bar", baseProtein: 20 },
    { name: "Cottage Cheese", baseAmount: 1, unit: "cup", baseProtein: 28 },
    { name: "Lean Beef", baseAmount: 100, unit: "g", baseProtein: 26 },
    { name: "Almonds", baseAmount: 1, unit: "oz", baseProtein: 6 },
    { name: "Milk", baseAmount: 1, unit: "cup", baseProtein: 8 },
];

// --- Components ---

const Button = ({ children, onClick, variant = 'primary', className, type = 'button', disabled }) => {
    const variants = {
        primary: 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20',
        secondary: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700',
        danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20',
        ghost: 'hover:bg-zinc-800 text-zinc-400 hover:text-white',
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={cn(
                'px-4 py-3 rounded-xl font-semibold transition-all duration-200 active:scale-95 flex items-center justify-center gap-2',
                variants[variant],
                disabled && 'opacity-50 cursor-not-allowed active:scale-100',
                className
            )}
        >
            {children}
        </button>
    );
};

const Input = ({ label, value, onChange, type = 'text', placeholder, className }) => (
    <div className="flex flex-col gap-1.5 w-full">
        {label && <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">{label}</label>}
        <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={cn(
                'bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all',
                className
            )}
        />
    </div>
);

const Card = ({ children, className }) => (
    <div className={cn('bg-zinc-900/50 border border-zinc-800/50 backdrop-blur-xl rounded-2xl p-5', className)}>
        {children}
    </div>
);

// --- Screens ---

const AuthScreen = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAuth = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
            } else {
                await createUserWithEmailAndPassword(auth, email, password);
            }
        } catch (err) {
            setError(err.message.replace('Firebase: ', ''));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-black bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-zinc-950 to-black">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 mb-4">
                        <Dumbbell className="w-8 h-8" />
                    </div>
                    <h1 className="text-4xl font-bold text-white tracking-tight">ProTracker</h1>
                    <p className="text-zinc-400">Fuel your gains, track your progress.</p>
                </div>

                <Card>
                    <form onSubmit={handleAuth} className="space-y-4">
                        <Input
                            label="Email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="gymrat@example.com"
                        />
                        <Input
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                        />

                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                                {error}
                            </div>
                        )}

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? 'Loading...' : (isLogin ? 'Sign In' : 'Create Account')}
                        </Button>
                    </form>
                </Card>

                <p className="text-center text-zinc-500 text-sm">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
                    >
                        {isLogin ? 'Sign Up' : 'Log In'}
                    </button>
                </p>
            </div>
        </div>
    );
};

const OnboardingWizard = ({ onComplete }) => {
    const [step, setStep] = useState(0);
    const [data, setData] = useState({
        weight: '',
        unit: 'kg',
        goal: 'maintenance',
        activity: 'moderate'
    });

    const calculateTarget = () => {
        const weightInKg = data.unit === 'lbs' ? parseFloat(data.weight) * 0.453592 : parseFloat(data.weight);
        let multiplier = 1.8; // Maintenance default

        if (data.goal === 'bulking') multiplier = 2.2;
        if (data.goal === 'cutting') multiplier = 2.0; // High protein for sparing muscle

        // Slight adjustment for activity
        if (data.activity === 'active') multiplier += 0.1;
        if (data.activity === 'sedentary') multiplier -= 0.1;

        return Math.round(weightInKg * multiplier);
    };

    const handleNext = async () => {
        if (step < 2) {
            setStep(step + 1);
        } else {
            const target = calculateTarget();
            await onComplete({ ...data, targetProtein: target });
        }
    };

    const steps = [
        {
            title: "What's your weight?",
            icon: Scale,
            content: (
                <div className="space-y-4">
                    <div className="flex gap-2 p-1 bg-zinc-900 rounded-xl border border-zinc-800">
                        {['kg', 'lbs'].map((u) => (
                            <button
                                key={u}
                                onClick={() => setData({ ...data, unit: u })}
                                className={cn(
                                    'flex-1 py-2 rounded-lg text-sm font-medium transition-all',
                                    data.unit === u ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
                                )}
                            >
                                {u.toUpperCase()}
                            </button>
                        ))}
                    </div>
                    <Input
                        type="number"
                        value={data.weight}
                        onChange={(e) => setData({ ...data, weight: e.target.value })}
                        placeholder="0.0"
                        className="text-center text-2xl font-bold"
                    />
                </div>
            )
        },
        {
            title: "What's your goal?",
            icon: Target,
            content: (
                <div className="space-y-3">
                    {[
                        { id: 'bulking', label: 'Bulking', desc: 'Build muscle mass' },
                        { id: 'cutting', label: 'Cutting', desc: 'Lose fat, keep muscle' },
                        { id: 'maintenance', label: 'Maintenance', desc: 'Stay healthy' }
                    ].map((option) => (
                        <button
                            key={option.id}
                            onClick={() => setData({ ...data, goal: option.id })}
                            className={cn(
                                'w-full p-4 rounded-xl border text-left transition-all',
                                data.goal === option.id
                                    ? 'bg-emerald-500/10 border-emerald-500/50 text-white'
                                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                            )}
                        >
                            <div className="font-semibold">{option.label}</div>
                            <div className="text-xs opacity-70">{option.desc}</div>
                        </button>
                    ))}
                </div>
            )
        },
        {
            title: "Activity Level",
            icon: Activity,
            content: (
                <div className="space-y-3">
                    {[
                        { id: 'sedentary', label: 'Sedentary', desc: 'Office job, little exercise' },
                        { id: 'moderate', label: 'Moderate', desc: 'Exercise 3-5x/week' },
                        { id: 'active', label: 'Very Active', desc: 'Daily intense exercise' }
                    ].map((option) => (
                        <button
                            key={option.id}
                            onClick={() => setData({ ...data, activity: option.id })}
                            className={cn(
                                'w-full p-4 rounded-xl border text-left transition-all',
                                data.activity === option.id
                                    ? 'bg-emerald-500/10 border-emerald-500/50 text-white'
                                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                            )}
                        >
                            <div className="font-semibold">{option.label}</div>
                            <div className="text-xs opacity-70">{option.desc}</div>
                        </button>
                    ))}
                </div>
            )
        }
    ];

    const CurrentIcon = steps[step].icon;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-black">
            <div className="w-full max-w-md space-y-6">
                <div className="flex justify-center mb-8">
                    <div className="flex gap-2">
                        {steps.map((_, i) => (
                            <div
                                key={i}
                                className={cn(
                                    "h-1.5 w-8 rounded-full transition-colors",
                                    i <= step ? "bg-emerald-500" : "bg-zinc-800"
                                )}
                            />
                        ))}
                    </div>
                </div>

                <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-zinc-900 text-zinc-400 mb-2">
                        <CurrentIcon className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">{steps[step].title}</h2>
                </div>

                <Card>
                    {steps[step].content}
                </Card>

                <Button
                    onClick={handleNext}
                    className="w-full"
                    disabled={step === 0 && !data.weight}
                >
                    {step === steps.length - 1 ? 'Get Started' : 'Next'}
                </Button>
            </div>
        </div>
    );
};

const Dashboard = ({ user, userData, onLogout }) => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // New State for Portion Control
    const [selectedFood, setSelectedFood] = useState(null); // The food item selected from DB
    const [portionAmount, setPortionAmount] = useState(''); // The amount user enters

    // Custom Entry State
    const [customFood, setCustomFood] = useState({ name: '', protein: '' });

    const today = new Date().toISOString().split('T')[0];
    const logRef = doc(db, `users/${user.uid}/logs/${today}`);

    useEffect(() => {
        const unsubscribe = onSnapshot(logRef, (doc) => {
            if (doc.exists()) {
                setLogs(doc.data().entries || []);
            } else {
                setLogs([]);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, [user.uid, today]);

    const totalProtein = logs.reduce((sum, entry) => sum + entry.protein, 0);
    const actualProgress = userData.targetProtein > 0 ? (totalProtein / userData.targetProtein) * 100 : 0;
    const visualProgress = Math.min(actualProgress, 100);

    const progressColor = actualProgress < 50 ? 'text-red-500' : actualProgress < 100 ? 'text-yellow-500' : 'text-emerald-500';

    const addEntry = async (name, protein, amountLabel = '') => {
        const entry = {
            id: Date.now().toString(),
            name: amountLabel ? `${name} (${amountLabel})` : name,
            protein: Math.round(protein),
            timestamp: new Date().toISOString()
        };

        try {
            await setDoc(logRef, {
                entries: arrayUnion(entry),
                totalProtein: totalProtein + entry.protein
            }, { merge: true });

            // Reset UI
            setShowAdd(false);
            setSearchTerm('');
            setSelectedFood(null);
            setPortionAmount('');
            setCustomFood({ name: '', protein: '' });
        } catch (error) {
            console.error("Error adding entry:", error);
        }
    };

    const deleteEntry = async (entry) => {
        try {
            await updateDoc(logRef, {
                entries: arrayRemove(entry),
                totalProtein: totalProtein - entry.protein
            });
        } catch (error) {
            console.error("Error deleting entry:", error);
        }
    };

    const filteredFoods = MOCK_DB.filter(f =>
        f.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Calculate protein based on portion
    const calculatedProtein = useMemo(() => {
        if (!selectedFood || !portionAmount) return 0;
        const ratio = parseFloat(portionAmount) / selectedFood.baseAmount;
        return Math.round(selectedFood.baseProtein * ratio);
    }, [selectedFood, portionAmount]);

    if (showSettings) {
        return (
            <SettingsPanel
                user={user}
                userData={userData}
                onClose={() => setShowSettings(false)}
                onLogout={onLogout}
            />
        );
    }

    return (
        <div className="min-h-screen bg-black pb-24">
            {/* Header */}
            <div className="p-6 flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-bold text-white">Hello, Athlete</h1>
                    <div className="flex items-center gap-1 text-zinc-400 text-sm">
                        <Flame className="w-4 h-4 text-orange-500" />
                        <span>3 Day Streak</span>
                    </div>
                </div>
                <button
                    onClick={() => setShowSettings(true)}
                    className="p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
                >
                    <Settings className="w-6 h-6" />
                </button>
            </div>

            {/* Visualizer */}
            <div className="px-6 mb-8">
                <div className="relative aspect-square max-w-[280px] mx-auto flex items-center justify-center">
                    {/* Circular Progress Background */}
                    <svg className="w-full h-full transform -rotate-90">
                        <circle
                            cx="50%"
                            cy="50%"
                            r="45%"
                            className="stroke-zinc-900 fill-none"
                            strokeWidth="12"
                        />
                        <circle
                            cx="50%"
                            cy="50%"
                            r="45%"
                            className={cn("fill-none transition-all duration-1000 ease-out", progressColor)}
                            strokeWidth="12"
                            strokeLinecap="round"
                            stroke="currentColor"
                            strokeDasharray={`${2 * Math.PI * 45}%`}
                            strokeDashoffset={`${2 * Math.PI * 45 * (1 - visualProgress / 100)}%`}
                        />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-5xl font-bold text-white tracking-tighter">
                            {Math.round(totalProtein)}
                            <span className="text-lg text-zinc-500 font-normal ml-1">/ {userData.targetProtein}g</span>
                        </span>
                        <span className={cn("text-sm font-medium mt-1 px-2 py-0.5 rounded-full bg-zinc-900", progressColor)}>
                            {Math.round(actualProgress)}% of Goal
                        </span>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="px-6 mb-6">
                <Button onClick={() => setShowAdd(true)} className="w-full py-4 text-lg">
                    <Plus className="w-6 h-6" />
                    Log Food
                </Button>
            </div>

            {/* Daily Log */}
            <div className="px-6">
                <h3 className="text-zinc-400 font-medium mb-4 uppercase text-xs tracking-wider">Today's Entries</h3>
                <div className="space-y-3">
                    {logs.length === 0 ? (
                        <div className="text-center py-8 text-zinc-600">
                            <Utensils className="w-12 h-12 mx-auto mb-3 opacity-20" />
                            <p>No food logged yet today.</p>
                        </div>
                    ) : (
                        logs.map((entry) => (
                            <div key={entry.id} className="flex items-center justify-between p-4 bg-zinc-900/50 rounded-xl border border-zinc-800/50">
                                <div>
                                    <div className="font-medium text-white">{entry.name}</div>
                                    <div className="text-xs text-zinc-500">{new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="font-bold text-emerald-400">{entry.protein}g</span>
                                    <button
                                        onClick={() => deleteEntry(entry)}
                                        className="text-zinc-600 hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Add Food Modal */}
            {showAdd && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 sm:p-6">
                    <div className="bg-zinc-950 w-full max-w-md rounded-3xl border border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]">

                        {/* Modal Header */}
                        <div className="p-4 border-b border-zinc-800 flex items-center gap-3">
                            {selectedFood ? (
                                <button onClick={() => setSelectedFood(null)} className="text-zinc-400 hover:text-white">
                                    <ChevronRight className="w-5 h-5 rotate-180" />
                                </button>
                            ) : (
                                <Search className="w-5 h-5 text-zinc-500" />
                            )}

                            {selectedFood ? (
                                <span className="font-bold text-white flex-1">{selectedFood.name}</span>
                            ) : (
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="Search food..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="flex-1 bg-transparent text-white placeholder:text-zinc-600 focus:outline-none"
                                />
                            )}

                            <button onClick={() => { setShowAdd(false); setSelectedFood(null); }} className="text-zinc-400 hover:text-white">Cancel</button>
                        </div>

                        {/* Modal Content */}
                        <div className="flex-1 overflow-y-auto p-4">
                            {selectedFood ? (
                                // Portion Adjustment View
                                <div className="space-y-6">
                                    <div className="flex justify-center py-4">
                                        <div className="text-center">
                                            <div className="text-5xl font-bold text-emerald-400 mb-1">{calculatedProtein || 0}g</div>
                                            <div className="text-zinc-500 text-sm uppercase tracking-wider">Protein</div>
                                        </div>
                                    </div>

                                    <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800">
                                        <label className="text-xs text-zinc-500 uppercase tracking-wider mb-2 block">Portion Size</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                autoFocus
                                                type="number"
                                                value={portionAmount}
                                                onChange={(e) => setPortionAmount(e.target.value)}
                                                placeholder={selectedFood.baseAmount.toString()}
                                                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-xl font-bold text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                                            />
                                            <span className="text-zinc-400 font-medium">{selectedFood.unit}</span>
                                        </div>
                                        <div className="mt-2 text-xs text-zinc-500">
                                            Base: {selectedFood.baseProtein}g per {selectedFood.baseAmount}{selectedFood.unit}
                                        </div>
                                    </div>

                                    <Button
                                        onClick={() => addEntry(selectedFood.name, calculatedProtein, `${portionAmount}${selectedFood.unit}`)}
                                        disabled={!portionAmount || parseFloat(portionAmount) <= 0}
                                        className="w-full py-4"
                                    >
                                        Add Log
                                    </Button>
                                </div>
                            ) : (
                                // Search & List View
                                <>
                                    {/* Custom Entry Option */}
                                    <div className="mb-4 p-4 bg-zinc-900/30 rounded-xl border border-zinc-800/50">
                                        <div className="text-xs text-zinc-500 mb-3 uppercase tracking-wider font-semibold">Custom Entry</div>
                                        <div className="flex flex-col gap-3">
                                            <input
                                                type="text"
                                                placeholder="Food Name (e.g. Mutton Curry)"
                                                value={customFood.name}
                                                onChange={(e) => setCustomFood({ ...customFood, name: e.target.value })}
                                                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-emerald-500/50 outline-none"
                                            />
                                            <div className="flex gap-2">
                                                <input
                                                    type="number"
                                                    placeholder="Protein (g)"
                                                    value={customFood.protein}
                                                    onChange={(e) => setCustomFood({ ...customFood, protein: e.target.value })}
                                                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-emerald-500/50 outline-none"
                                                />
                                                <Button
                                                    className="py-2 px-4"
                                                    disabled={!customFood.name || !customFood.protein}
                                                    onClick={() => addEntry(customFood.name, customFood.protein)}
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        {filteredFoods.map((food, i) => (
                                            <button
                                                key={i}
                                                onClick={() => {
                                                    setSelectedFood(food);
                                                    setPortionAmount(food.baseAmount.toString());
                                                }}
                                                className="w-full flex items-center justify-between p-3 hover:bg-zinc-900 rounded-lg group transition-colors text-left"
                                            >
                                                <span className="text-zinc-300 group-hover:text-white">{food.name}</span>
                                                <div className="text-right">
                                                    <div className="text-zinc-500 group-hover:text-emerald-400 font-medium">{food.baseProtein}g</div>
                                                    <div className="text-[10px] text-zinc-600">per {food.baseAmount}{food.unit}</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const SettingsPanel = ({ user, userData, onClose, onLogout }) => {
    const [target, setTarget] = useState(userData.targetProtein);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateDoc(doc(db, `users/${user.uid}`), {
                targetProtein: parseInt(target)
            });
            onClose();
        } catch (error) {
            console.error("Error updating settings:", error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-black p-6">
            <div className="flex items-center gap-4 mb-8">
                <button onClick={onClose} className="p-2 -ml-2 text-zinc-400 hover:text-white">
                    <ChevronRight className="w-6 h-6 rotate-180" />
                </button>
                <h1 className="text-2xl font-bold text-white">Settings</h1>
            </div>

            <div className="space-y-6">
                <Card>
                    <h3 className="text-lg font-semibold text-white mb-4">Goals</h3>
                    <div className="space-y-4">
                        <Input
                            label="Daily Protein Target (g)"
                            type="number"
                            value={target}
                            onChange={(e) => setTarget(e.target.value)}
                        />
                        <div className="text-xs text-zinc-500">
                            Current Goal: <span className="text-emerald-400 capitalize">{userData.goal}</span>
                        </div>
                        <Button onClick={handleSave} disabled={saving} className="w-full">
                            {saving ? 'Saving...' : 'Update Target'}
                        </Button>
                    </div>
                </Card>

                <Card>
                    <h3 className="text-lg font-semibold text-white mb-4">Account</h3>
                    <div className="space-y-4">
                        <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800">
                            <div className="text-xs text-zinc-500">Email</div>
                            <div className="text-white">{user.email}</div>
                        </div>
                        <Button variant="danger" onClick={onLogout} className="w-full">
                            <LogOut className="w-4 h-4" />
                            Sign Out
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

// --- Main App Component ---

function App() {
    const [user, setUser] = useState(null);
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                const docRef = doc(db, `users/${currentUser.uid}`);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setUserData(docSnap.data());
                } else {
                    setUserData(null); // Trigger onboarding
                }
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleOnboardingComplete = async (data) => {
        if (!user) return;
        try {
            const docRef = doc(db, `users/${user.uid}`);
            await setDoc(docRef, {
                ...data,
                createdAt: new Date().toISOString()
            });
            setUserData({ ...data });
        } catch (error) {
            console.error("Error saving profile:", error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    if (!user) {
        return <AuthScreen />;
    }

    if (!userData) {
        return <OnboardingWizard onComplete={handleOnboardingComplete} />;
    }

    return <Dashboard user={user} userData={userData} onLogout={() => signOut(auth)} />;
}

export default App;
