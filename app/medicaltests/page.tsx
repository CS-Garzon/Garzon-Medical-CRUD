import { pool } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export default async function MedicalTestsPage() {
  // 1. Fetch data for the Table (The JOIN query)
  const query = `
    SELECT mt.id, mt.name, tc.name AS category, u.name AS unit, mt.normalmin, mt.normalmax
    FROM medicaltests mt
    JOIN testcategories tc ON mt.idcategory = tc.id
    JOIN uom u ON mt.iduom = u.id
    ORDER BY mt.id ASC;
  `;
  const { rows: tests } = await pool.query(query);

  // 2. Fetch data for the Dropdowns
  const { rows: categories } = await pool.query('SELECT id, name FROM testcategories');
  const { rows: uoms } = await pool.query('SELECT id, name FROM uom');

  // 3. Server Actions for CRUD
  async function createTest(formData: FormData) {
    "use server";
    const name = formData.get('name');
    const idcategory = formData.get('idcategory');
    const iduom = formData.get('iduom');
    const normalmin = formData.get('normalmin');
    const normalmax = formData.get('normalmax');

    await pool.query(
      'INSERT INTO medicaltests (name, idcategory, iduom, normalmin, normalmax) VALUES ($1, $2, $3, $4, $5)',
      [name, idcategory, iduom, normalmin, normalmax]
    );
    revalidatePath('/medicaltests'); // Refreshes the page instantly
  }

  async function deleteTest(formData: FormData) {
    "use server";
    const id = formData.get('id');
    await pool.query('DELETE FROM medicaltests WHERE id = $1', [id]);
    revalidatePath('/medicaltests');
  }

  return (
    <div className="p-8 max-w-6xl mx-auto text-white min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Manage Medical Tests</h1>
      
      {/* CREATE FORM */}
      <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 mb-8 shadow-lg">
        <h2 className="text-xl font-semibold mb-4 text-blue-400">Add New Test</h2>
        <form action={createTest} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
          <div className="col-span-2">
            <label className="block text-sm text-gray-400 mb-1">Test Name</label>
            <input type="text" name="name" required className="w-full bg-black border border-gray-700 rounded p-2 text-white" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Category</label>
            <select name="idcategory" required className="w-full bg-black border border-gray-700 rounded p-2 text-white">
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Unit (UOM)</label>
            <select name="iduom" required className="w-full bg-black border border-gray-700 rounded p-2 text-white">
              {uoms.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Min / Max</label>
            <div className="flex gap-2">
              <input type="number" step="0.01" name="normalmin" placeholder="Min" required className="w-full bg-black border border-gray-700 rounded p-2 text-white" />
              <input type="number" step="0.01" name="normalmax" placeholder="Max" required className="w-full bg-black border border-gray-700 rounded p-2 text-white" />
            </div>
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded transition-colors">
            Add
          </button>
        </form>
      </div>

      {/* READ & DELETE TABLE */}
      <div className="overflow-hidden rounded-lg shadow-lg border border-gray-800">
        <table className="min-w-full bg-black">
          <thead className="bg-gray-900">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Test Name</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Category</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Unit</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Normal Range</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {tests.map((test) => (
              <tr key={test.id} className="hover:bg-gray-900 transition-colors">
                <td className="px-6 py-4 font-medium text-blue-400">{test.name}</td>
                <td className="px-6 py-4 text-gray-400">{test.category}</td>
                <td className="px-6 py-4 text-gray-400">{test.unit}</td>
                <td className="px-6 py-4 text-gray-400">{test.normalmin} - {test.normalmax}</td>
                <td className="px-6 py-4 text-right">
                  <form action={deleteTest}>
                    <input type="hidden" name="id" value={test.id} />
                    <button type="submit" className="text-red-500 hover:text-red-400 font-semibold text-sm">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}