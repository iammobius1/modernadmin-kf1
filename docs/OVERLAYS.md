# Advanced: persistent filesystem overlays

Most users should follow [ordinary installation](INSTALL.md). This page is only for existing
deployments with a shared read-only KF tree and per-instance writable overlays. ModernAdmin
does not require Podman, Docker or a particular host directory structure.

Stop the affected game/container and ensure its overlay is unmounted. Do not edit lower, upper
or work directories behind a mounted overlay. Keep the shared lower tree unchanged.

For an example lower tree `/srv/kf/base` and upper `/srv/kf/instances/example/upper`, target
`upper/Web/ServerAdmin/rootframe.htm`. If absent, creating it overrides the lower template;
removing it later reveals the original. Record whether the file existed before installation.
All other stock templates continue to come from the lower tree.

The optional helper handles this distinction:

```sh
node tools/install.cjs plan --web-root /srv/kf/instances/example/upper/Web --base-web-root /srv/kf/base/Web --backup /srv/kf-backups/example-modernadmin-001
node tools/install.cjs install --web-root /srv/kf/instances/example/upper/Web --base-web-root /srv/kf/base/Web --backup /srv/kf-backups/example-modernadmin-001 --server-stopped
```

Run as the instance file owner. Preserve UID mappings when copying manually. The helper does
not configure rootless containers or mappings. Start only the affected instance after installing.

Restore with the same `--web-root` and backup. A new upper file is removed rather than replaced
with a duplicate lower file. The recorded lower checksum is checked; a changed lower file
causes refusal. Empty parent directories may remain.

Whiteouts, opaque directories, xattrs, security labels and unusual mounts need deployment-specific
review. Disposable container filesystems require a persistent mount or reproducible image setup;
copying into a running container may lose the UI when it is recreated.
