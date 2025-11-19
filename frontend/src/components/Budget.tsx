import { useState, useEffect } from 'react';
import { supabase, type BudgetSetting } from '../lib/supabase';
import './Budget.css';

export const Budget = () => {
  const [budget, setBudget] = useState<BudgetSetting | null>(null);
  const [spent, setSpent] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [newAmount, setNewAmount] = useState('');
  const [newPeriod, setNewPeriod] = useState<'weekly' | 'monthly'>('monthly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBudget();
  }, []);

  const loadBudget = async () => {
    setLoading(true);

    // Get budget settings
    const { data: budgetData } = await supabase
      .from('budget_settings')
      .select('*')
      .single();

    if (budgetData) {
      setBudget(budgetData);
      setNewAmount(budgetData.amount.toString());
      setNewPeriod(budgetData.period);
      await calculateSpent(budgetData.period);
    }

    setLoading(false);
  };

  const calculateSpent = async (period: 'weekly' | 'monthly') => {
    const now = new Date();
    let startDate: Date;

    if (period === 'monthly') {
      // Start of current month
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      // Start of current week (Sunday)
      const dayOfWeek = now.getDay();
      startDate = new Date(now);
      startDate.setDate(now.getDate() - dayOfWeek);
      startDate.setHours(0, 0, 0, 0);
    }

    const { data, error } = await supabase
      .from('shopping_lists')
      .select('total_price')
      .eq('status', 'completed')
      .gte('closed_at', startDate.toISOString());

    if (data && !error) {
      const total = data.reduce((sum, list) => sum + (list.total_price || 0), 0);
      setSpent(total);
    }
  };

  const updateBudget = async () => {
    const amount = parseFloat(newAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('סכום לא תקין');
      return;
    }

    if (!budget) {
      // Create new budget
      const { data, error } = await supabase
        .from('budget_settings')
        .insert([{ amount, period: newPeriod }])
        .select()
        .single();

      if (data && !error) {
        setBudget(data);
        setIsEditing(false);
        await calculateSpent(newPeriod);
      }
    } else {
      // Update existing budget
      const { data, error } = await supabase
        .from('budget_settings')
        .update({ amount, period: newPeriod })
        .eq('budget_id', budget.budget_id)
        .select()
        .single();

      if (data && !error) {
        setBudget(data);
        setIsEditing(false);
        await calculateSpent(newPeriod);
      }
    }
  };

  if (loading) {
    return <div className="loading">טוען תקציב...</div>;
  }

  const percentage = budget ? (spent / budget.amount) * 100 : 0;
  const isOverBudget = percentage > 100;
  const isNearLimit = percentage >= 80 && percentage <= 100;

  return (
    <div className="budget-container">
      <h2>💰 תקציב</h2>

      {isNearLimit && (
        <div className="budget-alert warning">
          ⚠️ אזהרה: הגעת ל-{percentage.toFixed(0)}% מהתקציב!
        </div>
      )}

      {isOverBudget && (
        <div className="budget-alert danger">
          🚨 חרגת מהתקציב ב-₪{(spent - (budget?.amount || 0)).toFixed(2)}!
        </div>
      )}

      {budget && (
        <div className="budget-card">
          <div className="budget-header">
            <div className="budget-title">
              תקציב {budget.period === 'monthly' ? 'חודשי' : 'שבועי'}
            </div>
            {!isEditing && (
              <button
                className="edit-budget-button"
                onClick={() => setIsEditing(true)}
              >
                ✏️ ערוך
              </button>
            )}
          </div>

          {isEditing ? (
            <div className="budget-edit-form">
              <div className="form-row">
                <label>סכום (₪)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="budget-input"
                  dir="ltr"
                />
              </div>

              <div className="form-row">
                <label>תקופה</label>
                <select
                  value={newPeriod}
                  onChange={(e) => setNewPeriod(e.target.value as 'weekly' | 'monthly')}
                  className="budget-select"
                >
                  <option value="weekly">שבועי</option>
                  <option value="monthly">חודשי</option>
                </select>
              </div>

              <div className="edit-buttons">
                <button className="save-button" onClick={updateBudget}>
                  שמור
                </button>
                <button
                  className="cancel-edit-button"
                  onClick={() => {
                    setIsEditing(false);
                    setNewAmount(budget.amount.toString());
                    setNewPeriod(budget.period);
                  }}
                >
                  ביטול
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="budget-amounts">
                <div className="amount-item">
                  <div className="amount-label">הוצאות</div>
                  <div className="amount-value spent">₪{spent.toFixed(2)}</div>
                </div>
                <div className="amount-divider">/</div>
                <div className="amount-item">
                  <div className="amount-label">תקציב</div>
                  <div className="amount-value total">₪{budget.amount.toFixed(2)}</div>
                </div>
              </div>

              <div className="progress-bar-container">
                <div
                  className={`progress-bar ${isOverBudget ? 'over' : isNearLimit ? 'warning' : ''}`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>

              <div className="percentage-text">
                {percentage.toFixed(1)}% מהתקציב
              </div>

              <div className="remaining-budget">
                {isOverBudget ? (
                  <span className="over-budget">
                    חרגת מהתקציב: ₪{(spent - budget.amount).toFixed(2)}
                  </span>
                ) : (
                  <span className="under-budget">
                    נשאר: ₪{(budget.amount - spent).toFixed(2)}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
