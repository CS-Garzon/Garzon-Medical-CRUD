import { pool } from '@/lib/db'; 

export default async function MedicalTestsPage() {
  const query = `
    SELECT mt.name, tc.name AS category, u.name AS unit, mt.normalmin, mt.normalmax
    FROM medicaltests mt
    JOIN testcategories tc ON mt.idcategory = tc.id
    JOIN uom u ON mt.iduom = u.id;
  `;
  
  const { rows } = await pool.query(query);

  return (
    <div className="p-8 max-w-6xl mx-auto text-white min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Medical Tests Database</h1>
      
      <div className="overflow-hidden rounded-lg shadow-lg border border-gray-800">
        <table className="min-w-full bg-black">
          <thead className="bg-gray-900">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 border-b border-gray-800">Test Name</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 border-b border-gray-800">Category</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 border-b border-gray-800">Unit (UOM)</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 border-b border-gray-800">Normal Min</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 border-b border-gray-800">Normal Max</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {rows.map((test, index) => (
              <tr key={index} className="hover:bg-gray-900 transition-colors">
                <td className="px-6 py-4 font-medium text-blue-400">{test.name}</td>
                <td className="px-6 py-4 text-gray-400">{test.category}</td>
                <td className="px-6 py-4 text-gray-400">{test.unit}</td>
                <td className="px-6 py-4 text-gray-400">{test.normalmin}</td>
                <td className="px-6 py-4 text-gray-400">{test.normalmax}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}