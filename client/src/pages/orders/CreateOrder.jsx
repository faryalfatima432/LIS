
// import { useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   ArrowLeft,
//   Search,
//   UserRound,
//   FlaskConical,
//   Trash2,
//   Receipt,
//   Save,
// } from "lucide-react";
// import toast from "react-hot-toast";
// import api from "../../services/api";

// function CreateOrder() {
//   const navigate = useNavigate();

//   const [patients, setPatients] = useState([]);
//   const [tests, setTests] = useState([]);

//   const [patientSearch, setPatientSearch] = useState("");
//   const [testSearch, setTestSearch] = useState("");

//   const [selectedPatient, setSelectedPatient] = useState(null);
//   const [selectedTests, setSelectedTests] = useState([]);

//   const [discount, setDiscount] = useState("0");
//   const [amountPaid, setAmountPaid] = useState("0");
//   const [paymentMethod, setPaymentMethod] = useState("Cash");
//   const [notes, setNotes] = useState("");

//   const [loadingPatients, setLoadingPatients] = useState(false);
//   const [loadingTests, setLoadingTests] = useState(false);
//   const [submitting, setSubmitting] = useState(false);

//   // Load patients from the backend
//   useEffect(() => {
//     const timer = setTimeout(async () => {
//       try {
//         setLoadingPatients(true);

//         const response = await api.get("/patients", {
//           params: {
//             search: patientSearch,
//             page: 1,
//             limit: 20,
//           },
//         });

//         setPatients(response.data.patients || []);
//       } catch (error) {
//         toast.error(
//           error.response?.data?.message || "Unable to load patients."
//         );
//       } finally {
//         setLoadingPatients(false);
//       }
//     }, 300);

//     return () => clearTimeout(timer);
//   }, [patientSearch]);

//   // Load active tests from the test catalog
//   useEffect(() => {
//     const timer = setTimeout(async () => {
//       try {
//         setLoadingTests(true);

//         const response = await api.get("/tests", {
//           params: {
//             search: testSearch,
//             status: "active",
//             page: 1,
//             limit: 100,
//           },
//         });

//         setTests(response.data.tests || []);
//       } catch (error) {
//         toast.error(
//           error.response?.data?.message || "Unable to load tests."
//         );
//       } finally {
//         setLoadingTests(false);
//       }
//     }, 300);

//     return () => clearTimeout(timer);
//   }, [testSearch]);

//   // Calculate billing from selected test prices
//   const subtotal = useMemo(() => {
//     return selectedTests.reduce(
//       (sum, test) => sum + Number(test.price || 0),
//       0
//     );
//   }, [selectedTests]);

//   const discountValue = Math.max(0, Number(discount) || 0);
//   const totalAmount = Math.max(0, subtotal - discountValue);
//   const paidValue = Math.max(0, Number(amountPaid) || 0);
//   const remainingBalance = Math.max(0, totalAmount - paidValue);

//   const toggleTest = (test) => {
//     const alreadySelected = selectedTests.some(
//       (item) => item._id === test._id
//     );

//     if (alreadySelected) {
//       setSelectedTests((current) =>
//         current.filter((item) => item._id !== test._id)
//       );
//     } else {
//       setSelectedTests((current) => [...current, test]);
//     }
//   };

//   const removeTest = (testId) => {
//     setSelectedTests((current) =>
//       current.filter((test) => test._id !== testId)
//     );
//   };

//   const formatAmount = (amount) =>
//     `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     if (!selectedPatient) {
//       toast.error("Please select a patient.");
//       return;
//     }

//     if (selectedTests.length === 0) {
//       toast.error("Please select at least one laboratory test.");
//       return;
//     }

//     if (!Number.isFinite(Number(discount)) || discountValue > subtotal) {
//       toast.error("Discount cannot exceed the subtotal.");
//       return;
//     }

//     if (!Number.isFinite(Number(amountPaid)) || paidValue > totalAmount) {
//       toast.error("Amount paid cannot exceed the total amount.");
//       return;
//     }

//     try {
//       setSubmitting(true);

//       const orderData = {
//         patientId: selectedPatient._id,
//         testIds: selectedTests.map((test) => test._id),
//         discount: discountValue,
//         amountPaid: paidValue,
//         paymentMethod,
//         notes: notes.trim(),
//       };

//       const response = await api.post("/orders", orderData);

//       toast.success("Test order created successfully!");

