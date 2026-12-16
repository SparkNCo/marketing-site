import SquaresGridLayout from "../layouts/GridLayout.tsx";
import { blogSlugFromUrl } from "../../lib/contentfulPost";

const squaresConfig = [
  { id: "post-card-1", right: 9, top: 8.17, width: 1, height: 1, color: "var(--text)" },
  { id: "post-card-2", right: 0, top: 11.17, width: 9.96, height: 1, color: "var(--text)" },
  { id: "post-card-3", right: 7, top: 10.17, width: 2, height: 1, color: "var(--text)" },
  { id: "post-card-4", right: 5, top: 8.17, width: 1, height: 1, color: "var(--text)" },
  { id: "post-card-5", right: 4, top: 9.17, width: 2, height: 1, color: "var(--text)" },
  { id: "post-card-6", right: 2, top: 5.17, width: 2, height: 2, color: "var(--text)" },
  { id: "post-card-7", right: 2, top: 4.17, width: 1, height: 1, color: "var(--text)" },
  { id: "post-card-8", right: 0, top: 10.17, width: 6, height: 1, color: "var(--text)" },
  { id: "post-card-9", right: 0, top: 7.17, width: 2, height: 2, color: "var(--text)" },
  { id: "post-card-10", right: 0, top: 9.17, width: 2, height: 1, color: "var(--text)" },
];

type PostCardProps = {
  img: string;
  title: string;
  subtitle: string;
  postId: string;
  url: string;
};

export default function PostCard({ img, title, url }: Readonly<PostCardProps>) {
  // No url in Contentful: show the card without a link instead of /blog/null.
  const slug = blogSlugFromUrl(url);
  const href = slug ? `/blog/${slug}` : undefined;

  return (
    <article className=" w-full m:w-[275px] h-[387px] overflow-hidden shadow-lg bg-text title-white flex flex-col mx-auto ">
      <div className="h-[80%] ">
        <SquaresGridLayout
          squares={squaresConfig}
          background="var(--text)"
          width="100%"
          cellSize={23}
          className="h-[280px] w-full bg-cover "
          indexLayout={1}
          indexComponent={0}
        >
          <a
            href={href}
            aria-label={title}
            className="block h-[280px] w-full bg-cover "
            style={{ backgroundImage: `url(${img})` }}
          />
        </SquaresGridLayout>
      </div>

      <div className="h-full p-4 flex flex-col  ">
        <div className="flex flex-col text-right gap-2">
          <a
            href={href}
            className="
    text-body font-light text-base
    hover:text-base transition-colors font-medium
  "
          >
            {title}
          </a>

          <span className="text-smalltext font-light text-base font-medium">
            5 min read &gt;
          </span>
        </div>
      </div>
    </article>
  );
}
