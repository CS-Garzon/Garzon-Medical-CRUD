import { pool } from '@/lib/db';

export default async function CategoriesPage() {
  const { rows } = await pool.query('SELECT * FROM testcategories ORDER BY id ASC');

  return (
    <div className="p-8 max-w-4xl mx-auto text-white">
      <h1 className="text-3xl font-bold mb-6">Test Categories</h1>
      <ul className="space-y-3">
        {rows.map((cat) => (
          <li key={cat.id} className="p-4 bg-gray-800 border border-gray-700 rounded shadow-md flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="font-bold text-lg text-green-400 min-w-[100px]">{cat.name}</span> 
            <span className="text-gray-300">{cat.description}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}