//       const newOrderId = response.data.order?._id;

//       if (newOrderId) {
//         navigate(`/orders/${newOrderId}`);
//       } else {
//         navigate("/orders");
//       }
//     } catch (error) {
//       toast.error(
//         error.response?.data?.message || "Unable to create test order."
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <button
//             type="button"
//             onClick={() => navigate("/orders")}
//             className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
//           >
//             <ArrowLeft size={17} />
//             Back to Orders
//           </button>

//           <h1 className="text-2xl font-bold text-gray-800">
//             Create Test Order
//           </h1>

//           <p className="mt-1 text-sm text-gray-500">
//             Select a patient, add tests, and record payment.
//           </p>
//         </div>
//       </div>

//       <form onSubmit={handleSubmit} className="space-y-6">
//         {/* Patient selection */}
//         <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
//           <div className="mb-5 flex items-center gap-3">
//             <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
//               <UserRound size={21} />
//             </div>

//             <div>
//               <h2 className="font-semibold text-gray-800">
//                 Patient Information
//               </h2>
//               <p className="text-sm text-gray-500">
//                 Search and select a registered patient.
//               </p>
//             </div>
//           </div>

//           {selectedPatient ? (
//             <div className="flex flex-col justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center">
//               <div>
//                 <p className="font-semibold text-gray-800">
//                   {selectedPatient.fullName}
//                 </p>

//                 <p className="mt-1 text-sm text-gray-600">
//                   Patient ID: {selectedPatient.patientId}
//                 </p>

//                 <p className="text-sm text-gray-600">
//                   Phone: {selectedPatient.phone}
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setSelectedPatient(null)}
//                 className="text-sm font-medium text-blue-700 hover:underline"
//               >
//                 Change Patient
//               </button>
//             </div>
//           ) : (
//             <>
//               <div className="relative">
//                 <Search
//                   size={18}
//                   className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//                 />

//                 <input
//                   type="text"
//                   value={patientSearch}
//                   onChange={(event) => setPatientSearch(event.target.value)}
//                   placeholder="Search patient name, ID, or phone..."
//                   className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                 />
//               </div>

//               <div className="mt-3 max-h-64 overflow-y-auto rounded-lg border border-gray-200">
//                 {loadingPatients ? (
//                   <p className="p-4 text-center text-sm text-gray-500">
//                     Loading patients...
//                   </p>
//                 ) : patients.length === 0 ? (
//                   <p className="p-4 text-center text-sm text-gray-500">
//                     No patients found. Register the patient first.
//                   </p>
//                 ) : (
//                   patients.map((patient) => (
//                     <button
//                       type="button"
//                       key={patient._id}
//                       onClick={() => setSelectedPatient(patient)}
//                       className="flex w-full items-center justify-between border-b border-gray-100 px-4 py-3 text-left last:border-0 hover:bg-blue-50"
//                     >
//                       <div>
//                         <p className="font-medium text-gray-800">
//                           {patient.fullName}
//                         </p>
//                         <p className="text-xs text-gray-500">
//                           {patient.patientId} · {patient.phone}
//                         </p>
//                       </div>

//                       <span className="text-xs font-medium text-blue-600">
//                         Select
//                       </span>
//                     </button>
//                   ))
//                 )}
//               </div>
//             </>
//           )}
//         </section>

//         {/* Test selection */}
//         <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
//           <div className="mb-5 flex items-center gap-3">
//             <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
//               <FlaskConical size={21} />
//             </div>

//             <div>
//               <h2 className="font-semibold text-gray-800">
//                 Laboratory Tests
//               </h2>
//               <p className="text-sm text-gray-500">
//                 Select one or more tests for this patient.
//               </p>
//             </div>
//           </div>

//           <div className="relative mb-4">
//             <Search
//               size={18}
//               className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//             />

//             <input
//               type="text"
//               value={testSearch}
//               onChange={(event) => setTestSearch(event.target.value)}
//               placeholder="Search test name or code..."
//               className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//             />
//           </div>

//           <div className="max-h-80 overflow-y-auto rounded-lg border border-gray-200">
//             {loadingTests ? (
//               <p className="p-4 text-center text-sm text-gray-500">
//                 Loading tests...
//               </p>
//             ) : tests.length === 0 ? (
//               <p className="p-4 text-center text-sm text-gray-500">
//                 No active tests found. Add tests in Test Management first.
//               </p>
//             ) : (
//               tests.map((test) => {
//                 const isSelected = selectedTests.some(
//                   (item) => item._id === test._id
//                 );

