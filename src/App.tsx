import { useState } from "react";
import { Plus } from "lucide-react";
import Topbar from "@/components/layout/Topbar";
import Sidebar from "@/components/layout/Sidebar";
import FileUpload from "@/components/upload/FileUpload";
import GlobalFilters from "@/components/filters/GlobalFilters";
import DashboardGrid from "@/components/dashboard/DashboardGrid";
import { useDashboardStore } from "@/store/dashboardStore";
import type { Dataset, Widget } from "@/types";

/** Single-page workspace: sidebar with one tab per imported dataset, a
 * global filter/search bar, and the drag-and-drop dashboard grid for the
 * active dataset. Each dataset keeps its own widgets + filters, satisfying
 * "multiple datasets in one project, each in its own dashboard section".
 * Everything — parsing, analysis, charts, export — runs client-side, so
 * this works as a static site with no backend (e.g. GitHub Pages).
 */
export default function App() {
  const {
    tabs, activeDatasetId, addDataset, setActiveDataset, removeDataset,
    updateWidgets, setFilters,
  } = useDashboardStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [showUpload, setShowUpload] = useState(Object.keys(tabs).length === 0);

  const activeTab = activeDatasetId ? tabs[activeDatasetId] : null;
  const datasetList = Object.values(tabs).map((t) => t.dataset);

  const handleImported = (dataset: Dataset, widgets: Widget[], rows: any[]) => {
    addDataset(dataset, widgets, rows);
    setShowUpload(false);
  };

  const handleDrillDown = (field: string, value: string) => {
    if (!activeDatasetId || !activeTab) return;
    const existing = activeTab.filters.find((f) => f.field === field);
    const next = existing
      ? activeTab.filters.map((f) => (f.field === field ? { ...f, value } : f))
      : [...activeTab.filters, { id: crypto.randomUUID(), field, operator: "equals" as const, value }];
    setFilters(activeDatasetId, next);
  };

  return (
    <div className="h-screen flex flex-col">
      <Topbar />
      <div className="flex flex-1 min-h-0">
        <Sidebar
          datasets={datasetList}
          activeId={activeDatasetId}
          onSelect={(id) => { setActiveDataset(id); setShowUpload(false); }}
          onRemove={removeDataset}
        />

        <main className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-950">
          {!showUpload && (
            <div className="flex justify-end">
              <button onClick={() => setShowUpload(true)} className="btn-secondary flex items-center gap-1.5 text-sm">
                <Plus size={14} /> Add dataset
              </button>
            </div>
          )}

          {showUpload && <FileUpload onImported={handleImported} />}

          {!showUpload && activeTab && (
            <>
              <GlobalFilters
                columns={activeTab.dataset.columns}
                filters={activeTab.filters}
                onChange={(f) => setFilters(activeTab.dataset.dataset_id, f)}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
              />
              <DashboardGrid
                widgets={activeTab.widgets}
                rows={activeTab.rows}
                filters={activeTab.filters}
                searchTerm={searchTerm}
                columns={activeTab.dataset.columns}
                datasetName={activeTab.dataset.name}
                onWidgetsChange={(w) => updateWidgets(activeTab.dataset.dataset_id, w)}
                onDrillDown={handleDrillDown}
              />
            </>
          )}

          {!showUpload && !activeTab && (
            <div className="card p-12 text-center text-gray-400">
              Select a dataset from the sidebar, or add a new one.
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
