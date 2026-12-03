// "use client";
// import { useEffect, useMemo, useState } from "react";
// import { ParentCategoryTreeSelect } from "@/components/admin/categories/ParentCategoryTreeSelect";
// /**
//  * Converts a flat category list into a nested tree.
//  *
//  * Example input:
//  *
//  * Gold Jewellery
//  * Rings -> parent = Gold Jewellery
//  * Diamond Rings -> parent = Rings
//  * Necklaces -> parent = Gold Jewellery
//  *
//  * Output:
//  *
//  * Gold Jewellery
//  *   └── Rings
//  *       └── Diamond Rings
//  *   └── Necklaces
//  */
// function buildCategoryTree(categories) {
//     const categoryMap = new Map();
//     // First create a clean copy of every category.
//     categories.forEach((category) => {
//         categoryMap.set(category.id, {
//             ...category,
//             children: [],
//         });
//     });
//     const tree = [];
//     categoryMap.forEach((category) => {
//         if (category.parentCategoryId &&
//             categoryMap.has(category.parentCategoryId)) {
//             const parent = categoryMap.get(category.parentCategoryId);
//             if (parent) {
//                 parent.children = parent.children ?? [];
//                 parent.children.push(category);
//             }
//         }
//         else {
//             // No parent = top-level category
//             tree.push(category);
//         }
//     });
//     return tree;
// }
// /**
//  * Returns true if the supplied category already contains children.
//  *
//  * This function supports both:
//  *
//  * 1. Nested category response
//  * 2. Flat category response
//  */
// function hasNestedChildren(categories) {
//     return categories.some((category) => Array.isArray(category.children) && category.children.length);
// }
// /**
//  * Finds a category by ID inside a nested category tree.
//  */
// function findCategory(categories, id) {
//     for (const category of categories) {
//         if (category.id === id) {
//             return category;
//         }
//         if (category.children?.length) {
//             const found = findCategory(category.children, id);
//             if (found) {
//                 return found;
//             }
//         }
//     }
//     return null;
// }
// /**
//  * Collects every descendant ID of a category.
//  *
//  * Example:
//  *
//  * Gold Jewellery
//  *   └── Rings
//  *       └── Diamond Rings
//  *
//  * descendantIds(Gold Jewellery)
//  *
//  * returns:
//  *   Rings
//  *   Diamond Rings
//  */
// function descendantIds(categories, rootId) {
//     const result = new Set();
//     const root = findCategory(categories, rootId);
//     if (!root) {
//         return result;
//     }
//     function collectChildren(children) {
//         for (const child of children) {
//             result.add(child.id);
//             if (child.children?.length) {
//                 collectChildren(child.children);
//             }
//         }
//     }
//     collectChildren(root.children ?? []);
//     return result;
// }
// /**
//  * Renders categories recursively inside a <select>.
//  *
//  * Example:
//  *
//  * Gold Jewellery
//  * — Rings
//  * — — Diamond Rings
//  * — — Gold Rings
//  * — Necklaces
//  * — — Diamond Necklaces
//  * Silver Jewellery
//  * — Rings
//  * — — Silver Rings
//  */
// function renderParentOptions(categories, excluded, level = 0) {
//     const options = [];
//     categories.forEach((category) => {
//         // Do not display the current category or its descendants
//         // when editing a category.
//         if (excluded.has(category.id)) {
//             return;
//         }
//         const prefix = level > 0 ? `${"— ".repeat(level)}` : "";
//         options.push(<option key={category.id} value={category.id}>
//         {prefix}
//         {category.name}
//       </option>);
//         if (category.children?.length) {
//             options.push(...renderParentOptions(category.children, excluded, level + 1));
//         }
//     });
//     return options;
// }
// export const EMPTY_CATEGORY = {
//     name: "",
//     slug: "",
//     parentCategoryId: null,
//     description: "",
//     image: null,
//     bannerImage: null,
//     icon: null,
//     metaTitle: "",
//     metaDescription: "",
//     metaKeywords: "",
//     sortOrder: 0,
//     isFeatured: false,
//     status: "ACTIVE",
// };
// export function CategoryForm({ initialValues, onSubmit, onCancel, submitting = false, }) {
//     const [values, setValues] = useState({
//         ...EMPTY_CATEGORY,
//         ...initialValues,
//     });
//     const [parentOptions, setParentOptions] = useState([]);
//     const [loadingCategories, setLoadingCategories] = useState(true);
//     /**
//      * Update a single form field.
//      */
//     function set(field, value) {
//         setValues((current) => ({
//             ...current,
//             [field]: value,
//         }));
//     }
//     /**
//      * Fetch categories for the parent dropdown.
//      *
//      * We request tree=true, but this also handles a flat API response
//      * in case the backend returns:
//      *
//      * {
//      *   data: {
//      *     categories: [...]
//      *   }
//      * }
//      */
//     useEffect(() => {
//         let cancelled = false;
//         async function loadCategories() {
//             try {
//                 setLoadingCategories(true);
//                 const response = await fetch("/api/admin/categories?tree=true", {
//                     method: "GET",
//                     headers: {
//                         Accept: "application/json",
//                     },
//                     cache: "no-store",
//                 });
//                 if (!response.ok) {
//                     throw new Error(`Failed to load categories: ${response.status}`);
//                 }
//                 const json = await response.json();
//                 const categories = json?.data?.categories ?? json?.categories ?? json?.data ?? [];
//                 if (cancelled) {
//                     return;
//                 }
//                 /**
//                  * If the API already returns nested children,
//                  * use them directly.
//                  *
//                  * If it returns a flat list, build the tree here.
//                  */
//                 const tree = hasNestedChildren(categories)
//                     ? categories
//                     : buildCategoryTree(categories);
//                 setParentOptions(tree);
//             }
//             catch (error) {
//                 console.error("Failed to load parent categories:", error);
//                 if (!cancelled) {
//                     setParentOptions([]);
//                 }
//             }
//             finally {
//                 if (!cancelled) {
//                     setLoadingCategories(false);
//                 }
//             }
//         }
//         loadCategories();
//         return () => {
//             cancelled = true;
//         };
//     }, []);
//     /**
//      * Categories that cannot be selected as the parent.
//      *
//      * When creating:
//      *   nothing is excluded.
//      *
//      * When editing:
//      *   current category is excluded.
//      *   all descendants are excluded.
//      */
//     const excluded = useMemo(() => {
//         const result = new Set();
//         if (!values.id) {
//             return result;
//         }
//         // The category cannot be its own parent.
//         result.add(values.id);
//         // Descendants cannot become parents either.
//         const descendants = descendantIds(parentOptions, values.id);
//         descendants.forEach((id) => {
//             result.add(id);
//         });
//         return result;
//     }, [parentOptions, values.id]);
//     /**
//      * Handle form submit.
//      */
//     async function handleSubmit(event) {
//         event.preventDefault();
//         await onSubmit(values);
//     }
//     return (<form onSubmit={handleSubmit} className="space-y-6">
//       {/* Basic Information */}
//       <div className="rounded-xl border border-gray-200 bg-white p-6">
//         <h2 className="mb-5 text-lg font-semibold text-gray-900">
//           Basic Information
//         </h2>

