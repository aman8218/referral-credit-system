import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Referral & Credit System API',
      version: '1.0.0',
      description: `
        A comprehensive API for managing user referrals, credits, and purchases.
        
        ## Features
        - User authentication with JWT
        - Referral code generation and tracking
        - Credit reward system
        - Purchase management
        - Dashboard analytics
        
        ## Business Logic
        - When a new user registers with a referral code, a pending referral is created
        - On the referred user's first purchase, both referrer and referred user earn 2 credits
        - Subsequent purchases do not earn additional referral credits
        - All operations are secured with JWT authentication
      `,
      contact: {
        name: 'API Support',
        email: 'support@example.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server'
      },
      {
        url: 'https://your-production-url.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'User ID'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address'
            },
            name: {
              type: 'string',
              description: 'User full name'
            },
            referralCode: {
              type: 'string',
              description: 'Unique referral code for this user'
            },
            credits: {
              type: 'number',
              description: 'Total credits earned'
            },
            hasPurchased: {
              type: 'boolean',
              description: 'Whether user has made a purchase'
            },
            referredBy: {
              type: 'string',
              nullable: true,
              description: 'Referral code of the user who referred them'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Account creation date'
            }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password', 'name'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com'
            },
            password: {
              type: 'string',
              minLength: 6,
              example: 'password123'
            },
            name: {
              type: 'string',
              example: 'John Doe'
            },
            referralCode: {
              type: 'string',
              example: 'LINA1234',
              description: 'Optional referral code from another user'
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com'
            },
            password: {
              type: 'string',
              example: 'password123'
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string'
            },
            token: {
              type: 'string',
              description: 'JWT token for authentication'
            },
            user: {
              $ref: '#/components/schemas/User'
            }
          }
        },
        PurchaseRequest: {
          type: 'object',
          properties: {
            productName: {
              type: 'string',
              example: 'Digital Course',
              default: 'Digital Product'
            },
            amount: {
              type: 'number',
              example: 100,
              minimum: 0
            }
          }
        },
        Purchase: {
          type: 'object',
          properties: {
            id: {
              type: 'string'
            },
            productName: {
              type: 'string'
            },
            amount: {
              type: 'number'
            },
            creditsEarned: {
              type: 'number',
              description: 'Credits earned from this purchase'
            },
            referralCredited: {
              type: 'boolean',
              description: 'Whether referral credits were awarded'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        DashboardStats: {
          type: 'object',
          properties: {
            totalReferrals: {
              type: 'number',
              description: 'Total number of users referred'
            },
            convertedReferrals: {
              type: 'number',
              description: 'Number of referred users who made a purchase'
            },
            totalCreditsEarned: {
              type: 'number',
              description: 'Total credits earned from referrals'
            }
          }
        },
        Referral: {
          type: 'object',
          properties: {
            id: {
              type: 'string'
            },
            name: {
              type: 'string',
              description: 'Name of referred user'
            },
            email: {
              type: 'string',
              description: 'Email of referred user'
            },
            status: {
              type: 'string',
              enum: ['pending', 'converted'],
              description: 'Referral status'
            },
            creditsAwarded: {
              type: 'boolean',
              description: 'Whether credits have been awarded'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            convertedAt: {
              type: 'string',
              format: 'date-time',
              nullable: true
            }
          }
        },
        DashboardResponse: {
          type: 'object',
          properties: {
            user: {
              $ref: '#/components/schemas/User'
            },
            stats: {
              $ref: '#/components/schemas/DashboardStats'
            },
            referrals: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Referral'
              }
            },
            referralLink: {
              type: 'string',
              description: 'Full referral link to share'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message'
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User registration and login endpoints'
      },
      {
        name: 'Dashboard',
        description: 'User dashboard and profile endpoints'
      },
      {
        name: 'Purchases',
        description: 'Purchase management endpoints'
      },
      {
        name: 'Health',
        description: 'Health check endpoint'
      }
    ]
  },
  apis: ['./src/routes/*.ts', './src/server.ts']
};

export const swaggerSpec = swaggerJsdoc(options);