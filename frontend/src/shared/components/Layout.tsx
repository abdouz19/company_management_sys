import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Breadcrumb } from './Breadcrumb';

export function Layout() {
    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 overflow-hidden transition-colors duration-300">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Decorative background elements */}
                <div className="absolute top-0 right-[-10%] w-96 h-96 bg-primary-500/10 dark:bg-primary-500/5 rounded-full filter blur-3xl pointer-events-none"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full filter blur-3xl pointer-events-none delay-1000"></div>

                <Header />
                <Breadcrumb />
                <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative z-10">
                    <div className="mx-auto max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-forwards">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
