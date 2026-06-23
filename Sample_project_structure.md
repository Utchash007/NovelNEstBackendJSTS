src/
├── config/           # Configuration and environment
│   ├── index.js
│   └── database.js
├── controllers/      # Request handlers
│   ├── userController.js
│   └── orderController.js
├── services/         # Business logic
│   ├── userService.js
│   └── orderService.js
├── models/           # Data models
│   ├── User.js
│   └── Order.js
├── routes/           # Route definitions
│   ├── index.js
│   ├── userRoutes.js
│   └── orderRoutes.js
├── middleware/       # Custom middleware
│   ├── auth.js
│   ├── errorHandler.js
│   └── validate.js
├── utils/            # Helper functions
│   ├── logger.js
│   └── response.js
├── validators/       # Request validation schemas
│   ├── userValidator.js
│   └── orderValidator.js
└── app.js            # Express app setup