import { createRelativeLink } from 'fumadocs-ui/mdx'
import { DocsBody, DocsDescription, DocsTitle } from 'fumadocs-ui/page'
import { notFound } from 'next/navigation'
import { source } from '@/lib/source'
import { getMDXComponents } from '@/mdx-components'

export default async function Page(props: { params: Promise<{ slug?: string[] }> }) {
  const params = await props.params
  const page = source.getPage(['events', ...(params.slug ?? [])])
  if (!page) {
    notFound()
  }

  const MDXContent = page.data.body

  // 왼쪽 메뉴와 목차 없이 가운데 한 줄로 읽혀요
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-10 md:px-6 md:py-16">
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mt-2">{page.data.description}</DocsDescription>
      <DocsBody>
        <MDXContent
          components={getMDXComponents({
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
    </main>
  )
}

export async function generateStaticParams() {
  return source
    .generateParams()
    .filter((params) => {
      const slug = params.slug ?? []
      return slug[0] === 'events'
    })
    .map((params) => ({
      slug: params.slug?.slice(1),
    }))
}

export async function generateMetadata(props: { params: Promise<{ slug?: string[] }> }) {
  const params = await props.params
  const page = source.getPage(['events', ...(params.slug ?? [])])
  if (!page) {
    notFound()
  }

  return {
    title: page.data.title,
    description: page.data.description,
  }
}
