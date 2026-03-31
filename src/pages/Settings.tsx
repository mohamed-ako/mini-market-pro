import React, { useEffect, useState } from 'react';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  Timestamp,
  query,
  orderBy,
  getDocs
} from 'firebase/firestore';
import { db } from '../firebase';
import { Category, UserProfile, UserRole } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Plus, Edit2, Trash2, X, Settings as SettingsIcon, ShieldAlert, Users, UserCog } from 'lucide-react';

const Settings: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();
  const { isAdmin, profile: currentProfile } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');

  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('user');
  const [isAddingUser, setIsAddingUser] = useState(false);

  useEffect(() => {
    const unsubCategories = onSnapshot(
      query(collection(db, 'categories'), orderBy('createdAt', 'desc')),
      (snap) => {
        setCategories(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));
        setLoading(false);
      }
    );

    let unsubUsers: () => void = () => {};
    if (isAdmin) {
      unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
        setUsers(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
        setLoadingUsers(false);
      });
    }

    return () => {
      unsubCategories();
      unsubUsers();
    };
  }, [isAdmin]);

  const handleUpdateUserRole = async (userId: string, newRole: UserRole) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: newRole
      });
    } catch (error) {
      console.error("Error updating user role:", error);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !newUserEmail) return;
    
    setIsAddingUser(true);
    try {
      const email = newUserEmail.toLowerCase().trim();
      // Use email as ID for pre-authorized users
      await updateDoc(doc(db, 'users', email), {
        email: email,
        role: newUserRole,
        createdAt: Timestamp.now()
      }).catch(async (err) => {
        // If doc doesn't exist, create it
        if (err.code === 'not-found') {
          const { setDoc } = await import('firebase/firestore');
          await setDoc(doc(db, 'users', email), {
            email: email,
            role: newUserRole,
            createdAt: Timestamp.now()
          });
        } else {
          throw err;
        }
      });
      
      setNewUserEmail('');
      setNewUserRole('user');
      alert(`User ${email} added successfully as ${newUserRole}.`);
    } catch (error) {
      console.error("Error adding user:", error);
      alert("Failed to add user. Check console for details.");
    } finally {
      setIsAddingUser(false);
    }
  };

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setCategoryName(category.name);
    } else {
      setEditingCategory(null);
      setCategoryName('');
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingCategory) {
        if (!isAdmin) return;
        await updateDoc(doc(db, 'categories', editingCategory.id), {
          name: categoryName,
        });
      } else {
        await addDoc(collection(db, 'categories'), {
          name: categoryName,
          createdAt: Timestamp.now(),
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving category:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    if (window.confirm(t('confirm_category_delete'))) {
      try {
        await deleteDoc(doc(db, 'categories', id));
      } catch (error) {
        console.error("Error deleting category:", error);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 md:space-y-8 pb-10 md:pb-0">
      <div>
        <h1 className="mobile-h1">{t('settings')}</h1>
        <p className="mobile-text-sm text-muted-foreground">{t('settings_desc')}</p>
      </div>

      {/* Language Settings */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 md:p-6 border-b border-border flex items-center gap-2">
          <SettingsIcon size={18} className="text-primary" />
          <h2 className="text-base md:text-lg font-semibold">{t('language_settings')}</h2>
        </div>
        <div className="p-4 md:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-medium">{t('select_language')}</p>
              <p className="text-xs text-muted-foreground">Choose your preferred interface language.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setLanguage('en')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  language === 'en' 
                    ? 'bg-primary text-primary-foreground shadow-md' 
                    : 'bg-accent/50 hover:bg-accent text-muted-foreground'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('fr')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  language === 'fr' 
                    ? 'bg-primary text-primary-foreground shadow-md' 
                    : 'bg-accent/50 hover:bg-accent text-muted-foreground'
                }`}
              >
                Français
              </button>
              <button
                onClick={() => setLanguage('ar')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  language === 'ar' 
                    ? 'bg-primary text-primary-foreground shadow-md' 
                    : 'bg-accent/50 hover:bg-accent text-muted-foreground'
                }`}
              >
                العربية
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 md:p-6 border-b border-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SettingsIcon size={18} className="text-primary" />
            <h2 className="text-base md:text-lg font-semibold">{t('product_categories')}</h2>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-1.5 bg-primary text-primary-foreground px-2.5 py-1.5 rounded-lg text-xs md:text-sm font-medium hover:opacity-90 transition-opacity shrink-0"
          >
            <Plus size={14} />
            {t('add_category')}
          </button>
        </div>

        <div className="p-4 md:p-6">
          {loading ? (
            <p className="text-center text-muted-foreground py-8 text-sm">{t('loading_categories')}</p>
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              {categories.map(cat => (
                <div key={cat.id} className="flex items-center justify-between p-3 md:p-4 bg-accent/30 rounded-xl border border-border group">
                  <span className="font-medium text-sm md:text-base">{cat.name}</span>
                  <div className="flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenModal(cat)}
                      className="p-1.5 md:p-2 hover:bg-background rounded-md text-muted-foreground hover:text-primary"
                    >
                      <Edit2 size={14} />
                    </button>
                    {isAdmin && (
                      <button 
                        onClick={() => handleDelete(cat.id)}
                        className="p-1.5 md:p-2 hover:bg-background rounded-md text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8 text-sm">{t('no_categories')}</p>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 md:p-6 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-primary" />
              <h2 className="text-base md:text-lg font-semibold">{t('user_management')}</h2>
            </div>
          </div>
          <div className="p-4 md:p-6">
            {loadingUsers ? (
              <p className="text-center text-muted-foreground py-8 text-sm">{t('loading')}...</p>
            ) : (
              <div className="space-y-6">
                {/* Add User Form */}
                <div className="bg-accent/20 p-4 rounded-xl border border-border/50">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Plus size={16} className="text-primary" />
                    {t('add_user_gmail')}
                  </h3>
                  <form onSubmit={handleAddUser} className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      required
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      placeholder="user@gmail.com"
                      className="flex-1 mobile-input bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                      className="mobile-input bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                    >
                      <option value="user">{t('normal_user')}</option>
                      <option value="admin">{t('admin')}</option>
                    </select>
                    <button
                      type="submit"
                      disabled={isAddingUser}
                      className="bg-primary text-primary-foreground mobile-btn rounded-lg font-medium hover:opacity-90 disabled:opacity-50"
                    >
                      {isAddingUser ? t('adding') : t('add_user')}
                    </button>
                  </form>
                  <p className="text-[10px] text-muted-foreground mt-2 italic">
                    {t('pre_auth_msg')}
                  </p>
                </div>

                <div className="space-y-3 md:space-y-4">
                  {users.map(user => (
                  <div key={user.uid} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 md:p-4 bg-accent/30 rounded-xl border border-border gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary shrink-0">
                        <UserCog size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm md:text-base truncate">{user.email}</p>
                        <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider font-bold">{user.role}</p>
                      </div>
                    </div>
                    {user.uid !== currentProfile?.uid && (
                      <select
                        value={user.role}
                        onChange={(e) => handleUpdateUserRole(user.uid, e.target.value as UserRole)}
                        className="bg-background border border-border rounded-lg px-2 py-1.5 text-xs md:text-sm focus:ring-2 focus:ring-primary/20 outline-none w-full sm:w-auto"
                      >
                        <option value="user">{t('normal_user')}</option>
                        <option value="admin">{t('admin')}</option>
                      </select>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    )}

      {!isAdmin && (
        <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex gap-3 items-start">
          <ShieldAlert className="text-amber-500 shrink-0" size={18} />
          <div>
            <p className="text-sm font-bold text-amber-500">{t('restricted_access')}</p>
            <p className="text-xs text-amber-600/80">{t('restricted_msg')}</p>
          </div>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 md:p-6 border-b border-border">
              <h2 className="text-lg md:text-xl font-bold">{editingCategory ? t('edit_category') : t('add_category')}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-accent rounded-full">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('category_name')}</label>
                <input
                  required
                  autoFocus
                  type="text"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full mobile-input bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                  placeholder="e.g. Dairy, Snacks, Drinks"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 mobile-btn border border-border rounded-lg font-medium hover:bg-accent"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 mobile-btn bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90"
                >
                  {editingCategory ? t('update') : t('add')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
