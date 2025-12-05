// Notion API Client & Utilities
// Kết nối với Notion làm CMS cho bài viết
/* eslint-disable @typescript-eslint/no-explicit-any */

import { Client } from '@notionhq/client'
import {
  BlockObjectResponse,
  PageObjectResponse,
  PartialBlockObjectResponse,
} from '@notionhq/client/build/src/api-endpoints'

// Lazy initialization của Notion client
let notionClient: Client | null = null

function getNotionClient(): Client {
  if (!notionClient) {
    const apiKey = process.env.NOTION_API_KEY
    if (!apiKey) {
      throw new Error('NOTION_API_KEY is not configured')
    }
    notionClient = new Client({ auth: apiKey })
  }
  return notionClient
}

function getDatabaseId(): string {
  const dbId = process.env.NOTION_DATABASE_ID
  if (!dbId) {
    throw new Error('NOTION_DATABASE_ID is not configured')
  }
  return dbId
}

// Types cho Notion
export interface NotionPost {
  id: string
  title: string
  slug: string
  excerpt: string
  coverImage: string | null
  tags: string[]
  category: string | null
  status: 'Draft' | 'Published' | 'Archived'
  publishedAt: string | null
  author: string | null
  featured: boolean
}

// Lấy danh sách bài viết từ Notion Database
export async function getNotionPosts(
  status?: 'Draft' | 'Published' | 'Archived'
): Promise<NotionPost[]> {
  const notion = getNotionClient()
  const databaseId = getDatabaseId()
  
  const filter = status
    ? {
        property: 'Status',
        select: { equals: status },
      }
    : undefined

  const response = await notion.databases.query({
    database_id: databaseId,
    filter,
    sorts: [
      {
        property: 'Published',
        direction: 'descending',
      },
    ],
  })

  return response.results.map((page) => parseNotionPage(page as PageObjectResponse))
}

// Lấy một bài viết theo slug
export async function getNotionPostBySlug(slug: string): Promise<NotionPost | null> {
  const notion = getNotionClient()
  const databaseId = getDatabaseId()
  
  const response = await notion.databases.query({
    database_id: databaseId,
    filter: {
      property: 'Slug',
      rich_text: { equals: slug },
    },
  })

  if (response.results.length === 0) return null
  return parseNotionPage(response.results[0] as PageObjectResponse)
}

// Lấy một bài viết theo ID
export async function getNotionPostById(pageId: string): Promise<NotionPost | null> {
  try {
    const notion = getNotionClient()
    const page = await notion.pages.retrieve({ page_id: pageId })
    return parseNotionPage(page as PageObjectResponse)
  } catch {
    return null
  }
}

// Block with children type
interface BlockWithChildren extends BlockObjectResponse {
  children?: BlockWithChildren[]
}

// Lấy nội dung blocks của một page (bao gồm cả children của nested blocks)
export async function getNotionPageContent(
  pageId: string
): Promise<BlockWithChildren[]> {
  const notion = getNotionClient()
  
  async function fetchBlocks(blockId: string): Promise<BlockWithChildren[]> {
    const blocks: BlockWithChildren[] = []
    let cursor: string | undefined

    while (true) {
      const response = await notion.blocks.children.list({
        block_id: blockId,
        start_cursor: cursor,
      })

      for (const block of response.results) {
        if (!('type' in block)) continue
        
        const fullBlock = block as BlockWithChildren
        
        // Fetch children cho các block types có nested content
        if (fullBlock.has_children) {
          fullBlock.children = await fetchBlocks(fullBlock.id)
        }
        
        blocks.push(fullBlock)
      }

      if (!response.has_more) break
      cursor = response.next_cursor ?? undefined
    }

    return blocks
  }

  return fetchBlocks(pageId)
}