//         <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//           {/* Category Name */}
//           <div>
//             <label htmlFor="category-name" className="mb-2 block text-sm font-medium text-gray-700">
//               Category Name
//             </label>

//             <input id="category-name" type="text" value={values.name} onChange={(event) => set("name", event.target.value)} placeholder="Enter category name" required className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"/>
//           </div>

//           {/* Slug */}
//           <div>
//             <label htmlFor="category-slug" className="mb-2 block text-sm font-medium text-gray-700">
//               Slug
//             </label>

//             <input id="category-slug" type="text" value={values.slug} onChange={(event) => set("slug", event.target.value)} placeholder="category-slug" className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"/>
//           </div>

//           {/* Parent Category */}
//           <div>
//             <label htmlFor="parent-category" className="mb-2 block text-sm font-medium text-gray-700">
//               Parent Category
//             </label>

//             <ParentCategoryTreeSelect categories={parentOptions} value={values.parentCategoryId ?? ""} onChange={(value) => set("parentCategoryId", value || null)} loading={loadingCategories} excluded={excluded}/>

//             <p className="mt-1.5 text-xs text-gray-500">
//               Select a parent category to create a subcategory.
//             </p>
//           </div>

//           {/* Sort Order */}
//           <div>
//             <label htmlFor="sort-order" className="mb-2 block text-sm font-medium text-gray-700">
//               Sort Order
//             </label>

