# WAG/KLN source recovery checkpoint

Recovered campus content and original captured media are stored in checksummed binary parts under each campus. Run `python3 tools/restore-campus-source.py --verify-only` to check both, or omit `--verify-only` to restore content, config and public assets. This is a recovery checkpoint, not a deployable website. Both campus entry points and Hadapsar remain untouched. Missing source media still require recovery; no Hadapsar media substitution. Marketing integrations stay disabled in the captured configuration.
