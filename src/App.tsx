import { Sidebar } from './components/Sidebar';
import { ContainerList } from './components/ContainerList';
import { LogViewer } from './components/LogViewer';
import { AddServerModal } from './components/AddServerModal';
import { useAppStore } from './store/useAppStore';
import './index.css';

function App() {
  const {
    isAddServerModalOpen,
    setAddServerModalOpen,
    isLogPanelOpen,
  } = useAppStore();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100">
      {/* Sidebar */}
      <Sidebar onAddServer={() => setAddServerModalOpen(true)} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Container area */}
        <div className="flex-1 flex flex-col min-h-0">
          <ContainerList />
          {isLogPanelOpen && (
            <div className="relative flex-shrink-0">
              <LogViewer />
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {isAddServerModalOpen && (
        <AddServerModal onClose={() => setAddServerModalOpen(false)} />
      )}
    </div>
  );
}

export default App;