//             <input id="sort-order" type="number" value={values.sortOrder} onChange={(event) => set("sortOrder", Number(event.target.value))} min={0} className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"/>
//           </div>
//         </div>

//         {/* Description */}
//         <div className="mt-5">
//           <label htmlFor="category-description" className="mb-2 block text-sm font-medium text-gray-700">
//             Description
//           </label>

//           <textarea id="category-description" value={values.description} onChange={(event) => set("description", event.target.value)} placeholder="Enter category description" rows={4} className="w-full resize-none rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"/>
//         </div>
//       </div>

//       {/* Images */}
//       <div className="rounded-xl border border-gray-200 bg-white p-6">
//         <h2 className="mb-5 text-lg font-semibold text-gray-900">Images</h2>

//         <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
//           {/* Category Image */}
//           <div>
//             <label htmlFor="category-image" className="mb-2 block text-sm font-medium text-gray-700">
//               Category Image
//             </label>

//             <input id="category-image" type="file" accept="image/*" onChange={(event) => set("image", event.target.files?.[0] ?? null)} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm"/>
//           </div>

//           {/* Banner Image */}
//           <div>
//             <label htmlFor="category-banner" className="mb-2 block text-sm font-medium text-gray-700">
//               Banner Image
//             </label>

//             <input id="category-banner" type="file" accept="image/*" onChange={(event) => set("bannerImage", event.target.files?.[0] ?? null)} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm"/>
//           </div>

//           {/* Icon */}
//           <div>
//             <label htmlFor="category-icon" className="mb-2 block text-sm font-medium text-gray-700">
//               Icon
//             </label>

//             <input id="category-icon" type="file" accept="image/*,.svg" onChange={(event) => set("icon", event.target.files?.[0] ?? null)} className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm"/>
//           </div>
//         </div>
//       </div>

//       {/* SEO */}
//       <div className="rounded-xl border border-gray-200 bg-white p-6">
//         <h2 className="mb-5 text-lg font-semibold text-gray-900">SEO</h2>

//         <div className="space-y-5">
//           {/* Meta Title */}
//           <div>
//             <label htmlFor="meta-title" className="mb-2 block text-sm font-medium text-gray-700">
//               Meta Title
//             </label>

//             <input id="meta-title" type="text" value={values.metaTitle} onChange={(event) => set("metaTitle", event.target.value)} placeholder="Enter meta title" className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"/>
//           </div>

//           {/* Meta Description */}
//           <div>
//             <label htmlFor="meta-description" className="mb-2 block text-sm font-medium text-gray-700">
//               Meta Description
//             </label>

//             <textarea id="meta-description" value={values.metaDescription} onChange={(event) => set("metaDescription", event.target.value)} placeholder="Enter meta description" rows={3} className="w-full resize-none rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"/>
//           </div>

//           {/* Meta Keywords */}
//           <div>
//             <label htmlFor="meta-keywords" className="mb-2 block text-sm font-medium text-gray-700">
//               Meta Keywords
//             </label>

//             <input id="meta-keywords" type="text" value={values.metaKeywords} onChange={(event) => set("metaKeywords", event.target.value)} placeholder="gold jewellery, gold rings, jewellery" className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"/>
//           </div>
//         </div>
//       </div>

//       {/* Status */}
//       <div className="rounded-xl border border-gray-200 bg-white p-6">
//         <h2 className="mb-5 text-lg font-semibold text-gray-900">Status</h2>

//         <div className="space-y-4">
//           {/* Featured */}
//           <label className="flex cursor-pointer items-center gap-3">
//             <input type="checkbox" checked={values.isFeatured} onChange={(event) => set("isFeatured", event.target.checked)} className="h-4 w-4 rounded border-gray-300 text-slate-900 focus:ring-slate-500"/>

//             <span className="text-sm text-gray-700">Featured category</span>
//           </label>

