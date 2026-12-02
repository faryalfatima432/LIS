
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  ClipboardList,
  Receipt,
  CalendarDays,
  FlaskConical,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

const orderStatusStyles = {
  Pending: "bg-yellow-100 text-yellow-800",
  "In Progress": "bg-blue-100 text-blue-800",
  Completed: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

const paymentStatusStyles = {
  Unpaid: "bg-red-100 text-red-800",
  "Partially Paid": "bg-yellow-100 text-yellow-800",
  Paid: "bg-green-100 text-green-800",
  Refunded: "bg-gray-100 text-gray-700",
};

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    try {
      setLoading(true);

      const response = await api.get(`/orders/${id}`);

      setOrder(response.data.order);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load order details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const formatAmount = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <h2 className="font-semibold text-gray-800">
          Order not found
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          This order could not be loaded.
        </p>
        <button
          onClick={() => navigate("/orders")}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          Back to Orders
        </button>
      </div>
    );
  }

  const remainingBalance = Math.max(
    0,
    Number(order.totalAmount || 0) - Number(order.amountPaid || 0)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            onClick={() => navigate("/orders")}
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Orders
          </button>

          <h1 className="text-2xl font-bold text-gray-800">
            Order Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Order: {order.orderNumber}
          </p>
        </div>

        <button
          onClick={fetchOrder}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Order overview */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-gray-500">Order Number</p>
            <h2 className="mt-1 text-xl font-bold text-blue-700">
              {order.orderNumber}
            </h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
              <CalendarDays size={16} />
              {formatDate(order.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                orderStatusStyles[order.orderStatus] ||
                "bg-gray-100 text-gray-700"
              }`}
            >
              {order.orderStatus}
            </span>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                paymentStatusStyles[order.paymentStatus] ||
                "bg-gray-100 text-gray-700"
              }`}
            >
              {order.paymentStatus}
            </span>
          </div>
        </div>
      </section>

      {/* Patient details */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <UserRound size={21} />
          </div>

          <h2 className="font-semibold text-gray-800">
            Patient Information
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-gray-500">Patient Name</p>
            <p className="mt-1 font-medium text-gray-800">
              {order.patient?.fullName || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Patient ID</p>
            <p className="mt-1 font-medium text-gray-800">
              {order.patient?.patientId || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Phone Number</p>
            <p className="mt-1 font-medium text-gray-800">
              {order.patient?.phone || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Gender</p>
            <p className="mt-1 font-medium text-gray-800">
              {order.patient?.gender || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Order Created By</p>
            <p className="mt-1 font-medium text-gray-800">
              {order.createdBy?.fullName || "—"}
            </p>
          </div>
        </div>
      </section>

      {/* Ordered tests */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-gray-200 p-5">
          <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
            <FlaskConical size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-800">
              Ordered Laboratory Tests
            </h2>
            <p className="text-sm text-gray-500">
              {order.items?.length || 0} test(s) in this order
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-3">Test Code</th>
                <th className="px-5 py-3">Test Name</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Specimen</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Test Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {order.items?.map((item) => (
                <tr key={item._id}>
                  <td className="px-5 py-4 font-medium text-blue-700">
                    {item.testCode}
                  </td>

                  <td className="px-5 py-4 font-medium text-gray-800">
                    {item.testName}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {item.category}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {item.specimen}
                  </td>

                  <td className="px-5 py-4 font-medium text-gray-800">
                    {formatAmount(item.price)}
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-800">
                      {item.itemStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Billing details */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-green-50 p-2 text-green-600">
            <Receipt size={21} />
          </div>

          <h2 className="font-semibold text-gray-800">
            Billing Information
          </h2>
        </div>

        <div className="ml-auto max-w-md space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-medium text-gray-800">
              {formatAmount(order.subtotal)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Discount</span>
            <span className="font-medium text-red-600">
              - {formatAmount(order.discount)}
            </span>
          </div>

          <div className="flex justify-between border-t border-gray-200 pt-3">
            <span className="font-semibold text-gray-800">
              Total Amount
            </span>
            <span className="text-lg font-bold text-blue-700">
              {formatAmount(order.totalAmount)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Amount Paid</span>
            <span className="font-medium text-green-700">
              {formatAmount(order.amountPaid)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Remaining Balance</span>
            <span className="font-semibold text-red-600">
              {formatAmount(remainingBalance)}
            </span>
          </div>

          <div className="flex justify-between border-t border-gray-200 pt-3">
            <span className="text-gray-500">Payment Method</span>
            <span className="font-medium text-gray-800">
              {order.paymentMethod}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Payment Status</span>
            <span className="font-medium text-gray-800">
              {order.paymentStatus}
            </span>
          </div>
        </div>
      </section>

      {/* Notes */}
      {order.notes && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-2 font-semibold text-gray-800">
            Order Notes
          </h2>
          <p className="whitespace-pre-wrap text-sm text-gray-600">
            {order.notes}
          </p>
        </section>
      )}

      <div className="flex justify-end">
        <button
          onClick={() => navigate("/orders")}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Back to Orders
        </button>
      </div>
    </div>
  );
}

export default OrderDetails;
