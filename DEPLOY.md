# Publish Vintage Photobooth

The public site is [vintage-photobooth.pages.dev](https://vintage-photobooth.pages.dev/). The source is [bkn-g/vintage-photobooth](https://github.com/bkn-g/vintage-photobooth). This is a static site. Only built assets are deployed. Camera frames and browser gallery data stay on the device.

## Existing connection

Cloudflare Pages watches the main branch of the connected GitHub repository. The build command is `npm run build`. The output directory is `dist`, relative to the repository root. The Node version is pinned in `.node-version`. No application secrets or bindings are required.

1. Run the checks described in [README](README.md).
2. Review `git status` and `git diff`. Commit the intended files including any changed lockfile. Keep private photos and local settings out of the public repository.
3. Run `git push origin main` to trigger a production deployment. Follow [Actions](https://github.com/bkn-g/vintage-photobooth/actions) and the Cloudflare Pages deployment separately.
4. Open **Workers & Pages → vintage-photobooth → Deployments** in Cloudflare. Match the deployment commit to the latest commit in GitHub.
5. Load the public HTTPS link. If the front panel offers **Update**, select it. Verify Start, camera access, Print and offline reload.

## Roll back

In the project's **Deployments** view, find the last known good production build. Select its actions menu and **Rollback to this deployment**. Check the public site again. Revert the problematic source change in Git before the next release.

## Recreate the connection

Choose Pages with Git integration in Cloudflare, authorize only the intended GitHub repository, select the main branch and use the build settings above. A separate project will have its own HTTPS address and its own browser storage. Local galleries do not move between origins.
