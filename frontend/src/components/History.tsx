import { useState, useEffect } from 'react';
import { supabase, type ShoppingList, type ShoppingItem, type User } from '../lib/supabase';
import './History.css';

interface HistoryListItem extends ShoppingList {
  closed_by_user?: User;
  items?: ShoppingItem[];
}

export const History = () => {
  const [lists, setLists] = useState<HistoryListItem[]>([]);
  const [expandedListId, setExpandedListId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSpent: 0,
    averageSpent: 0,
    totalLists: 0,
  });

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);

    // Get completed lists with user info
    const { data, error } = await supabase
      .from('shopping_lists')
      .select(`
        *,
        closed_by_user:users!shopping_lists_closed_by_user_id_fkey(*)
      `)
      .eq('status', 'completed')
      .order('closed_at', { ascending: false })
      .limit(50);

    if (data && !error) {
      setLists(data);
      calculateStats(data);
    }

    setLoading(false);
  };

  const calculateStats = (completedLists: HistoryListItem[]) => {
    const totalSpent = completedLists.reduce(
      (sum, list) => sum + (list.total_price || 0),
      0
    );
    const totalLists = completedLists.length;
    const averageSpent = totalLists > 0 ? totalSpent / totalLists : 0;

    setStats({ totalSpent, averageSpent, totalLists });
  };

  const loadItems = async (listId: number) => {
    if (expandedListId === listId) {
      setExpandedListId(null);
      return;
    }

    const { data, error } = await supabase
      .from('shopping_items')
      .select('*')
      .eq('list_id', listId)
      .order('created_at');

    if (data && !error) {
      setLists(
        lists.map((list) =>
          list.list_id === listId ? { ...list, items: data } : list
        )
      );
      setExpandedListId(listId);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number) => {
    return `₪${amount.toFixed(2)}`;
  };

  if (loading) {
    return <div className="loading">טוען היסטוריה...</div>;
  }

  return (
    <div className="history-container">
      <h2>📊 היסטוריית קניות</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">סה"כ קניות</div>
          <div className="stat-value">{stats.totalLists}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">סה"כ הוצאות</div>
          <div className="stat-value">{formatCurrency(stats.totalSpent)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">ממוצע לקנייה</div>
          <div className="stat-value">{formatCurrency(stats.averageSpent)}</div>
        </div>
      </div>

      {lists.length === 0 ? (
        <div className="empty-history">
          <p>אין היסטוריית קניות עדיין</p>
          <p className="hint">סגור את הרשימה הראשונה שלך כדי לראות אותה כאן!</p>
        </div>
      ) : (
        <div className="history-list">
          {lists.map((list) => (
            <div key={list.list_id} className="history-card">
              <div
                className="history-card-header"
                onClick={() => loadItems(list.list_id)}
              >
                <div className="history-date">
                  📅 {list.closed_at ? formatDate(list.closed_at) : 'לא ידוע'}
                </div>
                <div className="history-details">
                  <div className="history-price">
                    {formatCurrency(list.total_price || 0)}
                  </div>
                  <div className="history-user">
                    👤 {list.closed_by_user?.name || 'לא ידוע'}
                  </div>
                </div>
                <button className="expand-button">
                  {expandedListId === list.list_id ? '▲' : '▼'}
                </button>
              </div>

              {list.notes && (
                <div className="history-notes">
                  <strong>הערות:</strong> {list.notes}
                </div>
              )}

              {expandedListId === list.list_id && list.items && (
                <div className="history-items">
                  <div className="items-header">
                    פריטים ({list.items.length}):
                  </div>
                  <div className="items-grid">
                    {list.items.map((item) => (
                      <div
                        key={item.item_id}
                        className={`history-item ${
                          item.is_checked ? 'checked' : ''
                        }`}
                      >
                        {item.is_checked ? '✓' : '○'} {item.item_name}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
