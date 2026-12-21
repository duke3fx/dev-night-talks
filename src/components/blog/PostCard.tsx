import { CalendarsIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { TransitionLink } from "@/components/layout/TransitionLink"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { formatPostDate } from "@/lib/blog"
import type { BlogPostMeta } from "@/types/blog"

type PostCardProps = {
  post: BlogPostMeta
}

export function PostCard({ post }: PostCardProps) {
  return (
    <TransitionLink to={`/blog/${post.slug}`} className="group no-underline">
      <Card className="h-full">
        {post.coverImage && (
          <img
            src={post.coverImage}
            alt=""
            className="aspect-video w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
            loading="lazy"
            onError={(event) => {
              event.currentTarget.hidden = true
            }}
          />
        )}
        <CardHeader>
          <CardTitle>
            <h3>{post.title}</h3>
          </CardTitle>
          <CardDescription>{post.excerpt}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </CardContent>
        <CardFooter className="mt-auto gap-2">
          <HugeiconsIcon icon={CalendarsIcon} className="size-3.5" strokeWidth={2} aria-hidden />
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
        </CardFooter>
      </Card>
    </TransitionLink>
  )
}
