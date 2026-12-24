# Common-password blocklist: provenance

- **Source:** SecLists, <https://github.com/danielmiessler/SecLists>
- **Version:** commit `9e869e944d309a0e779d73be15ad9aae8797601f`
- **Retrieved:** 2026-12-19
- **License:** MIT (copy in [LICENSE](LICENSE))
- **Source files** (under `Passwords/Common-Credentials/`), with SHA-256:
  - `xato-net-10-million-passwords-1000000.txt`:
    `424a3e03a17df0a2bc2b3ca749d81b04e79d59cb7aeec8876a5a3f308d0caf51`
  - `Pwdb_top-1000000.txt`:
    `e9a88f67aafe65496682dc374559ee714e978bee50314767494c3e37a18c9fc8`
  - `100k-most-used-passwords-NCSC.txt`:
    `c2e5696882c603b76bb67a47ee970897e5a76fc4c3f5547abe3d0ca340c576e0`
- **Processing applied:** each line NFKC-normalized and lower-cased; entries
  under 15 code points removed (the length rule already rejects them); entries
  with undecodable characters removed; duplicates removed; sorted.
- **Entries:** 16049

## Limits

The list holds common passwords, not all breached ones. A breached but uncommon
password is accepted. The lists carry offensive strings, as real password
corpora do; they are data and are never displayed.

## Updating

Download the three source files and `LICENSE` at a newer SecLists commit, apply
the processing above, then update the commit, date, checksums and entry count.
