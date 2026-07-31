import { BarChart3 } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Topbar() {
  return (
    <header className="h-14 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 bg-white dark:bg-gray-900 shrink-0">
      <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
        <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-white">
          <BarChart3 size={16} />
        </div>
        BI Insights
        <span className="ml-2 text-[10px] font-medium text-gray-400 border border-gray-200 dark:border-gray-700 rounded-full px-2 py-0.5">
          runs 100% in your browser
        </span>
      </div>
      <ThemeToggle />
    </header>
  );
}
