export const tools = [
  {
    name: 'observe',
    annotations: { readOnlyHint: true, openWorldHint: false },
    description: 'Read the current browser accessibility tree, frame and popup context, dialog state, and fixture download contents. Call this after navigation or when a target changes.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'screenshot',
    annotations: { readOnlyHint: true, openWorldHint: false },
    description: 'Capture the current viewport as an image. Useful for canvas, visual ordering, and layout tasks.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'action',
    annotations: { destructiveHint: false, openWorldHint: false },
    description: 'Operate the current case. Target fields: role/name (exact), text, label, or CSS selector; optional within (CSS scope), frame (1-based indexes from observe, 0 means main), nth (zero-based). For drag provide destination. Use fixture names for upload, and units of CSS pixels for scroll.',
    inputSchema: {
      type: 'object',
      required: ['kind'],
      properties: {
        kind: { enum: ['click', 'doubleClick', 'rightClick', 'hover', 'fill', 'press', 'select', 'check', 'uncheck', 'drag', 'scroll', 'upload', 'dropFiles', 'pasteClipboard', 'dialogAccept', 'dialogDismiss', 'reload', 'back', 'resize', 'switchTab'] },
        target: { $ref: '#/$defs/target' },
        destination: { $ref: '#/$defs/target' },
        value: { type: 'string', maxLength: 500 },
        files: { type: 'array', maxItems: 3, items: { enum: ['notes.txt', 'offer.txt', 'one.txt', 'two.txt', 'inventory.csv'] } },
        x: { type: 'integer', minimum: -6000, maximum: 6000 },
        y: { type: 'integer', minimum: -6000, maximum: 6000 },
        width: { type: 'integer', minimum: 320, maximum: 1600 },
        height: { type: 'integer', minimum: 480, maximum: 1200 },
        tab: { type: 'integer', minimum: 0, maximum: 3 },
      },
      $defs: {
        target: {
          type: 'object',
          properties: {
            selector: { type: 'string', maxLength: 220 },
            role: { type: 'string', maxLength: 40 },
            name: { type: 'string', maxLength: 180 },
            label: { type: 'string', maxLength: 180 },
            text: { type: 'string', maxLength: 180 },
            within: { type: 'string', maxLength: 220 },
            frame: { type: 'integer', minimum: 0, maximum: 8 },
            nth: { type: 'integer', minimum: 0, maximum: 200 },
          },
          additionalProperties: false,
        },
      },
      additionalProperties: false,
    },
  },
];
