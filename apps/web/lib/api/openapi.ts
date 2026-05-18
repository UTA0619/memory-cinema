export function createOpenApiSchema() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'Memory Cinema API',
      version: '1.0.0',
      description:
        'API for the Memory Cinema platform — create, render, and share cinematic memory videos.',
    },
    servers: [
      {
        url: process.env.NEXT_PUBLIC_APP_URL ?? 'https://app.memorycinema.com',
        description: 'Production',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        ApiError: {
          type: 'object',
          properties: {
            data: { nullable: true, example: null },
            error: {
              type: 'object',
              properties: {
                message: { type: 'string' },
                code: { type: 'string' },
              },
              required: ['message'],
            },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/api/memories': {
        get: {
          summary: 'List memories',
          operationId: 'listMemories',
          tags: ['Memories'],
          parameters: [
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
            { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
          ],
          responses: {
            '200': { description: 'List of memories' },
            '401': {
              description: 'Unauthorized',
              content: {
                'application/json': { schema: { $ref: '#/components/schemas/ApiError' } },
              },
            },
          },
        },
        post: {
          summary: 'Create a memory',
          operationId: 'createMemory',
          tags: ['Memories'],
          responses: {
            '201': { description: 'Created memory' },
            '401': { description: 'Unauthorized' },
          },
        },
      },
      '/api/render': {
        post: {
          summary: 'Enqueue a render job',
          operationId: 'enqueueRender',
          tags: ['Render'],
          responses: {
            '202': { description: 'Render job accepted' },
            '401': { description: 'Unauthorized' },
            '429': { description: 'Rate limit exceeded' },
          },
        },
      },
      '/api/share/{shareId}': {
        get: {
          summary: 'Fetch a shared memory',
          operationId: 'getShare',
          tags: ['Share'],
          parameters: [{ name: 'shareId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Shared memory data' },
            '404': { description: 'Not found' },
          },
        },
      },
    },
  } as const
}
