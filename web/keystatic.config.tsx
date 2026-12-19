import { config, collection, fields } from '@keystatic/core'
import { keystaticStorage } from './lib/keystatic-storage'

// Every state-scoped entry points at a record in the `states` collection, so a
// new state section needs content only, no code. Offices keep the two-letter
// stateCode they already use on /contact.
const stateField = fields.relationship({
  label: 'State',
  description: 'Which state section this appears in.',
  collection: 'states',
  validation: { isRequired: true },
})

const orderField = fields.integer({
  label: 'Sort order',
  description: 'Lower numbers appear first. Leave as 100 if order does not matter.',
  defaultValue: 100,
})

const body = (label: string, description?: string) =>
  fields.markdoc({
    label,
    description,
    extension: 'md',
    options: { image: false, table: false, codeBlock: false },
  })

const cloudProject = process.env.NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT

export default config({
  storage: keystaticStorage(),
  ...(cloudProject ? { cloud: { project: cloudProject } } : {}),
  ui: {
    brand: { name: 'America Works' },
    navigation: {
      'State sections': ['states', 'faqs'],
      'Pages & listings': ['documents', 'documentGroups', 'jobs', 'services', 'events'],
      'Locations': ['offices'],
    },
  },
  collections: {
    states: collection({
      label: 'State homepages',
      path: 'content/states/*',
      slugField: 'name',
      format: { contentField: 'about' },
      schema: {
        name: fields.slug({
          name: { label: 'State name', validation: { isRequired: true } },
          slug: { label: 'Web address', description: 'Used in the URL, e.g. americaworks.com/wisconsin' },
        }),
        code: fields.text({ label: 'Two-letter state code', description: 'Matches office listings, e.g. WI', validation: { length: { min: 2, max: 2 } } }),
        legalName: fields.text({ label: 'Organization name in this state', description: 'e.g. America Works of Wisconsin, Inc.' }),
        heroEyebrow: fields.text({ label: 'Homepage eyebrow', description: 'Short label above the headline' }),
        heroHeadline: fields.text({ label: 'Homepage headline', validation: { isRequired: true } }),
        heroText: fields.text({ label: 'Homepage introduction', multiline: true }),
        heroImage: fields.text({ label: 'Homepage photo path', description: 'A photo under /images, e.g. /images/photoshoot/DSC2753.jpg' }),
        primaryCtaLabel: fields.text({ label: 'Main button text', defaultValue: 'Get started' }),
        primaryCtaUrl: fields.text({ label: 'Main button link', defaultValue: '/jobseekers-form' }),
        clientPortalLabel: fields.text({ label: 'Client portal link text', description: 'Optional link for current clients, e.g. Log in to ACCESS. Shows in the menu bar and under the homepage buttons.' }),
        clientPortalUrl: fields.text({ label: 'Client portal link', description: 'e.g. https://access.wisconsin.gov' }),
        clientPortalNote: fields.text({ label: 'Client portal note', description: 'Optional short line on the homepage, e.g. Check your benefits or upload documents.' }),
        highlights: fields.array(
          fields.object({
            value: fields.text({ label: 'Number or short fact', description: 'e.g. 5 or Free' }),
            label: fields.text({ label: 'What it means' }),
          }),
          { label: 'Homepage highlights', description: 'Up to 4. Keep each label to a few words.', itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}` }
        ),
        announcement: fields.text({ label: 'Announcement banner', description: 'Optional. Shows at the top of every page in this state section. Leave empty to hide.', multiline: true }),
        announcementUrl: fields.text({ label: 'Announcement link', description: 'Optional' }),
        applyOnlineLabel: fields.text({ label: 'Online application button text', description: 'Optional button on the How to apply page, e.g. Apply on ACCESS' }),
        applyOnlineUrl: fields.text({ label: 'Online application link', description: 'e.g. https://access.wisconsin.gov' }),
        applyInstructions: fields.text({ label: 'How to apply', description: 'Shown on the How to apply page and said by the chatbot when someone wants to sign up. Links use [text](https://...). Start a line with - for a bullet and wrap words in ** for bold.', multiline: true }),
        chatContactOffice: fields.text({ label: 'Main office for chat contact (optional)', description: 'Office file name, e.g. 34-milwaukee-northern. Leave empty to list every office in this state, with the phone number and hours of the first one.' }),
        about: body('About America Works in this state'),
      },
    }),

    faqs: collection({
      label: 'Chatbot FAQs',
      path: 'content/faqs/*',
      slugField: 'question',
      columns: ['question', 'state'],
      format: { contentField: 'answer' },
      schema: {
        question: fields.slug({ name: { label: 'Question', validation: { isRequired: true } } }),
        state: stateField,
        showOnSite: fields.checkbox({ label: 'Also show on the state homepage', defaultValue: true }),
        order: orderField,
        answer: body('Answer', 'The chatbot answers from this text first.'),
      },
    }),

    documentGroups: collection({
      label: 'Document groups',
      path: 'content/document-groups/*',
      slugField: 'title',
      columns: ['title', 'state'],
      schema: {
        title: fields.slug({ name: { label: 'Group name', description: 'e.g. Enrollment forms, Spanish documents', validation: { isRequired: true } } }),
        state: stateField,
        description: fields.text({ label: 'Short description', multiline: true }),
        order: orderField,
      },
    }),

    documents: collection({
      label: 'Documents',
      path: 'content/documents/*',
      slugField: 'title',
      columns: ['title', 'state'],
      schema: {
        title: fields.slug({ name: { label: 'Document title', validation: { isRequired: true } } }),
        state: stateField,
        group: fields.relationship({ label: 'Group', collection: 'documentGroups', validation: { isRequired: true } }),
        file: fields.file({
          label: 'File (PDF or Word)',
          directory: 'public/state-documents',
          publicPath: '/state-documents/',
          validation: { isRequired: true },
        }),
        description: fields.text({ label: 'Short description', multiline: true }),
        order: orderField,
      },
    }),

    jobs: collection({
      label: 'Job postings',
      path: 'content/jobs/*',
      slugField: 'title',
      columns: ['title', 'employer', 'closingDate'],
      format: { contentField: 'details' },
      schema: {
        title: fields.slug({ name: { label: 'Job title', validation: { isRequired: true } } }),
        state: stateField,
        employer: fields.text({ label: 'Employer', validation: { isRequired: true } }),
        location: fields.text({ label: 'Location', description: 'City, or Remote' }),
        employmentType: fields.select({
          label: 'Type',
          options: [
            { label: 'Full-time', value: 'Full-time' },
            { label: 'Part-time', value: 'Part-time' },
            { label: 'Temporary', value: 'Temporary' },
            { label: 'Seasonal', value: 'Seasonal' },
            { label: 'Internship', value: 'Internship' },
          ],
          defaultValue: 'Full-time',
        }),
        pay: fields.text({ label: 'Pay', description: 'Optional, e.g. $18-$21/hour' }),
        summary: fields.text({ label: 'One-line summary', multiline: true }),
        applyUrl: fields.url({ label: 'Apply link', description: 'Where to apply. Leave empty to send people to the America Works sign-up form.' }),
        postedDate: fields.date({ label: 'Posted date', defaultValue: { kind: 'today' } }),
        closingDate: fields.date({ label: 'Closing date', description: 'Optional. The posting disappears from the site after this date.' }),
        details: body('Full description'),
      },
    }),

    services: collection({
      label: 'Services and trainings',
      path: 'content/services/*',
      slugField: 'title',
      columns: ['title', 'kind', 'state'],
      format: { contentField: 'details' },
      schema: {
        title: fields.slug({ name: { label: 'Title', validation: { isRequired: true } } }),
        state: stateField,
        kind: fields.select({
          label: 'Type',
          options: [
            { label: 'Service', value: 'service' },
            { label: 'Training', value: 'training' },
          ],
          defaultValue: 'service',
        }),
        icon: fields.select({
          label: 'Icon',
          options: [
            { label: 'Briefcase', value: 'briefcase' },
            { label: 'Graduation cap', value: 'graduation-cap' },
            { label: 'Handshake', value: 'handshake' },
            { label: 'File', value: 'file-text' },
            { label: 'Heart', value: 'heart' },
            { label: 'Users', value: 'users' },
            { label: 'Laptop', value: 'laptop' },
            { label: 'Car', value: 'car' },
            { label: 'Baby', value: 'baby' },
            { label: 'Home', value: 'home' },
            { label: 'Coins', value: 'hand-coins' },
            { label: 'Shield', value: 'shield' },
          ],
          defaultValue: 'briefcase',
        }),
        summary: fields.text({ label: 'Short summary', multiline: true, validation: { isRequired: true } }),
        schedule: fields.text({ label: 'Schedule', description: 'Optional, e.g. Tuesdays 10am-12pm' }),
        order: orderField,
        details: body('More detail'),
      },
    }),

    events: collection({
      label: 'Events and announcements',
      path: 'content/events/*',
      slugField: 'title',
      columns: ['title', 'date', 'state'],
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title', validation: { isRequired: true } } }),
        state: fields.relationship({
          label: 'State',
          description: 'Optional. Pick a state to also show this on that state section. Leave empty for national events.',
          collection: 'states',
        }),
        type: fields.text({ label: 'Label', description: 'e.g. Job Fair, Workshop, Announcement' }),
        category: fields.select({
          label: 'Category',
          options: [
            { label: 'Job fair', value: 'job-fair' },
            { label: 'Workshop', value: 'workshop' },
            { label: 'Training', value: 'training' },
            { label: 'Networking', value: 'networking' },
            { label: 'Announcement', value: 'announcement' },
            { label: 'Hiring event', value: 'hiring' },
            { label: 'Other', value: 'other' },
          ],
          defaultValue: 'workshop',
        }),
        featured: fields.checkbox({ label: 'Featured', defaultValue: false }),
        date: fields.date({ label: 'Date', validation: { isRequired: true } }),
        time: fields.text({ label: 'Time', description: 'e.g. 10:00 AM - 2:00 PM' }),
        location: fields.text({ label: 'Location' }),
        description: fields.text({ label: 'Short description', multiline: true }),
        content: body('Details', 'An intro sentence, then a bulleted list works best.'),
      },
    }),

    offices: collection({
      label: 'Offices',
      path: 'content/offices/*',
      slugField: 'title',
      columns: ['title', 'city', 'stateCode'],
      format: { contentField: 'body' },
      schema: {
        title: fields.slug({ name: { label: 'Office name', validation: { isRequired: true } } }),
        address: fields.text({ label: 'Street address', validation: { isRequired: true } }),
        city: fields.text({ label: 'City', validation: { isRequired: true } }),
        state: fields.text({ label: 'State name', description: 'e.g. Wisconsin' }),
        stateCode: fields.text({ label: 'State code', description: 'e.g. WI', validation: { length: { min: 2, max: 2 } } }),
        zip: fields.text({ label: 'ZIP code' }),
        phone: fields.text({ label: 'Phone' }),
        fax: fields.text({ label: 'Fax' }),
        email: fields.text({ label: 'Email' }),
        hours: fields.text({ label: 'Hours' }),
        notes: fields.text({ label: 'Notes', multiline: true }),
        lat: fields.number({ label: 'Map latitude', step: 0.000001 }),
        lng: fields.number({ label: 'Map longitude', step: 0.000001 }),
        directoryOnly: fields.checkbox({ label: 'Directory only', description: 'Partner site listed on /contact but not used for chatbot or intake routing.', defaultValue: false }),
        body: body('Extra details'),
      },
    }),
  },
})
