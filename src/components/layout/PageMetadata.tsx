import { useLocation } from "react-router-dom"

import { pageMetadata } from "@/lib/site"

export function PageMetadata() {
  const { pathname } = useLocation()
  const { title, description, image, url, missing, type, schema } = pageMetadata(pathname.replace(/\/+$/, "") || "/")
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      {missing ? <meta name="robots" content="noindex" /> : <link rel="canonical" href={url} />}
      <meta property="og:locale" content="es_MX" />
      <meta property="og:site_name" content="Dev Night Talks" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />}
    </>
  )
}
