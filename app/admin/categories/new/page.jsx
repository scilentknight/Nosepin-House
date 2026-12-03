// "use client";
// import { useRouter } from "next/navigation";
// import { ArrowLeft } from "lucide-react";
// import {
//   CategoryForm,
//   EMPTY_CATEGORY,
// } from "@/components/admin/categories/CategoryForm";

// async function uploadFile(file, folder) {
//   const formData = new FormData();
//   formData.append("file", file);
//   formData.append("folder", folder);

//   const res = await fetch("/api/admin/upload", {
//     method: "POST",
//     body: formData, // don't set Content-Type; the browser adds the boundary
//   });
//   const json = await res.json();

//   if (!res.ok) {
//     throw new Error(
//       typeof json.message === "string" ? json.message : "Upload failed",
//     );
//   }
//   // adjust if your ok() helper nests differently
//   return json.data?.url ?? json.url;
// }

// // Upload new Files; pass through existing URL strings or null untouched.
// async function resolveImage(value, folder) {
//   if (value instanceof File) return uploadFile(value, folder);
//   return value ?? null;
// }

// export default function NewCategoryPage() {
//   const router = useRouter();

//   async function handleSubmit(values) {
//     const [image, bannerImage, icon] = await Promise.all([
//       resolveImage(values.image, "categories"),
//       resolveImage(values.bannerImage, "categories"),
//       resolveImage(values.icon, "categories"),
//     ]);

//     const res = await fetch("/api/admin/categories", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ ...values, image, bannerImage, icon }),
//     });

//     const json = await res.json();
//     if (!res.ok) {
//       throw new Error(
//         typeof json.message === "string"
//           ? json.message
//           : "Failed to create category",
//       );
//     }

//     router.push("/admin/categories");
//     router.refresh();
//   }
//   return (
//     <div className="mx-auto max-w-5xl">
//       {/* Header */}
//       <div className="flex items-start justify-between">
//         {/* Left */}
//         <div>
//           <h1 className="text-2xl font-bold tracking-tight text-gray-900">
//             New Category
//           </h1>

//           <p className="mt-1 text-sm text-gray-500">
//             Create a new product category.
//           </p>
//         </div>

//         {/* Right */}
//         <button
//           type="button"
//           onClick={() => router.back()}
//           className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
//         >
//           <ArrowLeft className="h-4 w-4" />
//           Back
//         </button>
//       </div>

//       {/* Form */}
//       <div className="mt-6">
//         <CategoryForm initialValues={EMPTY_CATEGORY} onSubmit={handleSubmit} />
//       </div>
//     </div>
//   );
// }

"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  CategoryForm,
  EMPTY_CATEGORY,
} from "@/components/admin/categories/CategoryForm";
import { resolveImage, getErrorMessage } from "@/lib/upload-client";

export default function NewCategoryPage() {
  const router = useRouter();

  async function handleSubmit(values) {
    // Upload any selected files first; the API only accepts URL strings.
    const [image, bannerImage, icon] = await Promise.all([
      resolveImage(values.image, "categories"),
      resolveImage(values.bannerImage, "categories"),
      resolveImage(values.icon, "categories"),
    ]);

    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, image, bannerImage, icon }),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(getErrorMessage(json, "Failed to create category"));
    }

    router.push("/admin/categories");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            New Category
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create a new product category.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      {/* Form */}
      <div className="mt-6">
        <CategoryForm
          initialValues={EMPTY_CATEGORY}
          onSubmit={handleSubmit}
          onCancel={() => router.back()}
        />
      </div>
    </div>
  );
}
