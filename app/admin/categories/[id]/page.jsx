// "use client";
// import { useEffect, useState } from "react";
// import { useParams } from "next/navigation";
// import { CategoryForm } from "@/components/admin/categories/CategoryForm";
// export default function EditCategoryPage() {
//     const { id } = useParams();
//     const [initial, setInitial] = useState(null);
//     const [notFound, setNotFound] = useState(false);
//     useEffect(() => {
//         fetch(`/api/admin/categories/${id}`)
//             .then((res) => res.json())
//             .then((json) => {
//             if (!json.success) {
//                 setNotFound(true);
//                 return;
//             }
//             const c = json.data;
//             setInitial({
//                 id: c.id,
//                 name: c.name,
//                 slug: c.slug,
//                 parentCategoryId: c.parentCategoryId,
//                 description: c.description ?? "",
//                 image: c.image,
//                 bannerImage: c.bannerImage,
//                 icon: c.icon ?? "",
//                 metaTitle: c.metaTitle ?? "",
//                 metaDescription: c.metaDescription ?? "",
//                 metaKeywords: c.metaKeywords ?? "",
//                 sortOrder: c.sortOrder,
//                 isFeatured: c.isFeatured,
//                 status: c.status,
//             });
//         });
//     }, [id]);
//     async function handleSubmit(values) {
//         const res = await fetch(`/api/admin/categories/${id}`, {
//             method: "PUT",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify(values),
//         });
//         const json = await res.json();
//         if (!res.ok)
//             throw new Error(json.message ?? "Failed to update category");
//     }
//     if (notFound) {
//         return <p className="text-sm text-gray-500">Category not found.</p>;
//     }
//     return (<div className="mx-auto max-w-5xl">
//       <h1 className="text-2xl font-bold tracking-tight text-gray-900">Edit Category</h1>
//       <p className="mt-1 text-sm text-gray-500">Update this category&apos;s details.</p>
//       <div className="mt-6">
//         {initial && <CategoryForm initialValues={initial} onSubmit={handleSubmit}/>}
//       </div>
//     </div>);
// }

"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CategoryForm } from "@/components/admin/categories/CategoryForm";
import { resolveImage, getErrorMessage } from "@/lib/upload-client";

export default function EditCategoryPage() {
  const { id } = useParams();
  const router = useRouter();
  const [initial, setInitial] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/admin/categories/${id}`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        if (!json.success) {
          setNotFound(true);
          return;
        }
        const c = json.data;
        setInitial({
          id: c.id,
          name: c.name,
          slug: c.slug,
          parentCategoryId: c.parentCategoryId,
          description: c.description ?? "",
          image: c.image ?? null,
          bannerImage: c.bannerImage ?? null,
          icon: c.icon ?? null,
          metaTitle: c.metaTitle ?? "",
          metaDescription: c.metaDescription ?? "",
          metaKeywords: c.metaKeywords ?? "",
          sortOrder: c.sortOrder,
          isFeatured: c.isFeatured,
          status: c.status,
        });
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSubmit(values) {
    // New File -> upload. Existing URL string / null -> kept as is.
    const [image, bannerImage, icon] = await Promise.all([
      resolveImage(values.image, "categories"),
      resolveImage(values.bannerImage, "categories"),
      resolveImage(values.icon, "categories"),
    ]);

    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, image, bannerImage, icon }),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(getErrorMessage(json, "Failed to update category"));
    }

    router.push("/admin/categories");
    router.refresh();
  }

  if (notFound) {
    return <p className="text-sm text-gray-500">Category not found.</p>;
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        Edit Category
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        Update this category&apos;s details.
      </p>

      <div className="mt-6">
        {initial && (
          <CategoryForm
            initialValues={initial}
            onSubmit={handleSubmit}
            onCancel={() => router.back()}
          />
        )}
      </div>
    </div>
  );
}
