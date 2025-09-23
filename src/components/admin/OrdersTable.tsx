"use client";

import { Order } from "@/types/admin"; // create a types.ts if needed

export default function OrdersTable({
  data,
  loading,
  onChange,
  onDelete,
}: {
  data: Order[];
  loading: boolean;
  onChange: (id: string, update: Partial<Order>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Orders</h2>
      <div className="overflow-auto border rounded-lg">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Order ID</th>
              <th className="border p-2">User</th>
              <th className="border p-2">Template</th>
              <th className="border p-2">Amount</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Notes</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="p-4 text-center" colSpan={7}>
                  Loading...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td className="p-4 text-center" colSpan={7}>
                  No orders
                </td>
              </tr>
            ) : (
              data.map((o) => (
                <tr key={o._id}>
                  <td className="border p-2">{o._id}</td>
                  <td className="border p-2">{o.userName || o.userEmail}</td>
                  <td className="border p-2">{o.templateTitle || o.templateId}</td>
                  <td className="border p-2">₹{o.amount} {o.currency}</td>
                  <td className="border p-2">
                    <select
                      value={o.status}
                      onChange={(e) => onChange(o._id, { status: e.target.value as Order["status"] })}
                      className="border rounded px-2 py-1"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="border p-2">
                    <input
                      defaultValue={o.notes || ""}
                      onBlur={(e) => onChange(o._id, { notes: e.target.value })}
                      className="border rounded px-2 py-1 w-48"
                    />
                  </td>
                  <td className="border p-2">
                    <button
                      onClick={() => onDelete(o._id)}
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
