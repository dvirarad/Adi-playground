import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { supabase, type User } from '../lib/supabase';

interface UserContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  allUsers: User[];
  refreshUsers: () => Promise<void>;
  registerUser: (name: string, email: string) => Promise<User | null>;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUserId = localStorage.getItem('shopping_app_user_id');
    if (storedUserId) {
      loadUserById(parseInt(storedUserId));
    }
    refreshUsers();
  }, []);

  const loadUserById = async (userId: number) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (data && !error) {
      setCurrentUserState(data);
    } else {
      localStorage.removeItem('shopping_app_user_id');
    }
  };

  const setCurrentUser = (user: User | null) => {
    setCurrentUserState(user);
    if (user) {
      localStorage.setItem('shopping_app_user_id', user.user_id.toString());
    } else {
      localStorage.removeItem('shopping_app_user_id');
    }
  };

  const refreshUsers = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('name');

    if (data && !error) {
      setAllUsers(data);
    }
  };

  const registerUser = async (name: string, email: string): Promise<User | null> => {
    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (existingUser) {
      setCurrentUser(existingUser);
      return existingUser;
    }

    // Create new user
    const { data, error } = await supabase
      .from('users')
      .insert([{ name, email }])
      .select()
      .single();

    if (data && !error) {
      setCurrentUser(data);
      await refreshUsers();
      return data;
    }

    return null;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <UserContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        allUsers,
        refreshUsers,
        registerUser,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
};
