import React, { useState, useEffect } from 'react';
import { AuthService } from '../services/auth';
import { User, UserProfile } from '../types';
import { User as UserIcon, MapPin, Phone, Save } from 'lucide-react';

export const Profile: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile>({
    fullName: '',
    phoneNumber: '',
    addressLine1: '',
    city: '',
    pincode: ''
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const currentUser = AuthService.getCurrentUser();
    setUser(currentUser);
    if (currentUser?.profile) {
      setProfile(currentUser.profile);
    }
  }, []);

  const handleChange = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    AuthService.updateProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white">Your Profile</h2>
        <p className="text-slate-400">Manage your default contact and shipping details.</p>
      </div>

      <form onSubmit={handleSave} className="bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-xl">
        <div className="flex items-center gap-4 mb-8 pb-8 border-b border-slate-700">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-2xl font-bold text-white">
            {profile.fullName ? profile.fullName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white">{user.email}</h3>
            <p className="text-slate-500">Account ID: {user.id}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Personal Details */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-blue-400 flex items-center gap-2">
              <UserIcon className="w-5 h-5" /> Personal Details
            </h4>
            <div>
              <label className="block text-slate-400 text-sm mb-1">Full Name</label>
              <input 
                type="text" 
                value={profile.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white"
                placeholder="Enter your name"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                <input 
                  type="text" 
                  value={profile.phoneNumber}
                  onChange={(e) => handleChange('phoneNumber', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white"
                  placeholder="e.g. +91 90000 00000"
                />
              </div>
            </div>
          </div>

          {/* Address Details */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-emerald-400 flex items-center gap-2">
              <MapPin className="w-5 h-5" /> Default Address
            </h4>
            <div>
              <label className="block text-slate-400 text-sm mb-1">Street Address / Flat</label>
              <input 
                type="text" 
                value={profile.addressLine1}
                onChange={(e) => handleChange('addressLine1', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white"
                placeholder="123, Gandhi Street"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 text-sm mb-1">City</label>
                <input 
                  type="text" 
                  value={profile.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white"
                  placeholder="Chennai"
                />
              </div>
              <div>
                <label className="block text-slate-400 text-sm mb-1">Pincode</label>
                <input 
                  type="text" 
                  value={profile.pincode}
                  onChange={(e) => handleChange('pincode', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white"
                  placeholder="600001"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-700 flex justify-end">
          <button 
            type="submit"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all"
          >
            {saved ? <span className="text-white flex items-center gap-2">Saved!</span> : <><Save className="w-5 h-5" /> Save Changes</>}
          </button>
        </div>
      </form>
    </div>
  );
};