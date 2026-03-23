import { pool } from '@/lib/db';

export default async function UOMPage() {
  const { rows } = await pool.query('SELECT * FROM uom ORDER BY id ASC');

  return (
    <div className="p-8 max-w-4xl mx-auto text-white">
      <h1 className="text-3xl font-bold mb-6">Units of Measure (UOM)</h1>
      <ul className="space-y-3">
        {rows.map((uom) => (
          <li key={uom.id} className="p-4 bg-gray-800 border border-gray-700 rounded shadow-md flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="font-bold text-lg text-blue-400 min-w-[100px]">{uom.name}</span> 
            <span className="text-gray-300">{uom.description}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}