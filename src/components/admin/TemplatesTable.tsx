"use client";

import { TemplateDoc } from "@/types//admin";

export default function TemplatesTable({
  data,
  loading,
  onChange,
  onDelete,
}: {
  data: TemplateDoc[];
  loading: boolean;
  onChange: (id: string, update: Partial<TemplateDoc>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Templates</h2>
      <div className="overflow-auto border rounded-lg">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">ID</th>
              <th className="border p-2">Title</th>
              <th className="border p-2">Price</th>
              <th className="border p-2">Category</th>
              <th className="border p-2">Popular</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="p-4 text-center" colSpan={6}>
                  Loading...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td className="p-4 text-center" colSpan={6}>
                  No templates
                </td>
              </tr>
            ) : (
              data.map((t) => (
                <tr key={t._id}>
                  <td className="border p-2">{t._id}</td>
                  <td className="border p-2">
                    <input
                      defaultValue={t.title}
                      onBlur={(e) => onChange(t._id, { title: e.target.value })}
                      className="border rounded px-2 py-1 w-48"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      type="number"
                      defaultValue={t.price || ""}
                      onBlur={(e) => onChange(t._id, { price: e.target.value })}
                      className="border rounded px-2 py-1 w-24"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      defaultValue={t.category || ""}
                      onBlur={(e) => onChange(t._id, { category: e.target.value })}
                      className="border rounded px-2 py-1 w-32"
                    />
                  </td>
                  <td className="border p-2 text-center">
                    <input
                      type="checkbox"
                      defaultChecked={t.popular}
                      onChange={(e) => onChange(t._id, { popular: e.target.checked })}
                    />
                  </td>
                  <td className="border p-2">
                    <button
                      onClick={() => onDelete(t._id)}
                      className="px-3 py-1 bg-red-600 text-white rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
