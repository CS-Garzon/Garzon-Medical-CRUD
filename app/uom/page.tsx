import { pool } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export default async function UOMPage() {
  const { rows: uoms } = await pool.query('SELECT * FROM uom ORDER BY id ASC');

  async function createUOM(formData: FormData) {
    "use server";
    const name = formData.get('name');
    const description = formData.get('description');
    await pool.query('INSERT INTO uom (name, description) VALUES ($1, $2)', [name, description]);
    revalidatePath('/uom');
  }

  async function deleteUOM(formData: FormData) {
    "use server";
    const id = formData.get('id');
    await pool.query('DELETE FROM uom WHERE id = $1', [id]);
    revalidatePath('/uom');
  }

  return (
    <div className="p-8 max-w-4xl mx-auto text-white min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Manage Units of Measure (UOM)</h1>
      
      {/* CREATE FORM */}
      <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 mb-8 shadow-lg">
        <h2 className="text-xl font-semibold mb-4 text-purple-400">Add New Unit</h2>
        <form action={createUOM} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm text-gray-400 mb-1">Unit Name (e.g. mg/dL)</label>
            <input type="text" name="name" required className="w-full bg-black border border-gray-700 rounded p-2 text-white" />
          </div>
          <div className="flex-2 w-1/2">
            <label className="block text-sm text-gray-400 mb-1">Description</label>
            <input type="text" name="description" required className="w-full bg-black border border-gray-700 rounded p-2 text-white" />
          </div>
          <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-6 rounded transition-colors">
            Add
          </button>
        </form>
      </div>

      {/* LIST & DELETE */}
      <ul className="space-y-3">
        {uoms.map((uom) => (
          <li key={uom.id} className="p-4 bg-gray-900 border border-gray-800 rounded shadow flex justify-between items-center">
            <div>
              <span className="font-bold text-lg text-purple-400 min-w-[100px] inline-block">{uom.name}</span> 
              <span className="text-gray-400">{uom.description}</span>
            </div>
            <form action={deleteUOM}>
              <input type="hidden" name="id" value={uom.id} />
              <button type="submit" className="text-red-500 hover:text-red-400 font-semibold text-sm px-3 py-1 border border-red-900 rounded hover:bg-red-900/30 transition-colors">
                Delete
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}