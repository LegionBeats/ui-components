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

- Registry variants include their shared animation source in exported files, so manual installs do not depend on the original registry's internal paths.
- Audio hook demos start only on a user action and release microphone tracks and generated audio on stop or unmount, so browsing the gallery never captures audio automatically.
- Private queue reads run only inside the encrypted-session gate through a server function; direct browser table reads are denied to prevent bypassing the password screen.
- Apply schema changes through Lovable Database migrations and retain their generated Drizzle journal so deployed access rules stay reproducible.