//                 return (
//                   <label
//                     key={test._id}
//                     className="flex cursor-pointer items-center justify-between gap-3 border-b border-gray-100 px-4 py-3 last:border-0 hover:bg-gray-50"
//                   >
//                     <div className="flex min-w-0 items-center gap-3">
//                       <input
//                         type="checkbox"
//                         checked={isSelected}
//                         onChange={() => toggleTest(test)}
//                         className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
//                       />

//                       <div className="min-w-0">
//                         <p className="font-medium text-gray-800">
//                           {test.testName}
//                         </p>
//                         <p className="text-xs text-gray-500">
//                           {test.testCode} · {test.category} · {test.specimen}
//                         </p>
//                       </div>
//                     </div>

//                     <span className="whitespace-nowrap text-sm font-semibold text-gray-700">
//                       {formatAmount(test.price)}
//                     </span>
//                   </label>
//                 );
//               })
//             )}
//           </div>

//           <div className="mt-4 flex items-center justify-between text-sm">
//             <span className="text-gray-500">
//               Selected tests: {selectedTests.length}
//             </span>
//             <span className="font-semibold text-gray-800">
//               {formatAmount(subtotal)}
//             </span>
//           </div>

//           {/* Selected tests */}
//           {selectedTests.length > 0 && (
//             <div className="mt-5">
//               <h3 className="mb-3 text-sm font-semibold text-gray-700">
//                 Selected Tests
//               </h3>

//               <div className="space-y-2">
//                 {selectedTests.map((test) => (
//                   <div
//                     key={test._id}
//                     className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 px-3 py-3"
//                   >
//                     <div>
//                       <p className="text-sm font-medium text-gray-800">
//                         {test.testName}
//                       </p>
//                       <p className="text-xs text-gray-500">
//                         {test.testCode}
//                       </p>
//                     </div>

//                     <div className="flex items-center gap-3">
//                       <span className="text-sm font-medium text-gray-700">
//                         {formatAmount(test.price)}
//                       </span>

//                       <button
//                         type="button"
//                         onClick={() => removeTest(test._id)}
//                         className="rounded p-1.5 text-red-500 hover:bg-red-50"
//                         title="Remove test"
//                       >
//                         <Trash2 size={17} />
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </section>

//         {/* Billing */}
//         <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
//           <div className="mb-5 flex items-center gap-3">
//             <div className="rounded-lg bg-green-50 p-2 text-green-600">
//               <Receipt size={21} />
//             </div>

//             <div>
//               <h2 className="font-semibold text-gray-800">
//                 Billing & Payment
//               </h2>
//               <p className="text-sm text-gray-500">
//                 Review the bill and record the payment received.
//               </p>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
//             <div>
//               <label className="mb-2 block text-sm font-medium text-gray-700">
//                 Discount (Rs.)
//               </label>

//               <input
//                 type="number"
//                 min="0"
//                 max={subtotal}
//                 step="0.01"
//                 value={discount}
//                 onChange={(event) => setDiscount(event.target.value)}
//                 className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="mb-2 block text-sm font-medium text-gray-700">
//                 Amount Paid (Rs.)
//               </label>

//               <input
//                 type="number"
//                 min="0"
//                 max={totalAmount}
//                 step="0.01"
//                 value={amountPaid}
//                 onChange={(event) => setAmountPaid(event.target.value)}
//                 className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
//               />
//             </div>

//             <div>
//               <label className="mb-2 block text-sm font-medium text-gray-700">
//                 Payment Method
//               </label>

//               <select
//                 value={paymentMethod}
//                 onChange={(event) => setPaymentMethod(event.target.value)}
//                 className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
//               >
//                 <option value="Cash">Cash</option>
//                 <option value="Card">Card</option>
//                 <option value="Bank Transfer">Bank Transfer</option>
//                 <option value="Online">Online</option>
//                 <option value="Other">Other</option>
//               </select>
//             </div>

//             <div>
//               <label className="mb-2 block text-sm font-medium text-gray-700">
//                 Remaining Balance
//               </label>

//               <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 font-semibold text-gray-800">
//                 {formatAmount(remainingBalance)}
//               </div>
//             </div>
//           </div>

