import type { KrangkangDocument } from '@krangkang/core';

export interface PlaygroundPreset {
  id: string;
  label: string;
  spec: KrangkangDocument;
}

export const PRESETS: PlaygroundPreset[] = [
  {
    id: 'dashboard',
    label: 'SaaS Dashboard (Auto-Greeking)',
    spec: {
      view: 'Dashboard',
      layout: 'Sidebar',
      nodes: [
        { type: 'Breadcrumb', items: ['App', 'Analytics', 'Dashboard'] },
        {
          type: 'Grid',
          cols: 3,
          repeat: 3,
          child: { type: 'Card', metric: true },
        },
        {
          type: 'Tabs',
          id: 'dash-tabs',
          items: ['Orders', 'Revenue Chart', 'Activity'],
          children: [
            {
              type: 'Table',
              cols: ['Order ID', 'Customer', 'Status', 'Total'],
              rows: 5,
            },
            {
              type: 'Grid',
              cols: 2,
              children: [
                { type: 'ChartPlaceholder', title: 'Monthly Revenue', variant: 'line', height: 200 },
                { type: 'ChartPlaceholder', title: 'Channel Mix', variant: 'pie', height: 200 },
              ],
            },
            {
              type: 'List',
              title: 'Recent Activity',
              rows: 4,
            },
          ],
        },
      ],
    },
  },
  {
    id: 'crud-modal',
    label: 'CRUD Users + Interactive Modal',
    spec: {
      view: 'User Management',
      layout: 'Page',
      nodes: [
        {
          type: 'Navbar',
          brand: 'AdminPanel',
          items: ['Users', 'Roles', 'Audit Log'],
          actions: [
            { type: 'Button', label: '+ Add User', variant: 'primary', targetId: 'add-user-modal' },
          ],
        },
        { type: 'Breadcrumb', items: ['Home', 'Users'] },
        {
          type: 'Table',
          cols: ['Name', 'Email', 'Role', 'Status'],
          data: [
            ['Ayu Pratama', 'ayu@example.com', 'Admin', 'Active'],
            ['Budi Santoso', 'budi@example.com', 'Editor', 'Active'],
            ['Citra Lestari', 'citra@example.com', 'Viewer', 'Invited'],
          ],
        },
        {
          type: 'Modal',
          id: 'add-user-modal',
          open: false,
          title: 'Create New User',
          children: [
            {
              type: 'Form',
              children: [
                { type: 'Input', label: 'Full Name', placeholder: 'Jane Doe' },
                { type: 'Input', label: 'Email', inputType: 'email', placeholder: 'jane@company.com' },
                { type: 'Input', label: 'Role', inputType: 'select', options: ['Admin', 'Editor', 'Viewer'] },
                { type: 'Input', label: 'Send welcome invite', inputType: 'checkbox' },
                {
                  type: 'Stack',
                  direction: 'horizontal',
                  children: [
                    { type: 'Button', label: 'Save User', variant: 'primary', targetId: 'add-user-modal' },
                    { type: 'Button', label: 'Cancel', variant: 'ghost', targetId: 'add-user-modal' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    id: 'landing',
    label: 'Product Landing + Form',
    spec: {
      view: 'Product Landing',
      layout: 'Navbar',
      nodes: [
        {
          type: 'Grid',
          cols: 2,
          children: [
            {
              type: 'Stack',
              direction: 'vertical',
              children: [
                { type: 'Card', title: 'Ship Wireframes Faster', text: 'Token-efficient JSON protocol rendered via zero-dependency Web Components.' },
                {
                  type: 'Stack',
                  direction: 'horizontal',
                  children: [
                    { type: 'Button', label: 'Get Started', variant: 'primary' },
                    { type: 'Button', label: 'Live Docs', variant: 'secondary' },
                  ],
                },
              ],
            },
            { type: 'MediaPlaceholder', aspect: '16/9', label: 'Hero Product Preview' },
          ],
        },
        {
          type: 'Grid',
          cols: 3,
          repeat: 3,
          child: { type: 'Card' },
        },
        {
          type: 'Form',
          title: 'Request Early Access',
          children: [
            { type: 'Input', label: 'Work Email', inputType: 'email' },
            { type: 'Input', label: 'Use Case', inputType: 'textarea' },
            { type: 'Button', label: 'Submit Request', variant: 'primary' },
          ],
        },
      ],
    },
  },
  {
    id: 'resilient',
    label: 'Error-Resilient Fallback Demo',
    spec: {
      view: 'Resilience Test',
      layout: 'Blank',
      nodes: [
        { type: 'Page', title: 'Unknown Component Resilience', children: [
          { type: 'AlertBanner', label: 'Hallucinated component auto-boxed safely' },
          { type: 'Grid', cols: 2, children: [
            { type: 'KanbanBoard3D', label: 'AI invented this component' },
            { type: 'Card', title: 'Valid Card', text: 'Adjacent valid primitives keep rendering normally.' },
          ] },
        ] },
      ],
    },
  },
];
