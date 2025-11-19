import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './contexts/UserContext';
import { UserSelector } from './components/UserSelector';
import { ShoppingList } from './components/ShoppingList';
import { CloseListModal } from './components/CloseListModal';
import { Favorites } from './components/Favorites';
import { History } from './components/History';
import { Budget } from './components/Budget';
import './App.css';

function AppContent() {
  const { currentUser } = useUser();
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [activeListId, setActiveListId] = useState<number | null>(null);

  const handleCloseList = (listId: number) => {
    setActiveListId(listId);
    setShowCloseModal(true);
  };

  const handleListClosed = () => {
    setShowCloseModal(false);
    window.location.reload(); // Refresh to show new list
  };

  if (!currentUser) {
    return <UserSelector />;
  }

  return (
    <Router>
      <div className="app">
        <UserSelector />

        <nav className="main-nav">
          <NavLink to="/" className="nav-link">
            🛒 רשימת קניות
          </NavLink>
          <NavLink to="/favorites" className="nav-link">
            ⭐ מועדפים
          </NavLink>
          <NavLink to="/history" className="nav-link">
            📊 היסטוריה
          </NavLink>
          <NavLink to="/budget" className="nav-link">
            💰 תקציב
          </NavLink>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<ShoppingList onCloseList={handleCloseList} />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/history" element={<History />} />
            <Route path="/budget" element={<Budget />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {showCloseModal && activeListId && (
          <CloseListModal
            listId={activeListId}
            onClose={() => setShowCloseModal(false)}
            onSuccess={handleListClosed}
          />
        )}
      </div>
    </Router>
  );
}

function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}

export default App;