//           <div className="mt-5">
//             <label className="mb-2 block text-sm font-medium text-gray-700">
//               Order Notes (Optional)
//             </label>

//             <textarea
//               rows="3"
//               value={notes}
//               onChange={(event) => setNotes(event.target.value)}
//               placeholder="Enter any additional information..."
//               className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
//             />
//           </div>

//           {/* Bill summary */}
//           <div className="mt-6 rounded-lg bg-gray-50 p-4">
//             <h3 className="mb-3 font-semibold text-gray-800">
//               Order Summary
//             </h3>

//             <div className="space-y-2 text-sm">
//               <div className="flex justify-between">
//                 <span className="text-gray-500">Subtotal</span>
//                 <span className="font-medium">{formatAmount(subtotal)}</span>
//               </div>

//               <div className="flex justify-between">
//                 <span className="text-gray-500">Discount</span>
//                 <span className="font-medium text-red-600">
//                   - {formatAmount(discountValue)}
//                 </span>
//               </div>

//               <div className="flex justify-between border-t border-gray-200 pt-3">
//                 <span className="font-semibold text-gray-800">
//                   Total Amount
//                 </span>
//                 <span className="text-lg font-bold text-blue-700">
//                   {formatAmount(totalAmount)}
//                 </span>
//               </div>

//               <div className="flex justify-between">
//                 <span className="text-gray-500">Amount Paid</span>
//                 <span className="font-medium text-green-700">
//                   {formatAmount(paidValue)}
//                 </span>
//               </div>

//               <div className="flex justify-between">
//                 <span className="text-gray-500">Remaining Balance</span>
//                 <span className="font-semibold text-red-600">
//                   {formatAmount(remainingBalance)}
//                 </span>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* Actions */}
//         <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
//           <button
//             type="button"
//             onClick={() => navigate("/orders")}
//             disabled={submitting}
//             className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
//           >
//             Cancel
//           </button>

//           <button
//             type="submit"
//             disabled={submitting || selectedTests.length === 0 || !selectedPatient}
//             className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
//           >
//             <Save size={18} />
//             {submitting ? "Creating Order..." : "Create Test Order"}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }

// export default CreateOrder;

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  UserRound,
  FlaskConical,
  Trash2,
  Receipt,
  Save,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

