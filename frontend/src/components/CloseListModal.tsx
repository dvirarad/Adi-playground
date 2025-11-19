import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useUser } from '../contexts/UserContext';
import './CloseListModal.css';

interface CloseListModalProps {
  listId: number;
  onClose: () => void;
  onSuccess: () => void;
}

export const CloseListModal = ({ listId, onClose, onSuccess }: CloseListModalProps) => {
  const { currentUser } = useUser();
  const [totalPrice, setTotalPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!totalPrice.trim()) {
      setError('נא להזין סכום כולל');
      return;
    }

    const price = parseFloat(totalPrice);
    if (isNaN(price) || price < 0) {
      setError('סכום לא תקין');
      return;
    }

    if (!currentUser) {
      setError('אין משתמש מחובר');
      return;
    }

    setLoading(true);

    try {
      // Update the list to completed
      const { error: updateError } = await supabase
        .from('shopping_lists')
        .update({
          status: 'completed',
          total_price: price,
          notes: notes.trim() || null,
          closed_by_user_id: currentUser.user_id,
          closed_at: new Date().toISOString(),
        })
        .eq('list_id', listId);

      if (updateError) throw updateError;

      // Create a new active list
      const { error: createError } = await supabase
        .from('shopping_lists')
        .insert([{ status: 'active' }]);

      if (createError) throw createError;

      // TODO: Trigger email notification via Edge Function
      // This will be implemented in the email notifications task

      onSuccess();
    } catch (err) {
      setError('שגיאה בסגירת הרשימה');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2>סגירת רשימת קניות</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>סה"כ לתשלום (₪)</label>
            <input
              type="number"
              step="0.01"
              value={totalPrice}
              onChange={(e) => setTotalPrice(e.target.value)}
              placeholder="0.00"
              className="modal-input"
              autoFocus
              dir="ltr"
            />
          </div>

          <div className="form-group">
            <label>הערות (אופציונלי)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="למשל: קניתי בסופר דיל, היו הנחות על חלב..."
              className="modal-textarea"
              rows={4}
              dir="rtl"
            />
          </div>

          {error && <div className="modal-error">{error}</div>}

          <div className="modal-buttons">
            <button
              type="submit"
              className="modal-submit"
              disabled={loading}
            >
              {loading ? 'שומר...' : 'סגור רשימה'}
            </button>
            <button
              type="button"
              className="modal-cancel"
              onClick={onClose}
              disabled={loading}
            >
              ביטול
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
