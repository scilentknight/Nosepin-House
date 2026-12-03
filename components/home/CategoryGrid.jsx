import Link from "next/link";
import Image from "next/image";

export function CategoryGrid({ title, items, hrefFor }) {
  const categoriesOnly = items.filter(
    (item) =>
      item.parentCategoryId === null || item.parentCategoryId === undefined,
  );
  if (categoriesOnly.length === 0) return null;

  return (
    <section className="w-full bg-[#f4eee4] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header (centered) */}
        <div className="mb-10 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#937902]">
            The tray
          </p>
          <h2 className="mt-2 font-serif text-3xl text-[#381c19] sm:text-4xl">
            {title}
          </h2>
          <div className="mx-auto mt-4 h-px w-16 bg-[#ba8b30]" />
        </div>

        {/* Mobile: swipeable row. Desktop: grid. */}
        <div className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-4 md:gap-8 md:overflow-visible md:px-0">
          {categoriesOnly.map((item) => (
            <Link
              href={hrefFor(item.slug)}
              key={item.id}
              className="group w-[58%] shrink-0 snap-start sm:w-[40%] md:w-auto"
            >
              {/* Arch image */}
              <div className="relative aspect-[3/4] overflow-hidden rounded-md border border-[#d5bbb3] bg-[#eadbd6] transition-shadow duration-500 group-hover:shadow-lg">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 58vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-serif text-6xl text-[#ba8b30]">
                    {item.name.charAt(0)}
                  </div>
                )}
              </div>

              {/* Label */}
              <div className="mt-4 text-center">
                <h3 className="font-serif text-lg text-[#381c19] sm:text-xl">
                  {item.name}
                </h3>
                {/* <span className="mt-1 inline-block text-[11px] font-medium uppercase tracking-[0.18em] text-[#783f35] underline-offset-4 group-hover:underline">
                  Explore
                </span> */}
              </div>
            </Link>
          ))}
        </div>

        {/* "All jewellery" link, visible on every screen size */}
        <div className="mt-10 text-center">
          <Link
            href="/jewellery"
            className="inline-block border border-[#783f35] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#783f35] transition-colors hover:bg-[#783f35] hover:text-white"
          >
            All jewellery
          </Link>
        </div>
      </div>
    </section>
  );
}