// Parse Notion page thành NotionPost object
function parseNotionPage(page: PageObjectResponse): NotionPost {
  const properties = page.properties

  // Helper để lấy giá trị từ các property types khác nhau
  const getTitle = (prop: unknown): string => {
    const titleProp = prop as { title?: Array<{ plain_text: string }> }
    return titleProp?.title?.[0]?.plain_text ?? ''
  }

  const getRichText = (prop: unknown): string => {
    const richTextProp = prop as { rich_text?: Array<{ plain_text: string }> }
    return richTextProp?.rich_text?.[0]?.plain_text ?? ''
  }

  const getSelect = (prop: unknown): string | null => {
    const selectProp = prop as { select?: { name: string } | null }
    return selectProp?.select?.name ?? null
  }

  const getMultiSelect = (prop: unknown): string[] => {
    const multiSelectProp = prop as { multi_select?: Array<{ name: string }> }
    return multiSelectProp?.multi_select?.map((item) => item.name) ?? []
  }

  const getDate = (prop: unknown): string | null => {
    const dateProp = prop as { date?: { start: string } | null }
    return dateProp?.date?.start ?? null
  }

  const getCheckbox = (prop: unknown): boolean => {
    const checkboxProp = prop as { checkbox?: boolean }
    return checkboxProp?.checkbox ?? false
  }

  // Lấy cover image
  let coverImage: string | null = null
  if (page.cover) {
    if (page.cover.type === 'external') {
      coverImage = page.cover.external.url
    } else if (page.cover.type === 'file') {
      coverImage = page.cover.file.url
    }
  }

  return {
    id: page.id,
    title: getTitle(properties.Title ?? properties.Name),
    slug: getRichText(properties.Slug),
    excerpt: getRichText(properties.Excerpt ?? properties.Description),
    coverImage,
    tags: getMultiSelect(properties.Tags),
    category: getSelect(properties.Category),
    status: (getSelect(properties.Status) as NotionPost['status']) ?? 'Draft',
    publishedAt: getDate(properties.Published ?? properties.PublishedAt),
    author: getRichText(properties.Author),
    featured: getCheckbox(properties.Featured),
  }
}

