import { User, UserProfile } from '../types';

const USERS_KEY = 'salesbot_users';
const CURRENT_USER_KEY = 'salesbot_current_user';

export const AuthService = {
  getUsers: (): User[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  login: (email: string, isAdmin = false): boolean => {
    // Admin Backdoor for Demo
    if (isAdmin && email === 'admin@salesbot.com') {
      const adminUser: User = {
        id: 'admin-001',
        email: 'admin@salesbot.com',
        role: 'admin',
        joinedAt: new Date().toISOString(),
        profile: { fullName: 'System Admin', phoneNumber: '', addressLine1: '', city: '', pincode: '' }
      };
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(adminUser));
      return true;
    }

    const users = AuthService.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (user && user.role !== 'admin') {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return true;
    }
    return false;
  },

  register: (email: string, initialProfile?: Partial<UserProfile>): User => {
    const users = AuthService.getUsers();
    if (users.find(u => u.email === email)) {
      throw new Error('User already exists');
    }

    const newUser: User = {
      id: Date.now().toString(),
      email,
      role: 'user',
      joinedAt: new Date().toISOString(),
      profile: {
        fullName: initialProfile?.fullName || '',
        phoneNumber: initialProfile?.phoneNumber || '',
        addressLine1: initialProfile?.addressLine1 || '',
        city: initialProfile?.city || '',
        pincode: initialProfile?.pincode || '',
      }
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return newUser;
  },

  updateProfile: (profile: UserProfile): void => {
    const currentUser = AuthService.getCurrentUser();
    if (!currentUser) return;

    const updatedUser = { ...currentUser, profile };
    
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));

    const users = AuthService.getUsers();
    const index = users.findIndex(u => u.id === currentUser.id);
    if (index !== -1) {
      users[index] = updatedUser;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }
  },

  logout: (): void => {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};