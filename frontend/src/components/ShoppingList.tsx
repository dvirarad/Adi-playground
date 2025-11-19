import { useState, useEffect } from 'react';
import { supabase, type ShoppingList as ShoppingListType, type ShoppingItem } from '../lib/supabase';
import { useUser } from '../contexts/UserContext';
import './ShoppingList.css';

interface ShoppingListProps {
  onCloseList: (listId: number) => void;
}

export const ShoppingList = ({ onCloseList }: ShoppingListProps) => {
  const { currentUser } = useUser();
  const [activeList, setActiveList] = useState<ShoppingListType | null>(null);
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActiveList();
  }, []);

  const loadActiveList = async () => {
    setLoading(true);

    // Get active list
    const { data: listData, error: listError } = await supabase
      .from('shopping_lists')
      .select('*')
      .eq('status', 'active')
      .single();

    if (listError || !listData) {
      // Create a new active list if none exists
      const { data: newList } = await supabase
        .from('shopping_lists')
        .insert([{ status: 'active' }])
        .select()
        .single();

      if (newList) {
        setActiveList(newList);
        setItems([]);
      }
    } else {
      setActiveList(listData);
      await loadItems(listData.list_id);
    }

    setLoading(false);
  };

  const loadItems = async (listId: number) => {
    const { data, error } = await supabase
      .from('shopping_items')
      .select('*')
      .eq('list_id', listId)
      .order('created_at', { ascending: true });

    if (data && !error) {
      setItems(data);
    }
  };

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newItemName.trim() || !activeList || !currentUser) return;

    const { data, error } = await supabase
      .from('shopping_items')
      .insert([
        {
          list_id: activeList.list_id,
          item_name: newItemName.trim(),
          added_by_user_id: currentUser.user_id,
        },
      ])
      .select()
      .single();

    if (data && !error) {
      setItems([...items, data]);
      setNewItemName('');
    }
  };

  const toggleItemCheck = async (item: ShoppingItem) => {
    const { error } = await supabase
      .from('shopping_items')
      .update({ is_checked: !item.is_checked })
      .eq('item_id', item.item_id);

    if (!error) {
      setItems(
        items.map((i) =>
          i.item_id === item.item_id ? { ...i, is_checked: !i.is_checked } : i
        )
      );
    }
  };

  const deleteItem = async (itemId: number) => {
    const { error } = await supabase
      .from('shopping_items')
      .delete()
      .eq('item_id', itemId);

    if (!error) {
      setItems(items.filter((i) => i.item_id !== itemId));
    }
  };

  const addToFavorites = async (itemName: string) => {
    if (!currentUser) return;

    const { error } = await supabase
      .from('favorites')
      .insert([
        {
          user_id: currentUser.user_id,
          item_name: itemName,
        },
      ]);

    if (!error) {
      alert(`"${itemName}" נוסף למועדפים! ⭐`);
    } else if (error.code === '23505') {
      // Unique constraint violation
      alert('הפריט כבר במועדפים');
    }
  };

  if (loading) {
    return <div className="loading">טוען...</div>;
  }

  return (
    <div className="shopping-list-container">
      <div className="shopping-list-header">
        <h2>🛒 רשימת קניות</h2>
        <button
          className="close-list-button"
          onClick={() => activeList && onCloseList(activeList.list_id)}
          disabled={!activeList}
        >
          סגור רשימה
        </button>
      </div>

      <form onSubmit={addItem} className="add-item-form">
        <input
          type="text"
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder="הוסף פריט..."
          className="item-input"
          dir="rtl"
        />
        <button type="submit" className="add-button">
          +
        </button>
      </form>

      <div className="items-list">
        {items.length === 0 ? (
          <div className="empty-state">הרשימה ריקה. הוסף פריטים!</div>
        ) : (
          items.map((item) => (
            <div
              key={item.item_id}
              className={`item-card ${item.is_checked ? 'checked' : ''}`}
            >
              <div className="item-main">
                <input
                  type="checkbox"
                  checked={item.is_checked}
                  onChange={() => toggleItemCheck(item)}
                  className="item-checkbox"
                />
                <span className="item-name">{item.item_name}</span>
              </div>
              <div className="item-actions">
                <button
                  className="favorite-button"
                  onClick={() => addToFavorites(item.item_name)}
                  title="הוסף למועדפים"
                >
                  ⭐
                </button>
                <button
                  className="delete-button"
                  onClick={() => deleteItem(item.item_id)}
                  title="מחק"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="list-stats">
        <span>סה"כ פריטים: {items.length}</span>
        <span>נקנו: {items.filter((i) => i.is_checked).length}</span>
      </div>
    </div>
  );
};
