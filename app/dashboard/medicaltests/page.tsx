import { pool } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import Link from 'next/link';

export default async function MedicalTestsPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const resolvedParams = await searchParams;
  const editId = resolvedParams.edit;

  // 2. Fetch Tests (with JOIN)
  const { rows: tests } = await pool.query(`
    SELECT mt.id, mt.name, mt.idcategory, mt.iduom, tc.name AS category, u.name AS unit, mt.normalmin, mt.normalmax
    FROM medicaltests mt
    JOIN testcategories tc ON mt.idcategory = tc.id
    JOIN uom u ON mt.iduom = u.id
    ORDER BY mt.id ASC;
  `);

  // 3. Fetch Dropdown Data
  const { rows: categories } = await pool.query('SELECT id, name FROM testcategories');
  const { rows: uoms } = await pool.query('SELECT id, name FROM uom');

  // --- SERVER ACTIONS ---
  async function createTest(formData: FormData) {
    "use server";
    await pool.query(
      'INSERT INTO medicaltests (name, idcategory, iduom, normalmin, normalmax) VALUES ($1, $2, $3, $4, $5)',
      [formData.get('name'), formData.get('idcategory'), formData.get('iduom'), formData.get('normalmin'), formData.get('normalmax')]
    );
    revalidatePath('/dashboard/medicaltests');
  }

  async function updateTest(formData: FormData) {
    "use server";
    await pool.query(
      'UPDATE medicaltests SET name = $1, idcategory = $2, iduom = $3, normalmin = $4, normalmax = $5 WHERE id = $6',
      [formData.get('name'), formData.get('idcategory'), formData.get('iduom'), formData.get('normalmin'), formData.get('normalmax'), formData.get('id')]
    );
    revalidatePath('/medicaltests');
  }

  async function deleteTest(formData: FormData) {
    "use server";
    await pool.query('DELETE FROM medicaltests WHERE id = $1', [formData.get('id')]);
    revalidatePath('/medicaltests');
  }

  return (
    <div className="max-w-7xl mx-auto text-white">
      {/* NEW HEADER SECTION */}
      <div className="mb-8 border-b border-gray-800 pb-6 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black text-blue-400 tracking-tight uppercase">Medical Tests</h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">Management and relational database overview</p>
        </div>
        <div className="bg-blue-600/10 border border-blue-500/20 px-4 py-2 rounded text-blue-400 text-xs font-mono">
          TABLE: medicaltests
        </div>
      </div>
      
      {/* CREATE FORM */}
      {!editId && (
        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 mb-8 shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-blue-400">Add New Medical Test</h2>
          <form action={createTest} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
            <div className="col-span-2">
              <input type="text" name="name" placeholder="Test Name" required className="w-full bg-black border border-gray-700 rounded p-2 text-white focus:border-blue-500 outline-none" />
            </div>
            <select name="idcategory" required className="bg-black border border-gray-700 rounded p-2 text-white focus:border-blue-500 outline-none">
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select name="iduom" required className="bg-black border border-gray-700 rounded p-2 text-white focus:border-blue-500 outline-none">
              {uoms.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <div className="flex gap-2">
              <input type="number" step="0.01" name="normalmin" placeholder="Min" required className="w-1/2 bg-black border border-gray-700 rounded p-2 text-white focus:border-blue-500 outline-none" />
              <input type="number" step="0.01" name="normalmax" placeholder="Max" required className="w-1/2 bg-black border border-gray-700 rounded p-2 text-white focus:border-blue-500 outline-none" />
            </div>
            <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded transition-colors">Add Test</button>
          </form>
        </div>
      )}

      {/* TABLE */}
      <div className="overflow-hidden rounded-lg shadow-xl border border-gray-800">
        <table className="min-w-full bg-black">
          <thead className="bg-gray-900 text-gray-400 uppercase text-xs font-bold">
            <tr>
              <th className="px-6 py-4 text-left">Test Name</th>
              <th className="px-6 py-4 text-left">Category</th>
              <th className="px-6 py-4 text-left">Unit</th>
              <th className="px-6 py-4 text-left">Range (Min-Max)</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {tests.map((test) => (
              <tr key={test.id} className="hover:bg-gray-900/50">
                {editId === test.id.toString() ? (
                  <td colSpan={5} className="p-4">
                    <form action={updateTest} className="grid grid-cols-6 gap-4 items-center">
                      <input type="hidden" name="id" value={test.id} />
                      <input type="text" name="name" defaultValue={test.name} className="col-span-2 bg-black border border-blue-500 rounded p-2 text-white" />
                      <select name="idcategory" defaultValue={test.idcategory} className="bg-black border border-blue-500 rounded p-2 text-white">
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                      <select name="iduom" defaultValue={test.iduom} className="bg-black border border-blue-500 rounded p-2 text-white">
                        {uoms.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                      </select>
                      <div className="flex gap-1">
                        <input type="number" step="0.01" name="normalmin" defaultValue={test.normalmin} className="w-1/2 bg-black border border-blue-500 rounded p-1 text-white text-sm" />
                        <input type="number" step="0.01" name="normalmax" defaultValue={test.normalmax} className="w-1/2 bg-black border border-blue-500 rounded p-1 text-white text-sm" />
                      </div>
                      <div className="flex justify-end gap-3">
                        <button type="submit" className="text-green-400 font-bold hover:text-green-300">Save</button>
                        <Link href="/medicaltests" className="text-gray-500 hover:text-gray-400">Cancel</Link>
                      </div>
                    </form>
                  </td>
                ) : (
                  <>
                    <td className="px-6 py-4 font-medium text-blue-400">{test.name}</td>
                    <td className="px-6 py-4 text-gray-300">{test.category}</td>
                    <td className="px-6 py-4 text-gray-300">{test.unit}</td>
                    <td className="px-6 py-4 text-gray-400">{test.normalmin} - {test.normalmax}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-4">
                        <Link href={`/medicaltests?edit=${test.id}`} className="text-blue-500 hover:text-blue-400 font-medium">Edit</Link>
                        <form action={deleteTest}>
                          <input type="hidden" name="id" value={test.id} />
                          <button type="submit" className="text-red-500 hover:text-red-400 font-medium">Delete</button>
                        </form>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}