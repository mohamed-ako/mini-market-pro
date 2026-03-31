import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      console.log('Auth state changed:', firebaseUser?.email);
      
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        const userEmail = firebaseUser.email?.toLowerCase() || '';
        const isDefaultAdmin = userEmail === 'mohamedakkouh07@gmail.com';
        
        console.log('User email:', userEmail, 'Is default admin:', isDefaultAdmin);
        
        if (userDoc.exists()) {
          const data = userDoc.data();
          console.log('User doc exists, role:', data.role);
          
          // Auto-promote if default admin but role is 'user'
          if (isDefaultAdmin && data.role === 'user') {
            console.log('Auto-promoting default admin...');
            await updateDoc(doc(db, 'users', firebaseUser.uid), { role: 'admin' });
            setProfile({ uid: firebaseUser.uid, ...data, role: 'admin' } as UserProfile);
          } else {
            setProfile({ uid: firebaseUser.uid, ...data } as UserProfile);
          }
        } else {
          console.log('User doc does not exist, checking for pre-authorized email profile...');
          
          // Check if a profile was pre-created using email as ID
          const emailDoc = await getDoc(doc(db, 'users', userEmail));
          
          if (emailDoc.exists()) {
            console.log('Found pre-authorized email profile, migrating to UID...');
            const preAuthData = emailDoc.data();
            
            // Create new UID-based profile with pre-authorized data
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: userEmail,
              role: preAuthData.role || 'user',
            };
            
            await setDoc(doc(db, 'users', firebaseUser.uid), {
              email: newProfile.email,
              role: newProfile.role,
              createdAt: preAuthData.createdAt || null
            });
            
            // Delete the old email-based profile
            await deleteDoc(doc(db, 'users', userEmail));
            
            setProfile(newProfile);
          } else {
            console.log('No pre-authorized profile found, creating new default profile...');
            // Default role for new users
            const defaultProfile: UserProfile = {
              uid: firebaseUser.uid,
              email: userEmail,
              role: isDefaultAdmin ? 'admin' : 'user',
            };
            
            await setDoc(doc(db, 'users', firebaseUser.uid), {
              email: defaultProfile.email,
              role: defaultProfile.role,
            });
            setProfile(defaultProfile);
          }
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