//           {/* Status */}
//           <div>
//             <label htmlFor="category-status" className="mb-2 block text-sm font-medium text-gray-700">
//               Status
//             </label>

//             <select id="category-status" value={values.status}
//     // onChange={(event) => set("status", event.target.value)}
//     onChange={(e) => set("status", e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100 md:max-w-sm">
//               <option value="ACTIVE">Active</option>
//               <option value="INACTIVE">Inactive</option>
//             </select>
//           </div>
//         </div>
//       </div>

//       {/* Actions */}
//       <div className="flex items-center justify-end gap-3">
//         {onCancel && (<button type="button" onClick={onCancel} disabled={submitting} className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50">
//             Cancel
//           </button>)}

//         <button type="submit" disabled={submitting} className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">
//           {submitting
//             ? "Saving..."
//             : values.id
//                 ? "Update Category"
//                 : "Create Category"}
//         </button>
//       </div>
//     </form>);
// }

"use client";
import { useEffect, useMemo, useState } from "react";
import { ParentCategoryTreeSelect } from "@/components/admin/categories/ParentCategoryTreeSelect";

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100";
const fileClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm";

/**
 * Converts a flat category list into a nested tree.
 */
function buildCategoryTree(categories) {
  const categoryMap = new Map();

  categories.forEach((category) => {
    categoryMap.set(category.id, { ...category, children: [] });
  });

  const tree = [];
  categoryMap.forEach((category) => {
    if (
      category.parentCategoryId &&
      categoryMap.has(category.parentCategoryId)
    ) {
      categoryMap.get(category.parentCategoryId).children.push(category);
    } else {
      tree.push(category);
    }
  });

  return tree;
}

function hasNestedChildren(categories) {
  return categories.some(
    (category) => Array.isArray(category.children) && category.children.length,
  );
}

