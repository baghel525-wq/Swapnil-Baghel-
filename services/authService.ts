
import { User } from '../types';

const USERS_KEY = 'octa_users';
const SESSION_KEY = 'octa_session';
const getFeedbackKey = (userId: string) => `aiSignalFeedback_${userId}`;

// Helper to get users from localStorage
const getUsers = (): User[] => {
    const usersJson = localStorage.getItem(USERS_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
};

// Helper to save users to localStorage
const saveUsers = (users: User[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// Signup a new user
export const signup = (email: string, password: string): { user: User | null, error: string | null } => {
    const users = getUsers();
    
    if (!email || !password) {
        return { user: null, error: "Email and password are required." };
    }
    
    if (!/\S+@\S+\.\S+/.test(email)) {
        return { user: null, error: "Invalid email format." };
    }

    if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) {
        return { user: null, error: "An account with this email already exists." };
    }

    const newUser: User = {
        id: `user_${new Date().getTime()}`,
        email: email,
        username: email.split('@')[0],
        createdAt: new Date().toISOString(),
    };
    
    localStorage.setItem(`pwd_${newUser.id}`, password);

    users.push(newUser);
    saveUsers(users);

    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));

    return { user: newUser, error: null };
};

// Login an existing user
export const login = (email: string, password: string): { user: User | null, error: string | null } => {
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
        return { user: null, error: "No account found with this email." };
    }

    const storedPassword = localStorage.getItem(`pwd_${user.id}`);
    if (user.id === 'creator_01' && storedPassword === null) {
        // Allow creator login
    } else if (storedPassword !== password) {
        return { user: null, error: "Incorrect password." };
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return { user, error: null };
};

// Logout the current user
export const logout = () => {
    localStorage.removeItem(SESSION_KEY);
};

// Get the currently logged-in user
export const getCurrentUser = (): User | null => {
    const sessionJson = localStorage.getItem(SESSION_KEY);
    return sessionJson ? JSON.parse(sessionJson) : null;
};

// Get all users (for admin/creator)
export const getAllUsers = (): User[] => {
    return getUsers();
};

export const updateUser = (userId: string, updates: Partial<User>): { user: User | null, error: string | null } => {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
        return { user: null, error: "User not found." };
    }

    // Check if new email is already taken
    if (updates.email && users.some(u => u.email.toLowerCase() === updates.email!.toLowerCase() && u.id !== userId)) {
        return { user: null, error: "This email is already in use by another account." };
    }

    const updatedUser = { ...users[userIndex], ...updates };
    users[userIndex] = updatedUser;
    saveUsers(users);

    // If the updated user is the one in the current session, update the session
    const sessionUser = getCurrentUser();
    if (sessionUser && sessionUser.id === userId) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
    }

    return { user: updatedUser, error: null };
};

export const deleteUser = (userId: string) => {
    const users = getUsers();
    const filteredUsers = users.filter(u => u.id !== userId);
    saveUsers(filteredUsers);

    localStorage.removeItem(`pwd_${userId}`);
    localStorage.removeItem(getFeedbackKey(userId));

    const sessionUser = getCurrentUser();
    if (sessionUser && sessionUser.id === userId) {
        logout();
    }
};


// If this is the first time the app is run, create the creator user
export const initializeCreatorSession = (): User | null => {
    const users = getUsers();
    if (users.length > 0) {
        return null; 
    }

    const creatorUser: User = {
        id: 'creator_01',
        email: 'baghel525@gmail.com',
        username: 'Creator',
        createdAt: new Date().toISOString(),
    };
    
    localStorage.setItem(`pwd_${creatorUser.id}`, 'admin');

    const newUsers = [creatorUser];
    saveUsers(newUsers);
    
    localStorage.setItem(SESSION_KEY, JSON.stringify(creatorUser));

    return creatorUser;
}
