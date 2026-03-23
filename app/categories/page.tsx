import { pool } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import Link from 'next/link';

export default async function CategoriesPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ edit?: string }> 
}) {
  const resolvedParams = await searchParams;
  const editId = resolvedParams.edit;

  const { rows: categories } = await pool.query('SELECT * FROM testcategories ORDER BY id ASC');

  // --- SERVER ACTIONS ---
  async function createCategory(formData: FormData) {
    "use server";
    await pool.query('INSERT INTO testcategories (name, description) VALUES ($1, $2)', [
      formData.get('name'), formData.get('description')
    ]);
    revalidatePath('/categories');
  }

  async function updateCategory(formData: FormData) {
    "use server";
    await pool.query('UPDATE testcategories SET name = $1, description = $2 WHERE id = $3', [
      formData.get('name'), formData.get('description'), formData.get('id')
    ]);
    revalidatePath('/categories');
  }

  async function deleteCategory(formData: FormData) {
    "use server";
    await pool.query('DELETE FROM testcategories WHERE id = $1', [formData.get('id')]);
    revalidatePath('/categories');
  }

  return (
    <div className="p-8 max-w-4xl mx-auto text-white min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-green-400">Manage Test Categories</h1>
      
      {/* CREATE FORM (Hidden when editing) */}
      {!editId && (
        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 mb-8 shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-green-400">Add New Category</h2>
          <form action={createCategory} className="flex gap-4 items-end">
            <div className="flex-1">
              <input type="text" name="name" placeholder="Acronym (e.g. CBC)" required className="w-full bg-black border border-gray-700 rounded p-2 text-white focus:border-green-500 outline-none" />
            </div>
            <div className="flex-2 w-1/2">
              <input type="text" name="description" placeholder="Full Description" required className="w-full bg-black border border-gray-700 rounded p-2 text-white focus:border-green-500 outline-none" />
            </div>
            <button type="submit" className="bg-green-600 hover:bg-green-500 px-6 py-2 rounded font-bold transition-colors">Add</button>
          </form>
        </div>
      )}

      {/* LIST & EDIT/DELETE */}
      <ul className="space-y-3">
        {categories.map((cat) => (
          <li key={cat.id} className="p-4 bg-gray-900 border border-gray-800 rounded shadow transition-all">
            {editId === cat.id.toString() ? (
              <form action={updateCategory} className="flex gap-4 items-center">
                <input type="hidden" name="id" value={cat.id} />
                <input type="text" name="name" defaultValue={cat.name} className="bg-black border border-green-500 rounded p-1 text-white w-24" />
                <input type="text" name="description" defaultValue={cat.description} className="flex-1 bg-black border border-green-500 rounded p-1 text-white" />
                <button type="submit" className="text-green-400 font-bold px-2 hover:text-green-300">Save</button>
                <Link href="/categories" className="text-gray-500 px-2 hover:text-gray-400">Cancel</Link>
              </form>
            ) : (
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-bold text-lg text-green-400 min-w-[100px] inline-block">{cat.name}</span> 
                  <span className="text-gray-300 ml-4">{cat.description}</span>
                </div>
                <div className="flex gap-4">
                  <Link href={`/categories?edit=${cat.id}`} className="text-blue-400 hover:text-blue-300 text-sm font-medium">Edit</Link>
                  <form action={deleteCategory}>
                    <input type="hidden" name="id" value={cat.id} />
                    <button type="submit" className="text-red-500 hover:text-red-400 text-sm font-medium">Delete</button>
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