function findCategory(categories, id) {
  for (const category of categories) {
    if (category.id === id) return category;
    if (category.children?.length) {
      const found = findCategory(category.children, id);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Collects every descendant ID of a category.
 */
function descendantIds(categories, rootId) {
  const result = new Set();
  const root = findCategory(categories, rootId);
  if (!root) return result;

  function collect(children) {
    for (const child of children) {
      result.add(child.id);
      if (child.children?.length) collect(child.children);
    }
  }
  collect(root.children ?? []);
  return result;
}

/**
 * Shows a preview for either an existing URL (string) or a newly picked File,
 * with a button to remove it.
 */
function ImagePreview({ value, onRemove }) {
  const [objectUrl, setObjectUrl] = useState(null);

  useEffect(() => {
    if (value instanceof File) {
      const url = URL.createObjectURL(value);
      setObjectUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setObjectUrl(null);
  }, [value]);

  const src =
    value instanceof File
      ? objectUrl
      : typeof value === "string"
        ? value
        : null;

  if (!src) return null;

  return (
    <div className="mt-2 flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className="h-20 w-20 rounded border border-gray-200 object-cover"
      />
      <button
        type="button"
        onClick={onRemove}
        className="text-xs font-medium text-red-600 hover:underline"
      >
        Remove
      </button>
    </div>
  );
}

export const EMPTY_CATEGORY = {
  name: "",
  slug: "",
  parentCategoryId: null,
  description: "",
  image: null,
  bannerImage: null,
  icon: null,
  metaTitle: "",
  metaDescription: "",
  metaKeywords: "",
  sortOrder: 0,
  isFeatured: false,
  status: "ACTIVE",
};

export function CategoryForm({
  initialValues,
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const [values, setValues] = useState({
    ...EMPTY_CATEGORY,
    ...initialValues,
  });
  const [parentOptions, setParentOptions] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  /**
   * Fetch categories for the parent dropdown.
   */
  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        setLoadingCategories(true);
        const response = await fetch("/api/admin/categories?tree=true", {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Failed to load categories: ${response.status}`);
        }

        const json = await response.json();
        const categories =
          json?.data?.categories ?? json?.categories ?? json?.data ?? [];

        if (cancelled) return;

        const tree = hasNestedChildren(categories)
          ? categories
          : buildCategoryTree(categories);
        setParentOptions(tree);
      } catch (err) {
        console.error("Failed to load parent categories:", err);
        if (!cancelled) setParentOptions([]);
      } finally {
        if (!cancelled) setLoadingCategories(false);
      }
    }

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * Categories that cannot be selected as the parent
   * (the category itself and all of its descendants).
   */
  const excluded = useMemo(() => {
    const result = new Set();
    if (!values.id) return result;

    result.add(values.id);
    descendantIds(parentOptions, values.id).forEach((id) => result.add(id));
    return result;
  }, [parentOptions, values.id]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  const busy = submitting || saving;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">
          Basic Information
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="category-name"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Category Name
            </label>
            <input
              id="category-name"
              type="text"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Enter category name"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="category-slug"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Slug
            </label>
            <input
              id="category-slug"
              type="text"
              value={values.slug}
              onChange={(e) => set("slug", e.target.value)}
              placeholder="category-slug"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="parent-category"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Parent Category
            </label>
            <ParentCategoryTreeSelect
              categories={parentOptions}
              value={values.parentCategoryId ?? ""}
              onChange={(value) => set("parentCategoryId", value || null)}
              loading={loadingCategories}
              excluded={excluded}
            />
            <p className="mt-1.5 text-xs text-gray-500">
              Select a parent category to create a subcategory.
            </p>
          </div>

          <div>
            <label
              htmlFor="sort-order"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Sort Order
            </label>
            <input
              id="sort-order"
              type="number"
              value={values.sortOrder}
              onChange={(e) => set("sortOrder", Number(e.target.value))}
              min={0}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-5">
          <label
            htmlFor="category-description"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Description
          </label>
          <textarea
            id="category-description"
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Enter category description"
            rows={4}
            className={`${inputClass} resize-none`}
          />
        </div>
      </div>

      {/* Images */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">Images</h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            { field: "image", id: "category-image", label: "Category Image" },
            {
              field: "bannerImage",
              id: "category-banner",
              label: "Banner Image",
            },
            { field: "icon", id: "category-icon", label: "Icon" },
          ].map(({ field, id, label }) => (
            <div key={field}>
              <label
                htmlFor={id}
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                {label}
              </label>
              <input
                id={id}
                type="file"
                accept={IMAGE_ACCEPT}
                onChange={(e) =>
                  set(field, e.target.files?.[0] ?? values[field])
                }
                className={fileClass}
              />
              <ImagePreview
                value={values[field]}
                onRemove={() => {
                  set(field, null);
                  const input = document.getElementById(id);
                  if (input) input.value = "";
                }}
              />
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-gray-500">
          JPG, PNG, WEBP or GIF, up to 10MB.
        </p>
      </div>

      {/* SEO */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">SEO</h2>

        <div className="space-y-5">
          <div>
            <label
              htmlFor="meta-title"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Meta Title
            </label>
            <input
              id="meta-title"
              type="text"
              value={values.metaTitle}
              onChange={(e) => set("metaTitle", e.target.value)}
              placeholder="Enter meta title"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="meta-description"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Meta Description
            </label>
            <textarea
              id="meta-description"
              value={values.metaDescription}
              onChange={(e) => set("metaDescription", e.target.value)}
              placeholder="Enter meta description"
              rows={3}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div>
            <label
              htmlFor="meta-keywords"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Meta Keywords
            </label>
            <input
              id="meta-keywords"
              type="text"
              value={values.metaKeywords}
              onChange={(e) => set("metaKeywords", e.target.value)}
              placeholder="gold jewellery, gold rings, jewellery"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-gray-900">Status</h2>

        <div className="space-y-4">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={values.isFeatured}
              onChange={(e) => set("isFeatured", e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-slate-900 focus:ring-slate-500"
            />
            <span className="text-sm text-gray-700">Featured category</span>
          </label>

          <div>
            <label
              htmlFor="category-status"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Status
            </label>
            <select
              id="category-status"
              value={values.status}
              onChange={(e) => set("status", e.target.value)}
              className={`${inputClass} md:max-w-sm`}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy
            ? "Saving..."
            : values.id
              ? "Update Category"
              : "Create Category"}
        </button>
      </div>
    </form>
  );
}
