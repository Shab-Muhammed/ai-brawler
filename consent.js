// Cookie banner: Vercel Web Analytics loads only after "Accept"
(() => {
    let choice;
    try { choice = localStorage.getItem('consent'); } catch {}

    function load() {
        window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
        const script = document.createElement('script');
        script.defer = true; script.src = '/_vercel/insights/script.js';
        document.head.append(script);
    }

    function banner() {
        if (document.getElementById('consent')) return;
        const box = document.createElement('div');
        box.id = 'consent';
        box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Cookie choice');
        box.innerHTML = `<style>
#consent{position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:55;max-width:560px;margin:0 auto;padding:16px;border-radius:18px;background:#fff;color:#1d1d1f;border:1px solid #d2d2d7;font:14px/1.5 -apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;text-align:left}
#consent p{margin:0 0 12px;color:inherit}
#consent a{color:#0066cc;text-decoration:underline}
#consent div{display:flex;gap:8px}
#consent button{flex:1;min-height:44px;border-radius:980px;border:1px solid #0071e3;background:#0071e3;color:#fff;font:600 14px inherit;cursor:pointer}
@media(prefers-color-scheme:dark){#consent{background:#1d1d1f;color:#f5f5f7;border-color:#38383a}#consent a{color:#2997ff}}
@media print{#consent{display:none}}
</style>
<p>Can we count visits with Vercel Analytics? It sets no cookies. The site also saves your tag and report in your browser so it works. <a href="/privacy.html">Privacy</a></p>
<div><button type="button" data-v="yes">Accept</button><button type="button" data-v="no">Decline</button></div>`;
        box.onclick = e => {
            const value = e.target.dataset.v;
            if (!value) return;
            const before = choice;
            choice = value;
            try { localStorage.setItem('consent', value); } catch {}
            box.remove();
            if (value === 'yes' && before !== 'yes') load();
            if (value === 'no' && before === 'yes') location.reload(); // stops the loaded script
        };
        document.body.append(box);
    }

    if (choice === 'yes') load();
    else if (choice !== 'no') banner();
    document.querySelectorAll('[data-consent]').forEach(b => b.onclick = banner);
})();
