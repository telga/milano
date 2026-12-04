import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/payload/access'
import { displayOrderField, friendlyList, publishedCheckbox } from '@/payload/adminFields'
import { revalidateOnChange, revalidateOnDelete } from '@/payload/hooks/revalidateOnChange'

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  labels: {
    singular: 'Customer Review',
    plural: 'Customer Reviews',
  },
  defaultSort: 'sortOrder',
  admin: {
    ...friendlyList,
    useAsTitle: 'name',
    defaultColumns: ['name', 'rating', 'date', 'published'],
    listSearchableFields: ['name', 'text'],
    group: 'Marketing',
    description: 'Google reviews shown on the home page under "What our customers say". Copy them word for word.',
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'name',
      label: 'Reviewer name',
      type: 'text',
      required: true,
    },
    {
      name: 'text',
      label: 'Review',
      type: 'textarea',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'rating',
          label: 'Stars',
          type: 'number',
          required: true,
          min: 1,
          max: 5,
          defaultValue: 5,
        },
        {
          name: 'date',
          label: 'Posted on',
          type: 'date',
          admin: { date: { pickerAppearance: 'dayOnly' } },
        },
      ],
    },
    displayOrderField,
    publishedCheckbox,
  ],
  hooks: {
    afterChange: [revalidateOnChange],
    afterDelete: [revalidateOnDelete],
  },
}
