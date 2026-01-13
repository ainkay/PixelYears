import React, { useState, useEffect } from 'react';
import { Calendar, Plus, X, LogOut, Trash2, Edit2, ArrowLeft } from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // Leap year

const PRESET_COLORS = [
  '#FFE66D', '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181',
  '#AA96DA', '#FCBAD3', '#A8E6CF', '#FFD3B6', '#FFAAA5',
  '#FF8B94', '#C7CEEA', '#B4F8C8', '#FBE7C6', '#A0E7E5'
];

const YearInPixels = () => {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Trackers management
  const [trackers, setTrackers] = useState([]);
  const [currentTracker, setCurrentTracker] = useState(null);
  const [showTrackerModal, setShowTrackerModal] = useState(false);
  const [newTrackerName, setNewTrackerName] = useState('');
  const [editingTracker, setEditingTracker] = useState(null);
  const [editTrackerName, setEditTrackerName] = useState('');
  
  // Keys and entries for current tracker
  const [keys, setKeys] = useState([]);
  const [entries, setEntries] = useState({});
  const [editingKey, setEditingKey] = useState(null);
  const [editKeyName, setEditKeyName] = useState('');
  const [editKeyColor, setEditKeyColor] = useState('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [newKey, setNewKey] = useState({ name: '', color: PRESET_COLORS[0] });
  const [selectedDate, setSelectedDate] = useState(null);
  const [showDateModal, setShowDateModal] = useState(false);

  // Load trackers on mount
  useEffect(() => {
    if (user) {
      loadTrackers();
    }
  }, [user]);

  // Load tracker data when tracker changes
  useEffect(() => {
    if (currentTracker) {
      loadTrackerData();
    }
  }, [currentTracker, selectedYear]);

  const loadTrackers = async () => {
    if (!user) return;
    
    try {
      const result = await localStorage.getItem(`trackers_${user.email}`);
      if (result) {
        setTrackers(JSON.parse(result));
      }
    } catch (error) {
      console.log('No trackers found');
    }
  };

  const saveTrackers = async (updatedTrackers) => {
    try {
      await localStorage.setItem(`trackers_${user.email}`, JSON.stringify(updatedTrackers));
      setTrackers(updatedTrackers);
    } catch (error) {
      console.error('Failed to save trackers:', error);
    }
  };

  const loadTrackerData = async () => {
    if (!user || !currentTracker) return;
    
    try {
      const keysResult = await localStorage.getItem(`keys_${user.email}_${currentTracker.id}`);
      const entriesResult = await localStorage.getItem(`entries_${user.email}_${currentTracker.id}_${selectedYear}`);
      
      if (keysResult) {
        setKeys(JSON.parse(keysResult));
      } else {
        setKeys([]);
      }
      
      if (entriesResult) {
        setEntries(JSON.parse(entriesResult));
      } else {
        setEntries({});
      }
    } catch (error) {
      console.log('No existing data found');
      setKeys([]);
      setEntries({});
    }
  };

  const saveKeys = async (updatedKeys) => {
    try {
      await localStorage.setItem(`keys_${user.email}_${currentTracker.id}`, JSON.stringify(updatedKeys));
      setKeys(updatedKeys);
    } catch (error) {
      console.error('Failed to save keys:', error);
    }
  };

  const saveEntries = async (updatedEntries) => {
    try {
      await localStorage.setItem(`entries_${user.email}_${currentTracker.id}_${selectedYear}`, JSON.stringify(updatedEntries));
      setEntries(updatedEntries);
    } catch (error) {
      console.error('Failed to save entries:', error);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    const userKey = `user_${email}`;
    
    if (authMode === 'signup') {
      try {
        const existing = await localStorage.getItem(userKey);
        if (existing) {
             alert('User already exists!');
             return;
        }
        await localStorage.setItem(userKey, JSON.stringify({ email, password }));
        setUser({ email });
        setEmail('');
        setPassword('');
      } catch {
         // Handle error
      }
    } else {
      try {
        const result = await localStorage.getItem(userKey);
        if (!result) {
            alert('User not found!');
            return;
        }
        const userData = JSON.parse(result);
        if (userData.password === password) {
          setUser({ email });
          setEmail('');
          setPassword('');
        } else {
          alert('Invalid password!');
        }
      } catch {
        alert('Error logging in');
      }
    }
  };

  const handleLogout = () => {
    setUser(null);
    setTrackers([]);
    setCurrentTracker(null);
    setKeys([]);
    setEntries({});
  };

  const createTracker = () => {
    if (!newTrackerName.trim()) return;
    
    const newTracker = {
      id: Date.now(),
      name: newTrackerName,
      createdAt: new Date().toISOString()
    };
    
    const updatedTrackers = [...trackers, newTracker];
    saveTrackers(updatedTrackers);
    setNewTrackerName('');
    setShowTrackerModal(false);
  };

  const deleteTracker = async (trackerId) => {
    if (!window.confirm('Are you sure you want to delete this tracker? All data will be lost.')) return;
    
    const updatedTrackers = trackers.filter(t => t.id !== trackerId);
    await saveTrackers(updatedTrackers);
    
    // Delete all associated data for all years
    try {
      await localStorage.removeItem(`keys_${user.email}_${trackerId}`);
      // Delete entries for multiple years
      for (let year = 2020; year <= 2030; year++) {
        try {
          await localStorage.removeItem(`entries_${user.email}_${trackerId}_${year}`);
        } catch (e) {
          // Year data doesn't exist, continue
        }
      }
    } catch (error) {
      console.log('Error deleting tracker data');
    }
    
    if (currentTracker?.id === trackerId) {
      setCurrentTracker(null);
    }
  };

  const startEditingTracker = (tracker, e) => {
    e.stopPropagation();
    setEditingTracker(tracker.id);
    setEditTrackerName(tracker.name);
  };

  const saveTrackerName = async () => {
    if (!editTrackerName.trim()) return;
    
    const updatedTrackers = trackers.map(t => 
      t.id === editingTracker ? { ...t, name: editTrackerName } : t
    );
    await saveTrackers(updatedTrackers);
    
    if (currentTracker?.id === editingTracker) {
      setCurrentTracker({ ...currentTracker, name: editTrackerName });
    }
    
    setEditingTracker(null);
    setEditTrackerName('');
  };

  const startEditingKey = (key, e) => {
    e.stopPropagation();
    setEditingKey(key.id);
    setEditKeyName(key.name);
    setEditKeyColor(key.color);
  };

  const saveKeyEdit = () => {
    if (!editKeyName.trim()) return;
    
    const updatedKeys = keys.map(k =>
      k.id === editingKey ? { ...k, name: editKeyName, color: editKeyColor } : k
    );
    saveKeys(updatedKeys);
    setEditingKey(null);
    setEditKeyName('');
    setEditKeyColor('');
  };

  const addKey = () => {
    if (!newKey.name.trim()) return;
    
    const updatedKeys = [...keys, { ...newKey, id: Date.now() }];
    saveKeys(updatedKeys);
    setNewKey({ name: '', color: PRESET_COLORS[0] });
    setShowKeyModal(false);
  };

  const deleteKey = (keyId) => {
    const updatedKeys = keys.filter(k => k.id !== keyId);
    saveKeys(updatedKeys);
    
    // Remove entries with this key
    const updatedEntries = { ...entries };
    Object.keys(updatedEntries).forEach(date => {
      if (updatedEntries[date] === keyId) {
        delete updatedEntries[date];
      }
    });
    saveEntries(updatedEntries);
  };

  const handleDateClick = (month, day) => {
    setSelectedDate({ month, day });
    setShowDateModal(true);
  };

  const setDateKey = (keyId) => {
    if (!selectedDate) return;
    
    const dateKey = `${selectedDate.month}-${selectedDate.day}`;
    const updatedEntries = { ...entries };
    
    if (keyId === null) {
      delete updatedEntries[dateKey];
    } else {
      updatedEntries[dateKey] = keyId;
    }
    
    saveEntries(updatedEntries);
    setShowDateModal(false);
  };

  const getDateColor = (month, day) => {
    const dateKey = `${month}-${day}`;
    const keyId = entries[dateKey];
    if (!keyId) return '#f3f4f6';
    
    const key = keys.find(k => k.id === keyId);
    return key ? key.color : '#f3f4f6';
  };

  // Auth Screen
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <Calendar className="w-16 h-16 text-purple-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Year in Pixels</h1>
            <p className="text-gray-600">Track your year, one day at a time</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="you@example.com"
                onKeyPress={(e) => e.key === 'Enter' && handleAuth(e)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="••••••••"
                onKeyPress={(e) => e.key === 'Enter' && handleAuth(e)}
              />
            </div>
            
            <button
              onClick={handleAuth}
              className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition font-medium"
            >
              {authMode === 'login' ? 'Log In' : 'Sign Up'}
            </button>
          </div>
          
          <div className="mt-4 text-center">
            <button
              onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              className="text-purple-600 hover:text-purple-700 text-sm"
            >
              {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Trackers Dashboard
  if (!currentTracker) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Calendar className="w-8 h-8 text-purple-600" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">Year in Pixels</h1>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
              </div>
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>

          {/* Trackers Grid */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Your Trackers</h2>
                <p className="text-gray-600">Create different trackers for moods, habits, activities, and more</p>
              </div>
              <button
                onClick={() => setShowTrackerModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium"
              >
                <Plus className="w-5 h-5" />
                New Tracker
              </button>
            </div>

            {trackers.length === 0 ? (
              <div className="text-center py-16">
                <Calendar className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No trackers yet</h3>
                <p className="text-gray-500 mb-6">Create your first tracker to start your pixel journey!</p>
                <button
                  onClick={() => setShowTrackerModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium"
                >
                  <Plus className="w-5 h-5" />
                  Create Tracker
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trackers.map(tracker => (
                  <div
                    key={tracker.id}
                    className="group bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 hover:shadow-lg transition border-2 border-transparent hover:border-purple-300"
                  >
                    <div className="flex items-start justify-between mb-4">
                      {editingTracker === tracker.id ? (
                        <div className="flex-1 flex gap-2">
                          <input
                            type="text"
                            value={editTrackerName}
                            onChange={(e) => setEditTrackerName(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && saveTrackerName()}
                            className="flex-1 px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                            autoFocus
                          />
                          <button
                            onClick={saveTrackerName}
                            className="px-3 py-1 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <div className="flex-1" onClick={() => setCurrentTracker(tracker)}>
                          <h3 className="text-lg font-semibold text-gray-800 mb-1">{tracker.name}</h3>
                          <p className="text-sm text-gray-600">
                            Created {new Date(tracker.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      <div className="flex gap-1">
                        <button
                          onClick={(e) => startEditingTracker(tracker, e)}
                          className="opacity-0 group-hover:opacity-100 p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteTracker(tracker.id); }}
                          className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {editingTracker !== tracker.id && (
                      <button
                        onClick={() => setCurrentTracker(tracker)}
                        className="w-full bg-white text-purple-600 py-2 rounded-lg hover:bg-purple-50 transition font-medium text-sm"
                      >
                        Open Tracker
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Create Tracker Modal */}
        {showTrackerModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-800">Create New Tracker</h3>
                <button
                  onClick={() => setShowTrackerModal(false)}
                  className="p-1 hover:bg-gray-100 rounded-lg transition"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tracker Name</label>
                  <input
                    type="text"
                    value={newTrackerName}
                    onChange={(e) => setNewTrackerName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="e.g., Mood, Water Intake, Exercise, Sleep Quality"
                    autoFocus
                    onKeyPress={(e) => e.key === 'Enter' && createTracker()}
                  />
                </div>
                
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-gray-700">
                    <strong>Examples:</strong> Mood Tracker, Water Intake, Exercise Days, 
                    Sleep Quality, Productivity, Gratitude, Reading, Meditation
                  </p>
                </div>
                
                <button
                  onClick={createTracker}
                  className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition font-medium"
                >
                  Create Tracker
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Tracker View
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentTracker(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <Calendar className="w-8 h-8 text-purple-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{currentTracker.name}</h1>
                <p className="text-sm text-gray-600">{user.email}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                {[2023, 2024, 2025, 2026].map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Keys Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Your Keys</h2>
                <button
                  onClick={() => setShowKeyModal(true)}
                  className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-2">
                {keys.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No keys yet. Create one to start tracking!</p>
                ) : (
                  keys.map(key => (
                    <div
                      key={key.id}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition group"
                    >
                      {editingKey === key.id ? (
                        <>
                          <button
                            onClick={() => setEditKeyColor(editKeyColor)}
                            className="relative"
                          >
                            <div
                              className="w-6 h-6 rounded-full border-2 border-gray-300 cursor-pointer"
                              style={{ backgroundColor: editKeyColor }}
                            />
                          </button>
                          <input
                            type="text"
                            value={editKeyName}
                            onChange={(e) => setEditKeyName(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && saveKeyEdit()}
                            className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-purple-500"
                            autoFocus
                          />
                          <button
                            onClick={saveKeyEdit}
                            className="px-2 py-1 bg-purple-600 text-white rounded text-xs hover:bg-purple-700"
                          >
                            Save
                          </button>
                        </>
                      ) : (
                        <>
                          <div
                            className="w-6 h-6 rounded-full border-2 border-gray-200"
                            style={{ backgroundColor: key.color }}
                          />
                          <span className="flex-1 text-sm text-gray-700">{key.name}</span>
                          <button
                            onClick={(e) => startEditingKey(key, e)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-purple-600 hover:bg-purple-50 rounded transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteKey(key.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-red-500 hover:bg-red-50 rounded transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Year Grid */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-6">Your {selectedYear}</h2>
              
              <div className="grid grid-cols-12 gap-3">
                {MONTHS.map((month, monthIndex) => (
                  <div key={month} className="space-y-2">
                    <div className="text-xs font-medium text-gray-600 text-center">{month}</div>
                    <div className="space-y-1">
                      {Array.from({ length: DAYS_IN_MONTH[monthIndex] }, (_, dayIndex) => {
                        const day = dayIndex + 1;
                        return (
                          <button
                            key={dayIndex}
                            onClick={() => handleDateClick(monthIndex, day)}
                            className="w-full flex items-center gap-1 px-1 py-1 rounded border border-gray-200 hover:border-purple-400 transition cursor-pointer"
                            style={{ backgroundColor: getDateColor(monthIndex, day) }}
                            title={`${month} ${day}`}
                          >
                            <span className="text-[10px] font-medium text-gray-700 min-w-[14px]">{day}</span>
                            <div className="flex-1 h-4 rounded" style={{ backgroundColor: getDateColor(monthIndex, day) }} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-800">Create New Key</h3>
              <button
                onClick={() => setShowKeyModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Key Name</label>
                <input
                  type="text"
                  value={newKey.name}
                  onChange={(e) => setNewKey({ ...newKey, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g., Productive, Happy, Tired"
                  autoFocus
                  onKeyPress={(e) => e.key === 'Enter' && addKey()}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                <div className="grid grid-cols-5 gap-2">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setNewKey({ ...newKey, color })}
                      className={`w-full aspect-square rounded-lg border-2 transition ${
                        newKey.color === color ? 'border-purple-600 scale-110' : 'border-gray-200'
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
              
              <button
                onClick={addKey}
                className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition font-medium"
              >
                Create Key
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Key Color Picker */}
      {editingKey && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-800">Edit Key Color</h3>
              <button
                onClick={() => { setEditingKey(null); setEditKeyName(''); setEditKeyColor(''); }}
                className="p-1 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Key Name</label>
                <input
                  type="text"
                  value={editKeyName}
                  onChange={(e) => setEditKeyName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && saveKeyEdit()}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                <div className="grid grid-cols-5 gap-2">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setEditKeyColor(color)}
                      className={`w-full aspect-square rounded-lg border-2 transition ${
                        editKeyColor === color ? 'border-purple-600 scale-110' : 'border-gray-200'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              
              <button
                onClick={saveKeyEdit}
                className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition font-medium"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Date Modal */}
      {showDateModal && selectedDate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-800">
                {MONTHS[selectedDate.month]} {selectedDate.day}, {selectedYear}
              </h3>
              <button
                onClick={() => setShowDateModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-2 mb-4">
              {keys.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">Create some keys first!</p>
              ) : (
                <>
                  {keys.map(key => (
                    <button
                      key={key.id}
                      onClick={() => setDateKey(key.id)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition text-left"
                    >
                      <div
                        className="w-6 h-6 rounded-full border-2 border-gray-200"
                        style={{ backgroundColor: key.color }}
                      />
                      <span className="text-sm text-gray-700">{key.name}</span>
                    </button>
                  ))}
                  
                  {entries[`${selectedDate.month}-${selectedDate.day}`] && (
                    <button
                      onClick={() => setDateKey(null)}
                      className="w-full p-3 rounded-lg border-2 border-gray-200 hover:border-red-400 hover:bg-red-50 transition text-sm text-gray-700"
                    >
                      Clear Entry
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default YearInPixels;