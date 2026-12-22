from pathlib import Path
import json

def assert_accessible(page, repo, name):
    page.add_script_tag(path=str(repo / 'node_modules/axe-core/axe.min.js'))
    # Fade-in animations lower the opacity, so contrast is only valid once they end.
    page.wait_for_function("""() => document.getAnimations().every(a =>
        a.playState !== 'running' || a.effect?.getComputedTiming().endTime === Infinity)""")
    violations = page.evaluate("""async () => (await axe.run(document, {
        runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa']}
    })).violations.map(v => ({id: v.id, impact: v.impact,
        nodes: v.nodes.map(n => ({target: n.target, summary: n.failureSummary}))}))""")
    artifacts = repo / 'e2e/artifacts'
    artifacts.mkdir(exist_ok=True)
    (artifacts / (name + '-a11y.json')).write_text(json.dumps(violations, ensure_ascii=False, indent=2))
    assert not violations, violations
