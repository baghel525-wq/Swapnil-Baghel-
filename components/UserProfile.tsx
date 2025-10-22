
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { Save, Trash2, ShieldAlert, X, CheckCircle } from 'lucide-react';

interface UserProfileProps {
  user: User;
  onUpdate: (updates: Partial<Pick<User, 'username' | 'email'>>) => Promise<{ success: boolean; error?: string }>;
  onDelete: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, onUpdate, onDelete }) => {
  const [username, setUsername] = useState(user.username || '');
  const [email, setEmail] = useState(user.email);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'success' | 'error' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  useEffect(() => {
    if (username !== (user.username || '') || email !== user.email) {
      setIsDirty(true);
      setSaveStatus(null);
    } else {
      setIsDirty(false);
    }
  }, [username, email, user]);

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveStatus(null);
    setErrorMessage('');
    
    const { success, error } = await onUpdate({ username, email });
    
    setIsSaving(false);
    if (success) {
      setSaveStatus('success');
      setIsDirty(false);
      setTimeout(() => setSaveStatus(null), 3000);
    } else {
      setSaveStatus('error');
      setErrorMessage(error || 'Failed to save changes.');
    }
  };

  const handleDeleteAccount = () => {
    onDelete();
  };
  
  const DeleteAccountModal = () => (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setIsDeleteModalOpen(false)}>
        <div className="bg-card rounded-xl border border-destructive/50 shadow-2xl p-6 w-full max-w-md space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-destructive flex items-center gap-2"><ShieldAlert size={24}/>Confirm Account Deletion</h2>
                <button onClick={() => setIsDeleteModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                    <X size={20} />
                </button>
            </div>
            <p className="text-sm text-muted-foreground">
                This action is irreversible. All your data, including feedback history, will be permanently erased.
                To confirm, please type <strong className="text-foreground font-mono">DELETE</strong> in the box below.
            </p>
            <input
                type="text"
                value={deleteConfirmation}
                onChange={(e) => setDeleteConfirmation(e.target.value)}
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-destructive"
                placeholder="DELETE"
            />
            <button 
                onClick={handleDeleteAccount}
                disabled={deleteConfirmation !== 'DELETE'}
                className="w-full flex items-center justify-center px-4 py-2 bg-destructive text-destructive-foreground font-semibold rounded-md hover:bg-destructive/90 disabled:bg-secondary disabled:cursor-not-allowed"
            >
                <Trash2 size={16} className="mr-2"/>
                Permanently Delete My Account
            </button>
        </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto">
        {isDeleteModalOpen && <DeleteAccountModal />}
        <h1 className="text-3xl font-bold text-foreground mb-8">Account Settings</h1>

        {/* Profile Information */}
        <div className="bg-card p-6 rounded-xl border border-border shadow-md">
            <h2 className="text-xl font-semibold text-card-foreground mb-6">Profile Information</h2>
            <form onSubmit={handleSaveChanges} className="space-y-6">
                <div>
                    <label htmlFor="username" className="block text-sm font-medium text-muted-foreground">Username</label>
                    <input
                        id="username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-background border border-border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-muted-foreground">Email Address</label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-background border border-border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>

                <div className="flex items-center justify-end gap-4">
                    {saveStatus === 'success' && <p className="text-sm text-success flex items-center gap-1"><CheckCircle size={16}/>Changes saved successfully!</p>}
                    {saveStatus === 'error' && <p className="text-sm text-danger">{errorMessage}</p>}
                    <button
                        type="submit"
                        disabled={!isDirty || isSaving}
                        className="flex items-center justify-center px-4 py-2 bg-primary text-primary-foreground font-semibold rounded-md shadow-lg hover:bg-primary/90 disabled:bg-secondary disabled:cursor-not-allowed"
                    >
                        <Save size={16} className="mr-2" />
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
        
        {/* Danger Zone */}
        <div className="mt-12 bg-card p-6 rounded-xl border border-destructive/50 shadow-md">
            <h2 className="text-xl font-semibold text-destructive flex items-center gap-2"><ShieldAlert size={24}/>Danger Zone</h2>
            <p className="text-sm text-muted-foreground mt-2 mb-6">These actions are permanent and cannot be undone.</p>
            <button 
                onClick={() => setIsDeleteModalOpen(true)}
                className="px-4 py-2 bg-transparent border border-destructive text-destructive font-semibold rounded-md hover:bg-destructive/10"
            >
                Delete Account
            </button>
        </div>
    </div>
  );
};

export default UserProfile;
