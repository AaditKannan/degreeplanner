import { useState } from 'react';
import { useApp } from './context/AppContext';
import Sidebar from './components/layout/Sidebar';
import TopBar from './components/layout/TopBar';
import Dashboard from './components/pages/Dashboard';
import Requirements from './components/pages/Requirements';
import Schedule from './components/pages/Schedule';
import CourseBank from './components/pages/CourseBank';
import Planner from './components/pages/Planner';
import SettingsPage from './components/pages/SettingsPage';
import CourseModal from './components/shared/CourseModal';

export default function App() {
  const { state } = useApp();
  const { activePage, darkMode } = state.settings;
  const [modalCourse, setModalCourse] = useState(null);
  const [showModal, setShowModal] = useState(false);

  function openModal(course = null) {
    setModalCourse(course);
    setShowModal(true);
  }

  function closeModal() {
    setModalCourse(null);
    setShowModal(false);
  }

  const bgClass = darkMode ? 'bg-[#0a0a0a] text-[#e2e8f0]' : 'bg-[#f5f2ee] text-[#1a202c]';

  return (
    <div className={`min-h-screen ${bgClass}`}>
      <Sidebar />

      {/* Main content area — offset by sidebar width */}
      <div className="md:ml-56 flex flex-col min-h-screen">
        <TopBar onQuickAdd={() => openModal()} />

        <main className="flex-1 px-6 py-6 max-w-5xl w-full mx-auto">
          {activePage === 'dashboard' && <Dashboard onEditCourse={openModal} />}
          {activePage === 'requirements' && <Requirements onEditCourse={openModal} />}
          {activePage === 'schedule' && <Schedule onEditCourse={openModal} />}
          {activePage === 'coursebank' && <CourseBank onEditCourse={openModal} />}
          {activePage === 'planner' && <Planner onEditCourse={openModal} />}
          {activePage === 'settings' && <SettingsPage />}
        </main>
      </div>

      {/* Course modal */}
      {showModal && (
        <CourseModal course={modalCourse} onClose={closeModal} />
      )}
    </div>
  );
}
