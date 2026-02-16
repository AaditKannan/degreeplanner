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

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-[#0a0a0a] text-[#e2e8f0]' : 'bg-[#f5f2ee] text-[#1a202c]'}`}>
      <Sidebar />

      <div className="md:ml-60 flex flex-col min-h-screen">
        <TopBar onQuickAdd={() => openModal()} />

        <main className="flex-1 p-5 md:p-8 overflow-x-hidden">
          <div className="max-w-6xl mx-auto">
            {activePage === 'dashboard' && <Dashboard onEditCourse={openModal} />}
            {activePage === 'requirements' && <Requirements onEditCourse={openModal} />}
            {activePage === 'schedule' && <Schedule onEditCourse={openModal} />}
            {activePage === 'coursebank' && <CourseBank onEditCourse={openModal} />}
            {activePage === 'planner' && <Planner onEditCourse={openModal} />}
            {activePage === 'settings' && <SettingsPage />}
          </div>
        </main>
      </div>

      {showModal && (
        <CourseModal course={modalCourse} onClose={closeModal} />
      )}
    </div>
  );
}
