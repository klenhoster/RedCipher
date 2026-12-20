# Publishing a release (maintainers)

Releases are built automatically by GitHub Actions on a Windows machine, so users never need Node.js or npm.

## One-time setup
1. Create a **public** repository on GitHub (the README links assume `klenhoster/redcipher`; change the links if yours differs).
2. In the repo go to **Settings → Actions → General → Workflow permissions** and choose **Read and write permissions**.
3. Push the project:
   ```bash
   git init
   git add .
   git commit -m "Initial release"
   git branch -M main
   git remote add origin https://github.com/klenhoster/redcipher.git
   git push -u origin main
   ```

## Each release
1. Bump `"version"` in `package.json` (for example `0.3.1`) and commit.
2. Tag and push:
   ```bash
   git tag v0.3.1
   git push origin v0.3.1
   ```
3. Open the **Actions** tab and watch **Release**. When it finishes (about 5–10 minutes) the installer and portable `.exe` appear under **Releases**.

You can also run the workflow by hand (Actions → Release → *Run workflow*) to get the `.exe` files as a downloadable build artifact without publishing a release.

## Notes
- The tag version should match `package.json` so file names are right.
- The build runs the type-check and database tests first. If they fail, nothing is published.
- The `.exe` files are not code-signed, so Windows SmartScreen shows a warning until you add a signing certificate.
