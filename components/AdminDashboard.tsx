
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { getAllUsers } from '../services/authService';
import { Users, BarChart } from 'lucide-react';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; }> = ({ title, value, icon }) => (
    <div className="bg-card p-6 rounded-xl border border-border">
        <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {icon}
        </div>
        <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
    </div>
);

const AdminDashboard: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        setUsers(getAllUsers());
    }, []);

    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-foreground">Creator Dashboard</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Users" value={users.length.toString()} icon={<Users className="w-5 h-5 text-muted-foreground" />} />
                {/* Add more stat cards here as features grow */}
            </div>

            <div className="bg-card rounded-xl border border-border">
                <div className="p-6">
                    <h3 className="text-lg font-semibold text-foreground">Registered Users</h3>
                    <p className="text-sm text-muted-foreground">List of all users who have signed up.</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-background/50">
                            <tr>
                                <th className="px-6 py-3 font-medium text-muted-foreground">Email</th>
                                <th className="px-6 py-3 font-medium text-muted-foreground">User ID</th>
                                <th className="px-6 py-3 font-medium text-muted-foreground">Registration Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {users.length > 0 ? users.map(user => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 font-medium text-foreground whitespace-nowrap">{user.email}</td>
                                    <td className="px-6 py-4 text-muted-foreground font-mono text-xs">{user.id}</td>
                                    <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">{new Date(user.createdAt).toLocaleDateString()}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={3} className="text-center py-12 text-muted-foreground">
                                        No users have registered yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
