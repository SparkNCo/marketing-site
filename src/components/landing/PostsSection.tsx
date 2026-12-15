import { useMemo, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import PostCard from "../posts/PostCard1";
import PostsFilterPagination from "../posts/PostsFilterPagination";
import { fetchContentfulList } from "../../lib/contentfulPost";
import { contentfulTagsForPrinciple } from "./principleLabels";

const fetchPosts = () => fetchContentfulList("igPost");

type PostsSectionProps = {
  selectedFeatures?: string[];
};

export default function PostsSection({ selectedFeatures }: Readonly<PostsSectionProps>) {
  const [input, setInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const itemsPerPage = 3;

  const { data, isLoading, error } = useQuery({
    queryKey: ["igPosts"],
    queryFn: fetchPosts,
  });

  const allPosts = data ?? [];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();

      const newTag = input.trim().toLowerCase();
      if (!newTag) return;

      if (!tags.includes(newTag)) {
        setTags((prev) => [...prev, newTag]);
      }

      setInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const filteredPosts = useMemo(() => {
    if (!allPosts.length) return [];

    const principleTagSets = (selectedFeatures || []).map((feature) =>
      contentfulTagsForPrinciple(feature).map((tag) => tag.toLowerCase()),
    );

    if (tags.length === 0 && principleTagSets.length === 0) return allPosts;

    return allPosts.filter((post) => {
      const postTags = Array.isArray(post.tags)
        ? post.tags.map((t) => String(t).toLowerCase())
        : [];

      const matchesSearchTags = tags.every((filter) =>
        postTags.includes(filter),
      );
      const matchesPrinciples = principleTagSets.every((allowed) =>
        allowed.some((tag) => postTags.includes(tag)),
      );

      return matchesSearchTags && matchesPrinciples;
    });
  }, [tags, selectedFeatures, allPosts]);

  const totalPosts = filteredPosts.length;
  const totalPages = Math.ceil(totalPosts / itemsPerPage);

  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalPosts);

  const paginatedPosts = filteredPosts.slice(startIndex, endIndex);

  useEffect(() => {
    setPage(1);
  }, [tags]);

  const goPrev = () => setPage((p) => Math.max(p - 1, 1));
  const goNext = () => setPage((p) => Math.min(p + 1, totalPages));

  /* ----------------------------------------
     States
  ---------------------------------------- */
  if (isLoading) {
    return <p className="text-center text-white">Loading posts...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500">Error loading posts</p>;
  }

  return (
    <section className="w-full max-w-[850px] mx-auto space-y-4 mb-12 px-4 md:px-8 lg:px-0 mb-40">
      {/* FILTERING AND PAGINATION */}
      <PostsFilterPagination
        input={input}
        setInput={setInput}
        handleKeyDown={handleKeyDown}
        totalPosts={totalPosts}
        startIndex={startIndex}
        endIndex={endIndex}
        page={page}
        totalPages={totalPages}
        goPrev={goPrev}
        goNext={goNext}
        selectedFeatures={selectedFeatures}
      />

      {tags.length > 0 && (
        <div className="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(120px,1fr))] w-full ">
          {tags.map((tag) => (
            <div
              key={tag}
              className="flex items-center justify-between px-3 py-1 rounded-full "
            >
              <span className="truncate">#{tag}</span>
              <button
                onClick={() => removeTag(tag)}
                className="ml-2 text-base/60 hover:text-base"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
      {/* FILTERING AND PAGINATION ENDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {paginatedPosts.length > 0 ? (
          paginatedPosts.map((post) => (
            <PostCard
              key={post.id as string}
              img={post.coverImage as string}
              title={post.title as string}
              subtitle={post.author as string}
              postId={post.id as string}
              url={post.url as string}
            />
          ))
        ) : (
          <p className="col-span-full text-center text-neutral-400">
            No posts match these tags.
          </p>
        )}
      </div>
    </section>
  );
}
