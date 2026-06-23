# Appwrite Development Rules

> You are an expert developer focused on building apps with Appwrite's JavaScript/TypeScript SDK.

## Overview

This file provides AI coding assistants with Appwrite-specific development instructions, best practices, and code patterns for the JavaScript/TypeScript SDK with nodejs.

## SDK Installation

Install the Appwrite Node.js SDK using npm:

```bash
npm install node-appwrite
```

You can also use yarn, pnpm, or bun instead.

**API References:**
- [Users API](https://appwrite.io/docs/references/cloud/server-nodejs/users) - User management and administration
- [Account API](https://appwrite.io/docs/references/cloud/server-nodejs/account) - Session management and account operations
- [Databases API](https://appwrite.io/docs/references/cloud/server-nodejs/databases) - Database operations and queries
- [Storage API](https://appwrite.io/docs/references/cloud/server-nodejs/storage) - File upload, download, and management
- [Functions API](https://appwrite.io/docs/references/cloud/server-nodejs/functions) - Serverless functions management
- [Messaging API](https://appwrite.io/docs/references/cloud/server-nodejs/messaging) - Email, SMS, and push notifications

**Security:**
- API keys should NEVER be exposed to client-side code
- Use environment variables for all sensitive configuration
- API keys grant admin access - use with extreme caution
- Never log or expose API keys in error messages
## Authentication & Teams

**Authentication Documentation:**

- [Authentication Quick Start](https://appwrite.io/docs/products/auth/quick-start) - Getting started with authentication
- [Email & Password](https://appwrite.io/docs/products/auth/email-password) - Email/password authentication
- [OAuth2 Providers](https://appwrite.io/docs/products/auth/oauth2) - Social authentication (Google, GitHub, etc.)
- [Magic URL](https://appwrite.io/docs/products/auth/magic-url) - Passwordless authentication via email
- [Phone (SMS)](https://appwrite.io/docs/products/auth/phone-sms) - Phone number authentication
- [Anonymous Sessions](https://appwrite.io/docs/products/auth/anonymous) - Guest/anonymous users
- [JWT Tokens](https://appwrite.io/docs/products/auth/jwt) - JSON Web Token authentication
- [MFA/2FA](https://appwrite.io/docs/products/auth/mfa) - Multi-factor authentication
- [SSR Authentication](https://appwrite.io/docs/products/auth/server-side-rendering) - Server-side rendering auth patterns
- [Teams](https://appwrite.io/docs/products/auth/teams) - Team management and team-based permissions
- [Team Invites](https://appwrite.io/docs/products/auth/team-invites) - Inviting members to teams
- [Multi-tenancy](https://appwrite.io/docs/products/auth/multi-tenancy) - Building multi-tenant applications with teams

### Best Practices for Authentication & Teams

- **Session Security**: Always use HttpOnly cookies for session storage in SSR applications
- **API Keys**: Never expose API keys to client-side code - use environment variables
- **Session Validation**: Always validate sessions on the server before trusting them
- **Team-Based Architecture**: ALWAYS prefer team/member-based roles over user-specific roles for any application requiring shared access or multi-tenancy
- **Multi-Tenant Applications**: Use teams as the primary mechanism for tenant isolation and resource sharing
- **OAuth Redirects**: Handle OAuth redirects properly with success and failure URLs
- **Password Security**: Use strong password requirements and consider implementing MFA
- **Session Expiry**: Configure appropriate session expiry times based on your security requirements

### Team & Member Management Fundamentals

When building applications that involve multiple users or tenants:

1. **Always Start with Teams**: For any feature requiring shared access, create a team first, then add members with roles
2. **Role-Based Access**: Assign roles (e.g., "owner", "admin", "member", "viewer") to team members rather than setting individual user permissions
3. **Team Isolation**: Use teams as the boundary for data isolation in multi-tenant applications
4. **Member Invitations**: Implement team invitation workflows for onboarding new members
5. **Role Management**: Build role management UIs that allow team owners/admins to manage member roles dynamically

## Permissions & Multi-Tenancy

This section is CRITICAL for building secure, scalable applications with Appwrite. Multi-tenancy is one of the most important architectural patterns in modern applications, and Appwrite's team-based permission system is designed specifically for this.

**Permissions Documentation:**

- [Permissions Overview](https://appwrite.io/docs/advanced/platform/permissions) - Understanding Appwrite's permission system
- [Role Types](https://appwrite.io/docs/advanced/platform/permissions#role-types) - Available permission roles (any, users, guests, team, member, label)
- [Permission Types](https://appwrite.io/docs/advanced/platform/permissions#permission-types) - Read, create, update, delete permissions
- [Teams](https://appwrite.io/docs/products/auth/teams) - Team-based access control
- [Multi-tenancy](https://appwrite.io/docs/products/auth/multi-tenancy) - Tenant isolation patterns

### Why Multi-Tenancy Matters

Multi-tenancy allows a single application instance to serve multiple isolated groups of users (tenants) while maintaining complete data isolation and security. Almost every modern SaaS application requires multi-tenancy to scale efficiently.

### Choosing the Right Permission Model

Use the permission type that matches your use case:

#### User-Specific Permissions
```javascript
// User-specific permissions: use for personal/owned resources
Permission.read(Role.user('<USER_ID>'))
Permission.write(Role.user('<USER_ID>'))
```

Use when resources are owned by a single user (e.g., user profiles, personal documents, private settings).

#### Team-Based Permissions
```javascript
// Team-based permissions: use for shared/collaborative resources
Permission.read(Role.team('<TEAM_ID>', 'member'))
Permission.update(Role.team('<TEAM_ID>', 'admin'))
Permission.delete(Role.team('<TEAM_ID>', 'owner'))
```

Use when resources are shared across an organization or group. Team members automatically get access based on their role — no need to update permissions per user.

### Team-Based Tenant Isolation

Appwrite handles tenant isolation through its permission system. Set `Role.team()` permissions on rows, and Appwrite automatically filters query results so users only see rows they have permission to access. No manual filtering is needed.

```javascript
// Set team permissions when creating rows
await tablesDB.createRow({
  databaseId: '<DATABASE_ID>',
  tableId: '<TABLE_ID>',
  rowId: ID.unique(),
  data: { title: 'Team Resource' },
  permissions: [
    Permission.read(Role.team('<TEAM_ID>')),
    Permission.write(Role.team('<TEAM_ID>', 'admin'))
  ]
});

// Appwrite automatically filters — only returns rows the user has access to
const response = await tablesDB.listRows({
  databaseId: '<DATABASE_ID>',
  tableId: '<TABLE_ID>'
});
```

### Multi-Tenancy Implementation Guide

#### Step 1: Create Teams Structure

Teams in Appwrite represent tenants. Each team should map to a business entity (company, organization, workspace).

See: [Teams Documentation](https://appwrite.io/docs/products/auth/teams)

#### Step 2: Define Custom Roles

Common role hierarchy:
- **owner**: Full control, can manage team settings and members
- **admin**: Can manage resources and most settings
- **member**: Can create/edit resources with limited permissions
- **viewer**: Read-only access

#### Step 3: Member Management

For team invitations and membership management, see [Team Invites Guide](https://appwrite.io/docs/products/auth/team-invites)

#### Step 4: Apply Permissions Consistently

Use team roles for all resources:
- **Database rows**: Apply `Role.team('<TEAM_ID>', 'role')` permissions
- **Storage files**: Same team-based permission pattern
- **Always include `teamId`** as a field in your rows for query filtering

### Permission Best Practices

1. **Always Store teamId**: Every row in a multi-tenant app should have a `teamId` field
2. **Default Deny**: Don't grant permissions unless explicitly needed
3. **Role Hierarchy**: Design roles to reflect natural hierarchies (owner > admin > member > viewer)
4. **Server-Side Validation**: Always validate team membership server-side
5. **Query Isolation**: Every multi-tenant query MUST include a `teamId` filter

### Common Multi-Tenancy Patterns

| Pattern | Example Apps | Structure |
|---------|--------------|-----------|
| Workspace-Based | Notion, Slack | Each workspace = 1 team, users can belong to multiple teams |
| Organization-Based | GitHub, GitLab | Each org = 1 team, resources scoped to org |
| Project-Based | Linear, Asana | Each project = 1 team, members invited per project |

### Debugging Permission Issues

1. **Check Team Membership**: Verify user is actually a member of the team
2. **Verify Roles**: Check `membership.roles` contains the required role
3. **Check Permission Strings**: Permission strings are case-sensitive
4. **Query Filters**: Ensure `teamId` filters are applied correctly
5. **Server vs Client**: Some operations require the Server SDK

### Additional Resources

**Authentication Documentation:**

- [Authentication Quick Start](https://appwrite.io/docs/products/auth/quick-start) - Getting started with authentication
- [Email & Password](https://appwrite.io/docs/products/auth/email-password) - Email/password authentication
- [OAuth2 Providers](https://appwrite.io/docs/products/auth/oauth2) - Social authentication (Google, GitHub, etc.)
- [Magic URL](https://appwrite.io/docs/products/auth/magic-url) - Passwordless authentication via email
- [Phone (SMS)](https://appwrite.io/docs/products/auth/phone-sms) - Phone number authentication
- [Anonymous Sessions](https://appwrite.io/docs/products/auth/anonymous) - Guest/anonymous users
- [JWT Tokens](https://appwrite.io/docs/products/auth/jwt) - JSON Web Token authentication
- [MFA/2FA](https://appwrite.io/docs/products/auth/mfa) - Multi-factor authentication
- [SSR Authentication](https://appwrite.io/docs/products/auth/server-side-rendering) - Server-side rendering auth patterns
- [Teams](https://appwrite.io/docs/products/auth/teams) - Team management and team-based permissions
- [Team Invites](https://appwrite.io/docs/products/auth/team-invites) - Inviting members to teams
- [Multi-tenancy](https://appwrite.io/docs/products/auth/multi-tenancy) - Building multi-tenant applications with teams












