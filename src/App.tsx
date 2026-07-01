import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import AddExpense from './components/AddExpense';
import ExpenseList from './components/ExpenseList';
import MonthlySummary from './components/MonthlySummary';
import CategoryManager from './components/CategoryManager';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/add" replace />} />
        <Route path="add" element={<AddExpense />} />
        <Route path="list" element={<ExpenseList />} />
        <Route path="summary" element={<MonthlySummary />} />
        <Route path="categories" element={<CategoryManager />} />
      </Route>
    </Routes>
  );
}

export default App;
