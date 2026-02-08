# Jira API Token (PAT) Setup Guide

This guide walks you through creating a Jira Cloud API token for use with Jira Agentic Assistant.

## Creating an API Token

1. Go to [Atlassian API Tokens](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Click **Create API token**
3. Enter a label (e.g., "Jira Agentic Assistant")
4. Click **Create**
5. Copy the token immediately — you won't be able to see it again

## Configuration

In the setup wizard, enter:

| Field | Value |
|-------|-------|
| **Host URL** | `https://your-domain.atlassian.net` |
| **Email** | The email associated with your Atlassian account |
| **API Token** | The token you just created |
| **Project Key** | The key of your Jira project (e.g., `PROJ`, `ENG`) |

## Required Permissions

The API token inherits the permissions of your Atlassian account. For full functionality, you need:

- **Read**: Browse projects, view issues (required for triage)
- **Write** (optional): Add comments, edit issues (only needed if write mode is enabled)

## Troubleshooting

### "401 Unauthorized"
- Verify your email and API token are correct
- Ensure the token hasn't been revoked
- Check that your account has access to the specified project

### "404 Project Not Found"
- Verify the project key is correct (case-sensitive)
- Ensure your account has permission to access the project

### "403 Forbidden"
- Your account may not have sufficient permissions
- Contact your Jira admin to grant project access

## Security Notes

- API tokens are stored locally in `data/db/config.json`
- The token is never sent to any service other than your Jira instance
- The `data/` directory is gitignored by default
- Tokens are masked in the web UI settings page

## Revoking a Token

If you need to revoke the token:

1. Go to [Atlassian API Tokens](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Find the token labeled for this assistant
3. Click **Revoke**
4. Update the token in Settings if you create a new one
