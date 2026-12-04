import type { CollectionConfig } from 'payload'
import {
  BoldFeature,
  FixedToolbarFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnderlineFeature,
  UnorderedListFeature,
  buildEditorState,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import type { DefaultNodeTypes } from '@payloadcms/richtext-lexical'

import { anyone, authenticated } from '@/payload/access'
import { revalidateOnChange, revalidateOnDelete } from '@/payload/hooks/revalidateOnChange'
import { displayOrderField, friendlyList, photoCell, publishedCheckbox } from '@/payload/adminFields'

export const Promotions: CollectionConfig = {
  slug: 'promotions',
  labels: {
    singular: 'Promotion',
    plural: 'Promotions',
  },
  defaultSort: 'sortOrder',
  admin: {
    ...friendlyList,
    useAsTitle: 'title',
    defaultColumns: ['title', 'image', 'published'],
    listSearchableFields: ['title', 'subtitle'],
    group: 'Marketing',
    description: 'Special offers shown on the Promotions page.',
  },
  hooks: {
    afterChange: [revalidateOnChange],
    afterDelete: [revalidateOnDelete],
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'title',
      label: 'Title',
      type: 'text',
      required: true,
    },
    {
      name: 'subtitle',
      label: 'Subtitle (optional)',
      type: 'text',
    },
    {
      name: 'details',
      label: 'Details',
      type: 'richText',
      editor: lexicalEditor({
        features: [
          ParagraphFeature(),
          BoldFeature(),
          ItalicFeature(),
          UnderlineFeature(),
          UnorderedListFeature(),
          OrderedListFeature(),
          LinkFeature({ enabledCollections: [] }),
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ],
      }),
      admin: {
        description: 'Use the toolbar for bold, italics, bullet or numbered lists, and links.',
      },
      hooks: {
        // ponytail: promotions saved before rich text keep plain `body`; show it here until re-saved.
        afterRead: [({ value, data }) => value ?? plainTextToEditorState(data?.body)],
      },
    },
    {
      // Legacy plain-text details, superseded by `details`. Kept so existing rows are not lost.
      name: 'body',
      type: 'textarea',
      admin: { hidden: true },
    },
    {
      name: 'image',
      label: 'Photo',
      type: 'upload',
      relationTo: 'media',
      admin: {
        components: photoCell,
      },
    },
    displayOrderField,
    publishedCheckbox,
  ],
}

/** One paragraph per blank-line-separated block; single newlines become line breaks. */
export function plainTextToEditorState(text: unknown) {
  if (typeof text !== 'string' || !text.trim()) return null
  return buildEditorState<DefaultNodeTypes>({
    nodes: text
      .trim()
      .split(/\n\s*\n/)
      .map((block) => ({
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        textStyle: '',
        children: block.split('\n').flatMap((line, i) => [
          ...(i ? [{ type: 'linebreak', version: 1 } as const] : []),
          { type: 'text', version: 1, text: line, format: 0, detail: 0, mode: 'normal', style: '' } as const,
        ]),
      })),
  })
}
