"""Build and test a temporary copy without changing saved release files."""
from pathlib import Path
import tempfile, shutil, subprocess, sys
src=Path(__file__).resolve().parent/'app'
with tempfile.TemporaryDirectory() as tmp:
    work=Path(tmp)/'app'
    shutil.copytree(src,work,ignore=shutil.ignore_patterns('*.zip','__pycache__'))
    outputs=('inventory.json','docstylelens.html','docstylelens.zip')
    for name in outputs:
        (work/name).unlink(missing_ok=True)
    shutil.rmtree(work/'site',ignore_errors=True)
    for script in ('compile.py','cases.js','regression.js','context-test.js','format-test.js','ui-test.js','changes-test.cjs','writer-test.cjs','word-export-test.cjs','editorial-test.cjs','editorial-ui-test.cjs','profiles-test.cjs','profiles-ui-test.cjs','workspace-test.cjs','review-ui-test.cjs','review-flow-test.cjs','rules-ui-test.cjs','device-ui-test.cjs','preview-test.cjs','markdown-edit-test.cjs','markdown-edit-ui-test.cjs','compose-test.cjs','compose-ui-test.cjs','bulk-ui-test.cjs','clipboard-ui-test.cjs','topbar-ui-test.cjs','start-ui-test.cjs','help-tour-ui-test.cjs','drafts-test.cjs','compare-test.cjs','ai-test.cjs','coverage-ui-test.cjs','coverage.js','contrast-test.cjs','heading-case-test.cjs','please-test.cjs','unexported-test.cjs','word-summary-test.cjs','rule-limits-test.cjs','google-test.cjs','google-ui-test.cjs','openapi-test.cjs','openapi-check-test.cjs','api-style-test.cjs','openapi-add-test.cjs','structure-test.cjs','structure-ui-test.cjs','quiz-test.cjs','quiz-document-test.cjs','quiz-ui-test.cjs','browser-test.cjs'):
        subprocess.run([sys.executable if script.endswith('.py') else 'node',script],cwd=work,check=True)
    for name in outputs:
        if (work/name).read_bytes()!=(src/name).read_bytes():
            sys.exit(f'Tests passed but {name} differs from the rebuild. Inspect the changes before release.')
    # The online build for GitHub Pages must also match file for file.
    names=sorted(p.name for p in (src/'site').iterdir())
    if names!=sorted(p.name for p in (work/'site').iterdir()):
        sys.exit('Tests passed but the site folder has different files from the rebuild.')
    for name in names:
        if (work/'site'/name).read_bytes()!=(src/'site'/name).read_bytes():
            sys.exit(f'Tests passed but site/{name} differs from the rebuild. Inspect the changes before release.')
    print('Verified identical inventory, standalone HTML, portable ZIP, online site, and automated checks.')
