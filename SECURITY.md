# Security and privacy

## Supported version

Security and privacy fixes target the latest `main` branch.

## Report privately

Please do not open a public issue for a vulnerability that could expose local images or enable script injection. Use GitHub's private vulnerability reporting when available.

## Privacy model

The static web tool previews selected images with `URL.createObjectURL`. It has no upload endpoint, analytics, cookies, account system, or runtime third-party requests. User-entered custom targets are rendered with DOM text properties rather than HTML injection.

This repository does not provide face swapping, voice cloning, identity verification, or biometric processing.

