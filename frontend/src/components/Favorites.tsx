import { useState, useEffect } from 'react';
import { supabase, type Favorite } from '../lib/supabase';
import { useUser } from '../contexts/UserContext';
import './Favorites.css';

export const Favorites = () => {
  const { currentUser } = useUser();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadFavorites();
    }
  }, [currentUser]);

  const loadFavorites = async () => {
    if (!currentUser) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('favorites')
      .select('*')
      .eq('user_id', currentUser.user_id)
      .order('item_name');

    if (data && !error) {
      setFavorites(data);
    }
    setLoading(false);
  };

  const deleteFavorite = async (favoriteId: number) => {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('favorite_id', favoriteId);

    if (!error) {
      setFavorites(favorites.filter((f) => f.favorite_id !== favoriteId));
    }
  };

  const addToList = async (itemName: string) => {
    if (!currentUser) return;

    // Get active list
    const { data: listData } = await supabase
      .from('shopping_lists')
      .select('*')
      .eq('status', 'active')
      .single();

    if (!listData) {
      alert('לא נמצאה רשימה פעילה');
      return;
    }

    // Add item to list
    const { error } = await supabase
      .from('shopping_items')
      .insert([
        {
          list_id: listData.list_id,
          item_name: itemName,
          added_by_user_id: currentUser.user_id,
        },
      ]);

    if (!error) {
      alert(`"${itemName}" נוסף לרשימה! ✓`);
    } else {
      alert('שגיאה בהוספת הפריט');
    }
  };

  if (loading) {
    return <div className="loading">טוען מועדפים...</div>;
  }

  return (
    <div className="favorites-container">
      <h2>⭐ מועדפים</h2>

      {favorites.length === 0 ? (
        <div className="empty-favorites">
          <p>אין לך מועדפים עדיין</p>
          <p className="hint">
            הוסף פריטים למועדפים מרשימת הקניות על ידי לחיצה על ⭐
          </p>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map((favorite) => (
            <div key={favorite.favorite_id} className="favorite-card">
              <div className="favorite-name">{favorite.item_name}</div>
              <div className="favorite-actions">
                <button
                  className="add-to-list-button"
                  onClick={() => addToList(favorite.item_name)}
                  title="הוסף לרשימה"
                >
                  + הוסף
                </button>
                <button
                  className="delete-favorite-button"
                  onClick={() => deleteFavorite(favorite.favorite_id)}
                  title="הסר ממועדפים"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
