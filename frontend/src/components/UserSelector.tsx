import { useState } from 'react';
import { useUser } from '../contexts/UserContext';
import './UserSelector.css';

export const UserSelector = () => {
  const { currentUser, allUsers, setCurrentUser, registerUser, logout } = useUser();
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim()) {
      setError('נא למלא שם ומייל');
      return;
    }

    if (!email.includes('@')) {
      setError('מייל לא תקין');
      return;
    }

    const user = await registerUser(name.trim(), email.trim());
    if (user) {
      setShowRegisterForm(false);
      setName('');
      setEmail('');
    } else {
      setError('שגיאה ביצירת משתמש');
    }
  };

  const handleSelectUser = (userId: number) => {
    const user = allUsers.find(u => u.user_id === userId);
    if (user) {
      setCurrentUser(user);
    }
  };

  if (!currentUser) {
    return (
      <div className="user-selector-container">
        <div className="user-selector-card">
          <h2>🛒 רשימת קניות משפחתית</h2>

          {!showRegisterForm ? (
            <div className="user-selection">
              {allUsers.length > 0 && (
                <>
                  <h3>בחר משתמש:</h3>
                  <div className="user-list">
                    {allUsers.map(user => (
                      <button
                        key={user.user_id}
                        className="user-button"
                        onClick={() => handleSelectUser(user.user_id)}
                      >
                        {user.name}
                      </button>
                    ))}
                  </div>
                  <div className="divider">או</div>
                </>
              )}
              <button
                className="register-button"
                onClick={() => setShowRegisterForm(true)}
              >
                + משתמש חדש
              </button>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="register-form">
              <h3>משתמש חדש</h3>

              <input
                type="text"
                placeholder="שם"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                dir="rtl"
              />

              <input
                type="email"
                placeholder="מייל"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                dir="ltr"
              />

              {error && <div className="error-message">{error}</div>}

              <div className="form-buttons">
                <button type="submit" className="submit-button">
                  שמור
                </button>
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setShowRegisterForm(false);
                    setError('');
                    setName('');
                    setEmail('');
                  }}
                >
                  ביטול
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // User is logged in - show small header
  return (
    <div className="user-header">
      <div className="user-info">
        <span className="user-greeting">שלום, {currentUser.name}</span>
        <button className="logout-button" onClick={logout}>
          החלף משתמש
        </button>
      </div>
    </div>
  );
};
