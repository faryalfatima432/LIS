
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

const initialParameter = () => ({
  parameterCode: "",
  parameterName: "",
  unit: "",
  decimalPlaces: 2,
  referenceRanges: [
    {
      gender: "All",
      minAge: 0,
      maxAge: "",
      minValue: "",
      maxValue: "",
      normalText: "",
    },
  ],
});

const initialForm = {
  testCode: "",
  testName: "",
  category: "CBC",
  department: "",
  specimen: "Whole Blood",
  container: "",
  method: "",
  price: "",
  turnaroundTime: 24,
  description: "",
  parameters: [initialParameter()],
};

const categories = [
  "CBC",
  "Biochemistry",
  "Urine",
  "Immunoassay",
  "Microbiology",
  "Serology",
  "Other",
];

const toNumberOrNull = (value) =>
  value === "" || value === null || value === undefined
    ? null
    : Number(value);

const TestForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const role = useSelector((state) => state.auth.user?.role);
  const canManageTests = ["super_admin", "lab_admin"].includes(role);

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEditing) return;

    const fetchTest = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/tests/${id}`);
        const test = response.data.test;

        setForm({
          testCode: test.testCode || "",
          testName: test.testName || "",
          category: test.category || "CBC",
          department: test.department || "",
          specimen: test.specimen || "",
          container: test.container || "",
          method: test.method || "",
          price: test.price ?? "",
          turnaroundTime: test.turnaroundTime ?? 24,
          description: test.description || "",
          parameters:
            test.parameters?.length > 0
              ? test.parameters.map((parameter) => ({
                  parameterCode: parameter.parameterCode || "",
                  parameterName: parameter.parameterName || "",
                  unit: parameter.unit || "",
                  decimalPlaces: parameter.decimalPlaces ?? 2,
                  referenceRanges:
                    parameter.referenceRanges?.length > 0
                      ? parameter.referenceRanges.map((range) => ({
                          gender: range.gender || "All",
                          minAge: range.minAge ?? 0,
                          maxAge: range.maxAge ?? "",
                          minValue: range.minValue ?? "",
                          maxValue: range.maxValue ?? "",
                          normalText: range.normalText || "",
                        }))
                      : [initialParameter().referenceRanges[0]],
                }))
              : [initialParameter()],
        });
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load test."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTest();
  }, [id, isEditing]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateParameter = (index, field, value) => {
    setForm((previous) => {
      const parameters = [...previous.parameters];
      parameters[index] = {
        ...parameters[index],
        [field]: value,
      };

      return { ...previous, parameters };
    });
  };

  const addParameter = () => {
    setForm((previous) => ({
      ...previous,
      parameters: [...previous.parameters, initialParameter()],
    }));
  };

  const removeParameter = (index) => {
    setForm((previous) => ({
      ...previous,
      parameters: previous.parameters.filter((_, i) => i !== index),
    }));
  };

  const updateRange = (parameterIndex, rangeIndex, field, value) => {
    setForm((previous) => {
      const parameters = [...previous.parameters];
      const parameter = { ...parameters[parameterIndex] };
      const referenceRanges = [...parameter.referenceRanges];

      referenceRanges[rangeIndex] = {
        ...referenceRanges[rangeIndex],
        [field]: value,
      };

      parameter.referenceRanges = referenceRanges;
      parameters[parameterIndex] = parameter;

      return { ...previous, parameters };
    });
  };

  const addRange = (parameterIndex) => {
    setForm((previous) => {
      const parameters = [...previous.parameters];
      const parameter = { ...parameters[parameterIndex] };

      parameter.referenceRanges = [
        ...parameter.referenceRanges,
        {
          gender: "All",
          minAge: 0,
          maxAge: "",
          minValue: "",
          maxValue: "",
          normalText: "",
        },
      ];

      parameters[parameterIndex] = parameter;
      return { ...previous, parameters };
    });
  };

  const removeRange = (parameterIndex, rangeIndex) => {
    setForm((previous) => {
      const parameters = [...previous.parameters];
      const parameter = { ...parameters[parameterIndex] };

      parameter.referenceRanges = parameter.referenceRanges.filter(
        (_, index) => index !== rangeIndex
      );

      parameters[parameterIndex] = parameter;
      return { ...previous, parameters };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.testCode.trim() || !form.testName.trim()) {
      toast.error("Test code and test name are required.");
      return;
    }

    if (!form.specimen.trim() || form.price === "") {
      toast.error("Specimen and price are required.");
      return;
    }

    if (Number(form.price) < 0 || !Number.isFinite(Number(form.price))) {
      toast.error("Enter a valid test price.");
      return;
    }

    if (
      Number(form.turnaroundTime) < 1 ||
      Number(form.turnaroundTime) > 8760 ||
      !Number.isFinite(Number(form.turnaroundTime))
    ) {
      toast.error("Turnaround time must be between 1 hour and 1 year.");
      return;
    }

    const hasInvalidParameter = form.parameters.some(
      (parameter) => !parameter.parameterName.trim()
    );

    if (hasInvalidParameter) {
      toast.error("Every parameter must have a name.");
      return;
    }

    const parameterNames = form.parameters.map((parameter) =>
      parameter.parameterName.trim().toLowerCase()
    );
    const parameterCodes = form.parameters
      .map((parameter) => parameter.parameterCode.trim().toUpperCase())
      .filter(Boolean);

    if (
      new Set(parameterNames).size !== parameterNames.length ||
      new Set(parameterCodes).size !== parameterCodes.length
    ) {
      toast.error("Parameter names and codes must be unique within the test.");
      return;
    }

    const hasInvalidReferenceRange = form.parameters.some((parameter) =>
      parameter.referenceRanges.some((range) => {
        const minAge = Number(range.minAge || 0);
        const maxAge = toNumberOrNull(range.maxAge);
        const minValue = toNumberOrNull(range.minValue);
        const maxValue = toNumberOrNull(range.maxValue);

        return (
          (maxAge !== null && maxAge < minAge) ||
          (minValue !== null &&
            maxValue !== null &&
            minValue > maxValue)
        );
      })
    );

    if (hasInvalidReferenceRange) {
      toast.error("Reference range maximums must not be below their minimums.");
      return;
    }

    const payload = {
      ...form,
      testCode: form.testCode.trim().toUpperCase(),
      testName: form.testName.trim(),
      price: Number(form.price),
      turnaroundTime: Number(form.turnaroundTime),
      parameters: form.parameters.map((parameter) => ({
        ...parameter,
        parameterCode: parameter.parameterCode.trim().toUpperCase(),
        parameterName: parameter.parameterName.trim(),
        decimalPlaces: Number(parameter.decimalPlaces),
        referenceRanges: parameter.referenceRanges.map((range) => ({
          ...range,
          minAge: Number(range.minAge || 0),
          maxAge: toNumberOrNull(range.maxAge),
          minValue: toNumberOrNull(range.minValue),
          maxValue: toNumberOrNull(range.maxValue),
        })),
      })),
    };

    try {
      setSaving(true);

      if (isEditing) {
        await api.put(`/tests/${id}`, payload);
        toast.success("Test updated successfully.");
      } else {
        await api.post("/tests", payload);
        toast.success("Test created successfully.");
      }

      navigate("/tests");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to save test."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#963b96] focus:ring-4 focus:ring-purple-100";

  if (loading) {
    return (
      <div className="rounded-2xl border border-purple-100 bg-white p-8 text-center text-slate-500 shadow-sm">
        Loading test...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-xl shadow-purple-950/5"
    >
      <div className="flex flex-col justify-between gap-3 bg-gradient-to-r from-[#711871] to-[#963b96] px-6 py-5 text-white sm:flex-row sm:items-center sm:px-8">
        <div>
          <button
            type="button"
            onClick={() => navigate("/tests")}
            className="mb-3 flex items-center gap-2 text-sm text-purple-100 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Test Catalog
          </button>

          <h1 className="text-2xl font-bold tracking-tight text-white">
            {isEditing
              ? canManageTests ? "Edit Laboratory Test" : "Laboratory Test Details"
              : "Register New Test"}
          </h1>

          <p className="mt-1 text-sm text-purple-100">
            {canManageTests
              ? "Enter test information, pricing and reportable parameters."
              : "Review test information and configured reference ranges."}
          </p>
        </div>

        {canManageTests && (
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#711871] shadow-sm transition hover:bg-purple-50 disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : isEditing ? "Update Test" : "Save Test"}
          </button>
        )}
      </div>

      <fieldset disabled={!canManageTests} className="space-y-6 bg-purple-50/30 p-4 disabled:opacity-80 sm:p-6">
      {/* Basic information */}
      <section className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-[#5c155c]">
          1. Test Information
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Test Code *
            </label>
            <input
              className={inputClass}
              value={form.testCode}
              onChange={(e) => updateField("testCode", e.target.value)}
              placeholder="Example: CBC001"
              maxLength={30}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Test Name *
            </label>
            <input
              className={inputClass}
              value={form.testName}
              onChange={(e) => updateField("testName", e.target.value)}
              placeholder="Complete Blood Count"
              minLength={2}
              maxLength={120}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Category *
            </label>
            <select
              className={inputClass}
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Department
            </label>
            <input
              className={inputClass}
              value={form.department}
              onChange={(e) => updateField("department", e.target.value)}
              placeholder="Hematology"
              maxLength={80}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Specimen *
            </label>
            <input
              className={inputClass}
              value={form.specimen}
              onChange={(e) => updateField("specimen", e.target.value)}
              placeholder="Whole Blood"
              maxLength={80}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Container
            </label>
            <input
              className={inputClass}
              value={form.container}
              onChange={(e) => updateField("container", e.target.value)}
              placeholder="EDTA Tube"
              maxLength={80}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Method
            </label>
            <input
              className={inputClass}
              value={form.method}
              onChange={(e) => updateField("method", e.target.value)}
              placeholder="Automated"
              maxLength={120}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Price (PKR) *
            </label>
            <input
              type="number"
              min="0"
              max="100000000"
              step="0.01"
              className={inputClass}
              value={form.price}
              onChange={(e) => updateField("price", e.target.value)}
              placeholder="1500"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Turnaround Time (hours)
            </label>
            <input
              type="number"
              min="1"
              max="8760"
              className={inputClass}
              value={form.turnaroundTime}
              onChange={(e) =>
                updateField("turnaroundTime", e.target.value)
              }
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label className="mb-1.5 block text-sm font-medium">
              Description
            </label>
            <textarea
              rows="3"
              className={inputClass}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Enter test description..."
              maxLength={1000}
            />
          </div>
        </div>
      </section>

      {/* Parameters */}
      <section className="space-y-5 rounded-2xl border border-purple-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-[#5c155c]">
              2. Test Parameters
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Add the individual measurements included in this test.
            </p>
          </div>

          <button
            type="button"
            onClick={addParameter}
            className="flex items-center justify-center gap-2 rounded-xl border border-purple-200 px-4 py-2 text-sm font-semibold text-[#711871] transition hover:bg-purple-50"
          >
            <Plus size={17} />
            Add Parameter
          </button>
        </div>

        {form.parameters.map((parameter, parameterIndex) => (
          <div
            key={parameterIndex}
            className="space-y-4 rounded-xl border border-purple-100 bg-purple-50/50 p-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                Parameter {parameterIndex + 1}
              </h3>

              {form.parameters.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeParameter(parameterIndex)}
                  className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                >
                  <Trash2 size={15} />
                  Remove
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                className={inputClass}
                placeholder="Parameter code (HB)"
                maxLength={30}
                value={parameter.parameterCode}
                onChange={(e) =>
                  updateParameter(
                    parameterIndex,
                    "parameterCode",
                    e.target.value
                  )
                }
              />

              <input
                className={inputClass}
                placeholder="Parameter name *"
                value={parameter.parameterName}
                onChange={(e) =>
                  updateParameter(
                    parameterIndex,
                    "parameterName",
                    e.target.value
                  )
                }
                maxLength={100}
                required
              />

              <input
                className={inputClass}
                placeholder="Unit (g/dL)"
                maxLength={30}
                value={parameter.unit}
                onChange={(e) =>
                  updateParameter(parameterIndex, "unit", e.target.value)
                }
              />

              <input
                type="number"
                min="0"
                max="6"
                className={inputClass}
                placeholder="Decimal places"
                value={parameter.decimalPlaces}
                onChange={(e) =>
                  updateParameter(
                    parameterIndex,
                    "decimalPlaces",
                    e.target.value
                  )
                }
              />
            </div>

            {/* Reference ranges */}
            <div className="rounded-xl border border-purple-100 bg-white p-4">
              <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <h4 className="text-sm font-semibold text-gray-800">
                  Reference Ranges
                </h4>

                <button
                  type="button"
                  onClick={() => addRange(parameterIndex)}
                  className="text-sm font-semibold text-[#711871] hover:text-[#5c155c]"
                >
                  + Add Reference Range
                </button>
              </div>

              {parameter.referenceRanges.map((range, rangeIndex) => (
                <div
                  key={rangeIndex}
                  className="mb-3 grid grid-cols-1 gap-3 rounded-xl bg-purple-50/60 p-3 sm:grid-cols-2 lg:grid-cols-3"
                >
                  <select
                    className={inputClass}
                    value={range.gender}
                    onChange={(e) =>
                      updateRange(
                        parameterIndex,
                        rangeIndex,
                        "gender",
                        e.target.value
                      )
                    }
                  >
                    <option value="All">All genders</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>

                  <input
                    type="number"
                    min="0"
                    max="150"
                    className={inputClass}
                    placeholder="Minimum age (years)"
                    value={range.minAge}
                    onChange={(e) =>
                      updateRange(
                        parameterIndex,
                        rangeIndex,
                        "minAge",
                        e.target.value
                      )
                    }
                  />

                  <input
                    type="number"
                    min="0"
                    max="150"
                    className={inputClass}
                    placeholder="Maximum age (years)"
                    value={range.maxAge}
                    onChange={(e) =>
                      updateRange(
                        parameterIndex,
                        rangeIndex,
                        "maxAge",
                        e.target.value
                      )
                    }
                  />

                  <input
                    type="number"
                    step="any"
                    className={inputClass}
                    placeholder="Minimum value"
                    value={range.minValue}
                    onChange={(e) =>
                      updateRange(
                        parameterIndex,
                        rangeIndex,
                        "minValue",
                        e.target.value
                      )
                    }
                  />

                  <input
                    type="number"
                    step="any"
                    className={inputClass}
                    placeholder="Maximum value"
                    value={range.maxValue}
                    onChange={(e) =>
                      updateRange(
                        parameterIndex,
                        rangeIndex,
                        "maxValue",
                        e.target.value
                      )
                    }
                  />

                  <div className="flex gap-2">
                    <input
                      className={inputClass}
                      placeholder="Normal text (optional)"
                      maxLength={100}
                      value={range.normalText}
                      onChange={(e) =>
                        updateRange(
                          parameterIndex,
                          rangeIndex,
                          "normalText",
                          e.target.value
                        )
                      }
                    />

                    {parameter.referenceRanges.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          removeRange(parameterIndex, rangeIndex)
                        }
                        className="rounded-lg border border-red-200 px-3 text-red-600 hover:bg-red-50"
                        title="Remove reference range"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <p className="text-xs text-gray-500">
                Enter numeric ranges where applicable. Use normal text for
                qualitative results. Leave non-applicable fields blank.
              </p>
            </div>
          </div>
        ))}
      </section>
      </fieldset>

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-purple-100 bg-white p-4 sm:flex-row sm:p-6">
        <button
          type="button"
          onClick={() => navigate("/tests")}
          className="rounded-xl border border-purple-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-purple-50"
        >
          Cancel
        </button>

        {canManageTests && (
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#711871] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5c155c] disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : isEditing ? "Update Test" : "Save Test"}
          </button>
        )}
      </div>
    </form>
  );
};

export default TestForm;
