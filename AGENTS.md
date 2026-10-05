<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep authorization roles in a dedicated `user_roles` table, never in profiles, to prevent profile-driven privilege escalation.
- Use TanStack Start server functions for app-internal database operations and reserve public server routes for external callbacks.
- Keep the storefront public and place all administrative surfaces under the integration-managed authenticated route hierarchy.
- After completing code changes, commit and push them to the connected `main` branch, then verify the Lovable project reports the new commit in sync before telling the user it is ready to publish.
