/* eslint-disable @next/next/no-img-element */
import React, { Suspense } from "react";
import { client } from "@/sanity/lib/client";
import {
  PLAYLIST_BY_SLUG_QUERY,
  STARTUP_BY_ID_QUERY,
} from "@/sanity/lib/queries";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import markdownit from "markdown-it";
import { Skeleton } from "@/components/ui/skeleton";
import View from "@/components/View";
import StartupCard, { StartupTypeCard } from "@/components/StartupCard";

const md = markdownit();

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const id = (await params).id;

  const [post, { select: editorPosts }] = await Promise.all([
    client.fetch(STARTUP_BY_ID_QUERY, { id }),
    client.fetch(PLAYLIST_BY_SLUG_QUERY, {
      slug: "editor-picks",
    }),
  ]);

  // const post = await client.fetch(STARTUP_BY_ID_QUERY, { id });
  // const { select: editorPosts } = await client.fetch(PLAYLIST_BY_SLUG_QUERY, {
  //   slug: "editor-picks",
  // });

  if (!post) return notFound();

  const parsedContent = md.render(post?.pitch || "");

  return (
    <>
      <section className="pink_container !min-h-[230px]">
        <p className="tag">{formatDate(post?._createdAt)}</p>
        <h1 className="text-3xl">{post.title}</h1>
        <p className="sub-heading !max-w-5xl">{post.description}</p>
      </section>

      <section className="section_container">
        <img
          src={post.image || "/logo.png"}
          alt={post.title || "Startup"}
          className="w-full h-auto rounded-xl"
        />

        <div className="space-y-5 mt-10 max-w-4xl mx-auto">
          <div className="flex-between gap-5">
            <div className="flex gap-2 items-center mb-3">
              {post.author?._id ? (
                <Link href={`/user/${post.author._id}`}>
                  <Image
                    src={post.author.image || "/logo.png"}
                    alt={post.author.name || "Author"}
                    width={64}
                    height={64}
                    unoptimized={Boolean(post.author.image)}
                    className="rounded-full drop-shadow-lg"
                  />
                </Link>
              ) : (
                <Image
                  src="/logo.png"
                  alt="Unknown author"
                  width={64}
                  height={64}
                  className="rounded-full drop-shadow-lg"
                />
              )}

              <div>
                {post.author?._id ? (
                  <Link href={`/user/${post.author._id}`}>
                    <p className="text-20-medium">
                      {post.author.name || "Unknown author"}
                    </p>
                  </Link>
                ) : (
                  <p className="text-20-medium">Unknown author</p>
                )}
                {post.author?.username && (
                  <p className="text-16-medium !text-black-300">
                    @{post.author.username}
                  </p>
                )}
              </div>
            </div>

            <p className="category-tag">{post.category}</p>
          </div>

          <h3 className="text-30-bold">Pitch Details</h3>
          {parsedContent ? (
            <article
              className="prose max-w-4xl font-work-sans break-all"
              dangerouslySetInnerHTML={{ __html: parsedContent }}
            />
          ) : (
            <p className="no-result">No details provided</p>
          )}
        </div>

        <hr className="divider" />

        {editorPosts?.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <p className="text-30-semibold">Editor Picks</p>

            <ul className="mt-7 card_grid-sm">
              {editorPosts.map((post: StartupTypeCard, i: number) => (
                <StartupCard key={i} post={post} />
              ))}
            </ul>
          </div>
        )}

        <Suspense fallback={<Skeleton className="view_skeleton" />}>
          <View id={id} />
        </Suspense>
      </section>
    </>
  );
};

export default page;