// Convert Notion blocks sang HTML với styling tốt hơn
// Hỗ trợ nested blocks như columns, tables, toggles
export function renderNotionBlocks(
  blocks: BlockWithChildren[]
): string {
  const results: string[] = []
  let i = 0

  while (i < blocks.length) {
    const block = blocks[i]
    if (!('type' in block)) {
      i++
      continue
    }

    const fullBlock = block as BlockWithChildren

    switch (fullBlock.type) {
      case 'paragraph': {
        const text = renderRichText(fullBlock.paragraph.rich_text)
        if (text) results.push(`<p>${text}</p>`)
        break
      }

      case 'heading_1': {
        const text = renderRichText(fullBlock.heading_1.rich_text)
        const plainText = getPlainText(fullBlock.heading_1.rich_text)
        results.push(`<h1 title="${plainText.replace(/"/g, '&quot;')}">${text}</h1>`)
        break
      }

      case 'heading_2': {
        const text = renderRichText(fullBlock.heading_2.rich_text)
        const plainText = getPlainText(fullBlock.heading_2.rich_text)
        results.push(`<h2 title="${plainText.replace(/"/g, '&quot;')}">${text}</h2>`)
        break
      }

      case 'heading_3': {
        const text = renderRichText(fullBlock.heading_3.rich_text)
        const plainText = getPlainText(fullBlock.heading_3.rich_text)
        results.push(`<h3 title="${plainText.replace(/"/g, '&quot;')}">${text}</h3>`)
        break
      }

      case 'bulleted_list_item': {
        // Group consecutive list items
        const items: string[] = []
        while (i < blocks.length) {
          const listBlock = blocks[i] as BlockWithChildren
          if (listBlock.type !== 'bulleted_list_item') break
          let itemContent = renderRichText(listBlock.bulleted_list_item.rich_text)
          // Render nested children (nested lists)
          if (listBlock.children && listBlock.children.length > 0) {
            itemContent += renderNotionBlocks(listBlock.children)
          }
          items.push(`<li>${itemContent}</li>`)
          i++
        }
        results.push(`<ul>${items.join('')}</ul>`)
        continue // Skip i++ at end
      }

      case 'numbered_list_item': {
        // Group consecutive list items
        const items: string[] = []
        while (i < blocks.length) {
          const listBlock = blocks[i] as BlockWithChildren
          if (listBlock.type !== 'numbered_list_item') break
          let itemContent = renderRichText(listBlock.numbered_list_item.rich_text)
          // Render nested children
          if (listBlock.children && listBlock.children.length > 0) {
            itemContent += renderNotionBlocks(listBlock.children)
          }
          items.push(`<li>${itemContent}</li>`)
          i++
        }
        results.push(`<ol>${items.join('')}</ol>`)
        continue
      }

      case 'to_do': {
        const checked = (fullBlock as any).to_do.checked
        const text = renderRichText((fullBlock as any).to_do.rich_text)
        results.push(`<div class="notion-todo"><input type="checkbox" ${checked ? 'checked' : ''} disabled /><span>${text}</span></div>`)
        break
      }

      case 'code': {
        const language = fullBlock.code.language || 'text'
        const code = renderRichText(fullBlock.code.rich_text)
        const caption = fullBlock.code.caption?.[0]?.plain_text ?? ''
        results.push(`<div class="notion-code"><pre><code class="language-${language}">${escapeHtml(code)}</code></pre>${caption ? `<p class="code-caption">${caption}</p>` : ''}</div>`)
        break
      }

      case 'quote': {
        let quoteContent = renderRichText(fullBlock.quote.rich_text)
        // Quote có thể có children
        if (fullBlock.children && fullBlock.children.length > 0) {
          quoteContent += renderNotionBlocks(fullBlock.children)
        }
        results.push(`<blockquote class="notion-quote">${quoteContent}</blockquote>`)
        break
      }

      case 'callout': {
        const icon = (fullBlock as any).callout.icon?.emoji || '💡'
        let calloutContent = renderRichText(fullBlock.callout.rich_text)
        // Callout có thể có children
        if (fullBlock.children && fullBlock.children.length > 0) {
          calloutContent += renderNotionBlocks(fullBlock.children)
        }
        const color = (fullBlock as any).callout.color || 'gray_background'
        results.push(`<div class="notion-callout callout-${color}"><span class="callout-icon">${icon}</span><div class="callout-content">${calloutContent}</div></div>`)
        break
      }

      case 'divider':
        results.push('<hr class="notion-divider" />')
        break

      case 'image': {
        const imageUrl =
          fullBlock.image.type === 'external'
            ? fullBlock.image.external.url
            : fullBlock.image.file.url
        const caption = fullBlock.image.caption?.[0]?.plain_text ?? ''
        results.push(`<figure class="notion-image"><img src="${imageUrl}" alt="${caption}" loading="lazy" />${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`)
        break
      }

      case 'video': {
        const video = fullBlock as any
        const videoUrl = video.video.type === 'external'
          ? video.video.external.url
          : video.video.file.url
        // Check if YouTube
        if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
          const videoId = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)?.[1]
          if (videoId) {
            results.push(`<div class="notion-video"><iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe></div>`)
          }
        } else {
          results.push(`<div class="notion-video"><video src="${videoUrl}" controls></video></div>`)
        }
        break
      }

      case 'embed': {
        const embedUrl = (fullBlock as any).embed.url
        results.push(`<div class="notion-embed"><iframe src="${embedUrl}" frameborder="0" allowfullscreen></iframe></div>`)
        break
      }

      case 'bookmark': {
        const bookmarkUrl = (fullBlock as any).bookmark.url
        const caption = (fullBlock as any).bookmark.caption?.[0]?.plain_text ?? bookmarkUrl
        results.push(`<a href="${bookmarkUrl}" target="_blank" rel="noopener noreferrer" class="notion-bookmark"><span class="bookmark-url">${caption}</span></a>`)
        break
      }

      case 'toggle': {
        const summary = renderRichText(fullBlock.toggle.rich_text)
        let toggleContent = ''
        // Toggle có children
        if (fullBlock.children && fullBlock.children.length > 0) {
          toggleContent = renderNotionBlocks(fullBlock.children)
        }
        results.push(`<details class="notion-toggle"><summary>${summary}</summary><div class="toggle-content">${toggleContent}</div></details>`)
        break
      }

      case 'table': {
        // Render table với children (table_rows)
        const hasColumnHeader = (fullBlock as any).table.has_column_header
        let tableHead = ''
        let tableBody = ''
        
        if (fullBlock.children && fullBlock.children.length > 0) {
          fullBlock.children.forEach((row, rowIndex) => {
            if (row.type === 'table_row') {
              const cells = (row as any).table_row.cells
              
              if (hasColumnHeader && rowIndex === 0) {
                // Header row - thêm title attribute cho tooltip
                const headerCells = cells
                  .map((cell: any) => {
                    const text = renderRichText(cell)
                    const plainText = cell.map((c: any) => c.plain_text).join('')
                    return `<th title="${plainText.replace(/"/g, '&quot;')}">${text}</th>`
                  })
                  .join('')
                tableHead = `<thead><tr>${headerCells}</tr></thead>`
              } else {
                // Body rows
                const bodyCells = cells
                  .map((cell: any) => `<td>${renderRichText(cell)}</td>`)
                  .join('')
                tableBody += `<tr>${bodyCells}</tr>`
              }
            }
          })
        }
        
        results.push(`<div class="notion-table-wrapper"><table class="notion-table">${tableHead}<tbody>${tableBody}</tbody></table></div>`)
        break
      }

      case 'column_list': {
        // Render columns - column_list có children là các columns
        const columnsCount = fullBlock.children?.length || 0
        let columnsHtml = ''
        
        if (fullBlock.children && fullBlock.children.length > 0) {
          fullBlock.children.forEach((column) => {
            if (column.type === 'column' && column.children) {
              const columnContent = renderNotionBlocks(column.children)
              columnsHtml += `<div class="notion-column">${columnContent}</div>`
            }
          })
        }
        
        results.push(`<div class="notion-columns" style="--columns-count: ${columnsCount}">${columnsHtml}</div>`)
        break
      }

      case 'synced_block': {
        // Synced block - render children
        if (fullBlock.children && fullBlock.children.length > 0) {
          results.push(renderNotionBlocks(fullBlock.children))
        }
        break
      }

      case 'equation': {
        const expression = (fullBlock as any).equation.expression
        results.push(`<div class="notion-equation">\\[${expression}\\]</div>`)
        break
      }

      case 'link_preview': {
        const url = (fullBlock as any).link_preview.url
        results.push(`<a href="${url}" target="_blank" rel="noopener noreferrer" class="notion-link-preview">${url}</a>`)
        break
      }

      default:
        // Unsupported block type - try to render children if any
        if (fullBlock.children && fullBlock.children.length > 0) {
          results.push(renderNotionBlocks(fullBlock.children))
        }
        break
    }

    i++
  }

  return results.join('\n')
}

// Escape HTML characters
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

// Render rich text array thành plain text với formatting
interface RichTextItem {
  plain_text: string
  annotations: {
    bold: boolean
    italic: boolean
    strikethrough: boolean
    underline: boolean
    code: boolean
  }
  href: string | null
}

// Get plain text from rich text array (for tooltips)
function getPlainText(richText: RichTextItem[]): string {
  return richText.map((text) => text.plain_text).join('')
}

function renderRichText(richText: RichTextItem[]): string {
  return richText
    .map((text) => {
      // Escape HTML trong plain text trước
      let content = text.plain_text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')

      // Apply annotations với HTML tags
      if (text.annotations.code) content = `<code>${content}</code>`
      if (text.annotations.bold) content = `<strong>${content}</strong>`
      if (text.annotations.italic) content = `<em>${content}</em>`
      if (text.annotations.strikethrough) content = `<del>${content}</del>`
      if (text.annotations.underline) content = `<u>${content}</u>`
      
      // Links
      if (text.href) {
        const isExternal = text.href.startsWith('http')
        content = `<a href="${text.href}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>${content}</a>`
      }

      return content
    })
    .join('')
}

