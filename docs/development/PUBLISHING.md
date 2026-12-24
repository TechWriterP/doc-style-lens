# Publish Doc Style Lens on GitHub Pages

Doc Style Lens runs entirely in the browser, so GitHub Pages can host it as a static site. Reviews still run on each writer's computer. The site sends no document text anywhere, and a Content Security Policy blocks network requests from the page.

## What's published

The build writes the online version to `app/site`:

| File | Purpose |
|---|---|
| `index.html` | The app. It's the same page as `app/docstylelens.html`, plus links to the manifest and icons. |
| `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Let the browser install Doc Style Lens as an app. |
| `sw.js` | A service worker that keeps the app's own files so the installed app opens without a network connection. |
| `SAX-LICENSE.md`, `MARKED-LICENSE.md` | Licenses for the bundled parsers. |

Only this folder is published. The rest of the repository isn't part of the site.

The `archive/` folder isn't pushed to GitHub at all: `.gitignore` excludes it, because its research files contain text extracted from the Microsoft Writing Style Guide. Keep it on your computer. The build, the checks, and the site don't need it. Before your first push, run `git status --ignored` and confirm that `archive/` is listed as ignored.

## Before you start

- Decide whether the repository is public or private. On the GitHub Free plan, GitHub Pages publishes only from public repositories. Publishing from a private repository needs a paid plan, and restricting who can open the site needs GitHub Enterprise Cloud.
- A public site is public distribution. Read the independence and trademark notice in the [README](../../README.md#independence-and-trademarks), and check with your legal or compliance team if you're unsure.
- To keep your personal email address out of public commits, turn on **Keep my email addresses private** in your GitHub email settings and use the `noreply` address that GitHub shows for commits.

## Publish for the first time

1. Run the checks and commit the build outputs:

   ```sh
   cd app
   python3 compile.py
   cd ..
   python3 verify.py
   ```

2. Create a repository on GitHub. Don't add a README or license file, because the project already has them.
3. From the project folder, push the project to the repository's `main` branch:

   ```sh
   git init -b main
   git add .
   git commit -m "Doc Style Lens"
   git remote add origin https://github.com/<account>/<repository>.git
   git push -u origin main
   ```

4. On GitHub, go to **Settings** > **Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
5. Go to **Actions** and open the **Verify and publish** workflow run. If the run started before you changed the Pages source, select **Re-run all jobs**.
6. When the run finishes, the site address appears in the **publish** job and on the **Pages** settings page. It's usually `https://<account>.github.io/<repository>/`.

## How updates work

The workflow in `.github/workflows/pages.yml` runs on every push to `main`:

1. It rebuilds the app from the sources with `compile.py`.
2. It reports a warning if the rebuild differs from the committed build files. The compressed ZIP and PNG files can differ by a few bytes between operating systems. If you see the warning, run `python3 verify.py` locally and commit the outputs.
3. It runs `python3 verify.py`. If any check fails, nothing is published.
4. It publishes `app/site`.

Pull requests run the same checks without publishing.

When writers next open the site while they're online, they get the new version. An installed app picks up the new version the next time it opens while online.

## Install the app and use it offline

In Chrome or Edge, open the site and select the install icon in the address bar, or go to **Settings** in Doc Style Lens and select **Install as an app**. In Safari on a Mac, choose **File** > **Add to Dock**.

After the first visit, the app opens without a network connection.

## Use a custom domain (optional)

You need a domain or subdomain that you control, such as `styles.example.com`.

1. At your DNS provider, add a `CNAME` record that points the subdomain to `<account>.github.io`.
2. On GitHub, go to **Settings** > **Pages**. Under **Custom domain**, enter the domain and select **Save**.
3. When the DNS check passes, select **Enforce HTTPS**.

With GitHub Actions publishing, you don't need a `CNAME` file in the repository. To protect the domain, you can also verify it in your GitHub account or organization settings under **Pages**.

## Troubleshoot

| Problem | What to do |
|---|---|
| The workflow fails at **Run all checks**. | Open the log to find the failing test. Run `python3 verify.py` locally, fix the problem, and push again. |
| The site shows an older version. | Reload the page while online. An installed app updates the next time it opens online. |
| The install icon doesn't appear. | Open the site over HTTPS, not from a downloaded file. Some browsers, such as Firefox on desktop, don't install web apps. |
| Settings aren't remembered. | Check **Saved on this device** in Settings. Private browsing windows and some browser policies block saving. |