function CreateOrder() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [tests, setTests] = useState([]);

  const [patientSearch, setPatientSearch] = useState("");
  const [testSearch, setTestSearch] = useState("");

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedTests, setSelectedTests] = useState([]);

  const [discount, setDiscount] = useState("0");
  const [amountPaid, setAmountPaid] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [notes, setNotes] = useState("");

  const [loadingPatients, setLoadingPatients] = useState(false);
  const [loadingTests, setLoadingTests] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load patients
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setLoadingPatients(true);

        const response = await api.get("/patients", {
          params: {
            search: patientSearch,
            page: 1,
            limit: 20,
          },
        });

        setPatients(response.data.patients || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load patients."
        );
      } finally {
        setLoadingPatients(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [patientSearch]);

  // Load active tests
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setLoadingTests(true);

        const response = await api.get("/tests", {
          params: {
            search: testSearch,
            status: "active",
            page: 1,
            limit: 100,
          },
        });

        setTests(response.data.tests || []);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load tests."
        );
      } finally {
        setLoadingTests(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [testSearch]);

  // Billing calculations
  const subtotal = useMemo(() => {
    return selectedTests.reduce(
      (sum, test) => sum + Number(test.price || 0),
      0
    );
  }, [selectedTests]);

  const discountValue = Math.max(0, Number(discount) || 0);
  const totalAmount = Math.max(0, subtotal - discountValue);
  const paidValue = Math.max(0, Number(amountPaid) || 0);
  const remainingBalance = Math.max(0, totalAmount - paidValue);

  const formatAmount = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

  // Add or remove a test
  const toggleTest = (test) => {
    const alreadySelected = selectedTests.some(
      (item) => item._id === test._id
    );

    if (alreadySelected) {
      setSelectedTests((current) =>
        current.filter((item) => item._id !== test._id)
      );
    } else {
      setSelectedTests((current) => [...current, test]);
    }
  };

  const removeTest = (testId) => {
    setSelectedTests((current) =>
      current.filter((test) => test._id !== testId)
    );
  };

  // Submit order
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedPatient) {
      toast.error("Please select a patient.");
      return;
    }

    if (selectedTests.length === 0) {
      toast.error("Please select at least one laboratory test.");
      return;
    }

    if (
      discount.trim() === "" ||
      !Number.isFinite(Number(discount)) ||
      discountValue > subtotal
    ) {
      toast.error("Please enter a valid discount.");
      return;
    }

    if (
      amountPaid.trim() === "" ||
      !Number.isFinite(Number(amountPaid)) ||
      paidValue > totalAmount
    ) {
      toast.error("Please enter a valid amount paid.");
      return;
    }

    try {
      setSubmitting(true);

      const orderData = {
        patientId: selectedPatient._id,
        testIds: selectedTests.map((test) => test._id),
        discount: discountValue,
        amountPaid: paidValue,
        paymentMethod,
        notes: notes.trim(),
      };

      await api.post("/orders", orderData);

      toast.success("Test order created successfully!");

      // After successful creation, return to the orders list.
      navigate("/orders");

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to create test order."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-xl shadow-purple-950/5">
      <div className="bg-gradient-to-r from-[#711871] to-[#963b96] px-6 py-5 text-white sm:px-8">
        <button
          type="button"
          onClick={() => navigate("/orders")}
          className="mb-3 inline-flex items-center gap-2 text-sm text-purple-100 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Orders
        </button>

        <h1 className="text-2xl font-bold tracking-tight text-white">
          Create Test Order
        </h1>

        <p className="mt-1 text-sm text-purple-100">
          Select a patient, add tests, and record payment.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-purple-50/30 p-4 sm:p-6">
        {/* Patient Information */}
        <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm">
          <div className="-mx-5 -mt-5 mb-5 flex items-center gap-3 border-b border-purple-100 bg-purple-50/60 px-5 py-4">
            <div className="rounded-lg bg-purple-100 p-2 text-[#711871]">
              <UserRound size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-800">
                Patient Information
              </h2>
              <p className="text-sm text-gray-500">
                Search and select a registered patient.
              </p>
            </div>
          </div>

          {selectedPatient ? (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-purple-200 bg-purple-50/70 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-semibold text-gray-800">
                  {selectedPatient.fullName}
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  Patient ID: {selectedPatient.patientId}
                </p>
                <p className="text-sm text-gray-600">
                  Phone: {selectedPatient.phone}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="text-sm font-semibold text-[#711871] hover:underline"
              >
                Change Patient
              </button>
            </div>
          ) : (
            <>
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={patientSearch}
                  onChange={(event) =>
                    setPatientSearch(event.target.value)
                  }
                  placeholder="Search patient name, ID, or phone..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#963b96] focus:ring-4 focus:ring-purple-100"
                />
              </div>

              <div className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-purple-100">
                {loadingPatients ? (
                  <p className="p-4 text-center text-sm text-gray-500">
                    Loading patients...
                  </p>
                ) : patients.length === 0 ? (
                  <p className="p-4 text-center text-sm text-gray-500">
                    No patients found. Register the patient first.
                  </p>
                ) : (
                  patients.map((patient) => (
                    <button
                      type="button"
                      key={patient._id}
                      onClick={() => setSelectedPatient(patient)}
                      className="flex w-full items-center justify-between border-b border-gray-100 px-4 py-3 text-left last:border-0 hover:bg-purple-50"
                    >
                      <div>
                        <p className="font-medium text-gray-800">
                          {patient.fullName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {patient.patientId} · {patient.phone}
                        </p>
                      </div>

                      <span className="text-xs font-semibold text-[#711871]">
                        Select
                      </span>
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </section>

        {/* Laboratory Tests */}
        <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm">
          <div className="-mx-5 -mt-5 mb-5 flex items-center gap-3 border-b border-purple-100 bg-purple-50/60 px-5 py-4">
            <div className="rounded-lg bg-purple-100 p-2 text-[#711871]">
              <FlaskConical size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-800">
                Laboratory Tests
              </h2>
              <p className="text-sm text-gray-500">
                Select one or more tests for this patient.
              </p>
            </div>
          </div>

          <div className="relative mb-4">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={testSearch}
              onChange={(event) => setTestSearch(event.target.value)}
              placeholder="Search test name or code..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#963b96] focus:ring-4 focus:ring-purple-100"
            />
          </div>

          <div className="max-h-80 overflow-y-auto rounded-xl border border-purple-100">
            {loadingTests ? (
              <p className="p-4 text-center text-sm text-gray-500">
                Loading tests...
              </p>
            ) : tests.length === 0 ? (
              <p className="p-4 text-center text-sm text-gray-500">
                No active tests found. Add tests in Test Management first.
              </p>
            ) : (
              tests.map((test) => {
                const isSelected = selectedTests.some(
                  (item) => item._id === test._id
                );

                return (
                  <label
                    key={test._id}
                    className="flex cursor-pointer items-center justify-between gap-3 border-b border-gray-100 px-4 py-3 last:border-0 hover:bg-purple-50/60"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleTest(test)}
                        className="h-4 w-4 rounded border-gray-300 text-[#711871] focus:ring-[#963b96]"
                      />

                      <div className="min-w-0">
                        <p className="font-medium text-gray-800">
                          {test.testName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {test.testCode} · {test.category} · {test.specimen}
                        </p>
                      </div>
                    </div>

                    <span className="whitespace-nowrap text-sm font-semibold text-gray-700">
                      {formatAmount(test.price)}
                    </span>
                  </label>
                );
              })
            )}
          </div>

          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-gray-500">
              Selected tests: {selectedTests.length}
            </span>
            <span className="font-semibold text-gray-800">
              {formatAmount(subtotal)}
            </span>
          </div>

          {selectedTests.length > 0 && (
            <div className="mt-5">
              <h3 className="mb-3 text-sm font-semibold text-gray-700">
                Selected Tests
              </h3>

              <div className="space-y-2">
                {selectedTests.map((test) => (
                  <div
                    key={test._id}
                    className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 px-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {test.testName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {test.testCode}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-700">
                        {formatAmount(test.price)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeTest(test._id)}
                        className="rounded p-1.5 text-red-500 hover:bg-red-50"
                        title="Remove test"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Billing */}
        <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm">
          <div className="-mx-5 -mt-5 mb-5 flex items-center gap-3 border-b border-purple-100 bg-purple-50/60 px-5 py-4">
            <div className="rounded-lg bg-purple-100 p-2 text-[#711871]">
              <Receipt size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-800">
                Billing & Payment
              </h2>
              <p className="text-sm text-gray-500">
                Review the bill and record the payment received.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Discount (Rs.)
              </label>

              <input
                type="number"
                min="0"
                max={subtotal}
                step="0.01"
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#963b96] focus:ring-4 focus:ring-purple-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Amount Paid (Rs.)
              </label>

              <input
                type="number"
                min="0"
                max={totalAmount}
                step="0.01"
                value={amountPaid}
                onChange={(event) => setAmountPaid(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#963b96] focus:ring-4 focus:ring-purple-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Payment Method
              </label>

              <select
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value)}
                className="order-payment-select w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#963b96] focus:ring-4 focus:ring-purple-100"
              >
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Online">Online</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Remaining Balance
              </label>

              <div className="rounded-xl border border-purple-100 bg-purple-50/60 px-4 py-3 text-sm font-semibold text-gray-800">
                {formatAmount(remainingBalance)}
              </div>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Order Notes (Optional)
            </label>

            <textarea
              rows="3"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Enter any additional information..."
              maxLength={1000}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#963b96] focus:ring-4 focus:ring-purple-100"
            />
          </div>

          <div className="mt-6 rounded-xl border border-purple-100 bg-purple-50/60 p-4">
            <h3 className="mb-3 font-semibold text-gray-800">
              Order Summary
            </h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium">{formatAmount(subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Discount</span>
                <span className="font-medium text-red-600">
                  - {formatAmount(discountValue)}
                </span>
              </div>

              <div className="flex justify-between border-t border-gray-200 pt-3">
                <span className="font-semibold text-gray-800">
                  Total Amount
                </span>
                <span className="text-lg font-bold text-[#711871]">
                  {formatAmount(totalAmount)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Amount Paid</span>
                <span className="font-medium text-green-700">
                  {formatAmount(paidValue)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Remaining Balance</span>
                <span className="font-semibold text-red-600">
                  {formatAmount(remainingBalance)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Buttons */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/orders")}
            disabled={submitting}
            className="rounded-xl border border-purple-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-purple-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              submitting ||
              selectedTests.length === 0 ||
              !selectedPatient
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#711871] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5c155c] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={18} />
            {submitting ? "Creating Order..." : "Create Test Order"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateOrder;
