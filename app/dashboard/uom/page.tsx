import { pool } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import Link from 'next/link';

export default async function UOMPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ edit?: string }> 
}) {
  // 1. Unpack Promise
  const resolvedParams = await searchParams;
  const editId = resolvedParams.edit;

  // 2. Fetch Data
  const { rows: uoms } = await pool.query('SELECT * FROM uom ORDER BY id ASC');

  // 3. Server Actions
  async function createUOM(formData: FormData) {
    "use server";
    await pool.query('INSERT INTO uom (name, description) VALUES ($1, $2)', [
      formData.get('name'), formData.get('description')
    ]);
    revalidatePath('/dashboard/uom');
  }

  async function updateUOM(formData: FormData) {
    "use server";
    await pool.query('UPDATE uom SET name = $1, description = $2 WHERE id = $3', [
      formData.get('name'), formData.get('description'), formData.get('id')
    ]);
    revalidatePath('/dashboard/uom');
  }

  async function deleteUOM(formData: FormData) {
    "use server";
    await pool.query('DELETE FROM uom WHERE id = $1', [formData.get('id')]);
    revalidatePath('/dashboard/uom');
  }

  return (
    <div className="max-w-4xl mx-auto text-white">
      {/* HEADER SECTION */}
      <div className="mb-8 border-b border-gray-800 pb-6 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black text-purple-400 tracking-tight uppercase">Units of Measure</h1>
          <p className="text-gray-400 text-sm mt-1 font-medium">Configure measurement standards for medical reporting</p>
        </div>
        <div className="bg-purple-600/10 border border-purple-500/20 px-4 py-2 rounded text-purple-400 text-xs font-mono">
          TABLE: uom
        </div>
      </div>
      
      {/* CREATE FORM */}
      {!editId && (
        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 mb-8 shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-purple-400">Add New Unit</h2>
          <form action={createUOM} className="flex gap-4 items-end">
            <div className="flex-1">
              <input type="text" name="name" placeholder="Unit Name" required className="w-full bg-black border border-gray-700 rounded p-2 text-white focus:border-purple-500 outline-none" />
            </div>
            <div className="flex-2 w-1/2">
              <input type="text" name="description" placeholder="Description" required className="w-full bg-black border border-gray-700 rounded p-2 text-white focus:border-purple-500 outline-none" />
            </div>
            <button type="submit" className="bg-purple-600 hover:bg-purple-500 px-6 py-2 rounded font-bold transition-colors">Add</button>
          </form>
        </div>
      )}

      {/* LIST & EDIT/DELETE */}
      <ul className="space-y-3">
        {uoms.map((uom) => (
          <li key={uom.id} className="p-4 bg-gray-900 border border-gray-800 rounded shadow">
            {editId === uom.id.toString() ? (
              <form action={updateUOM} className="flex gap-4 items-center">
                <input type="hidden" name="id" value={uom.id} />
                <input type="text" name="name" defaultValue={uom.name} className="bg-black border border-blue-500 rounded p-1 text-white w-24" />
                <input type="text" name="description" defaultValue={uom.description} className="flex-1 bg-black border border-blue-500 rounded p-1 text-white" />
                <button type="submit" className="text-green-400 font-bold px-2">Save</button>
                <Link href="/uom" className="text-gray-500 px-2">Cancel</Link>
              </form>
            ) : (
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-bold text-lg text-purple-400 min-w-[100px] inline-block">{uom.name}</span> 
                  <span className="text-gray-400 ml-4">{uom.description}</span>
                </div>
                <div className="flex gap-4">
                  <Link href={`/uom?edit=${uom.id}`} className="text-blue-400 hover:text-blue-300 text-sm">Edit</Link>
                  <form action={deleteUOM}>
                    <input type="hidden" name="id" value={uom.id} />
                    <button type="submit" className="text-red-500 hover:text-red-400 text-sm">Delete</button>
                  </form>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}