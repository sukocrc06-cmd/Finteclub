// ============================================================
//  _worker.js — Cloudflare Workers entry point (router)
//  API isteklerini ilgili handler'a yönlendirir,
//  geri kalan her şeyi statik asset olarak sunar.
// ============================================================

import { onRequest as adminLogin } from './functions/api/admin-login.js';
import { onRequest as adminRead } from './functions/api/admin-read.js';
import { onRequest as adminWrite } from './functions/api/admin-write.js';
import { onRequest as adminUpload } from './functions/api/admin-upload.js';
import { onRequest as submitMembership } from './functions/api/submit-membership.js';
import { onRequest as submitQuestion } from './functions/api/submit-question.js';

const SUB_PROJECTS = {
    demo: 'REKABET',
    fintelig: 'FINTELIG',
};

function matchSubProject(path) {
    const m = path.match(/^\/([^\/]+)(\/.*)?$/);
    if (!m) return null;
    let seg;
    try { seg = decodeURIComponent(m[1]); } catch (e) { seg = m[1]; }
    const norm = seg.toLowerCase().replace(/i\u0307/g, 'i').replace(/\u0131/g, 'i');
    const binding = SUB_PROJECTS[norm];
    if (!binding) return null;
    const rest = m[2] || '';
    return { name: norm, binding, rest, canonical: m[1] === norm && rest.startsWith('/') };
}

const routes = {
    '/api/admin-login': adminLogin,
    '/api/admin-read': adminRead,
    '/api/admin-write': adminWrite,
    '/api/admin-upload': adminUpload,
    '/api/submit-membership': submitMembership,
    '/api/submit-question': submitQuestion,
};

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const path = url.pathname;

        // Alt projeler (Vercel'deki vercel.json yönlendirmelerinin karşılığı):
        //   /demo/...     -> rekabet-testi Worker'ı (service binding: REKABET)
        //   /fintelig/... -> adm-n Worker'ı        (service binding: FINTELIG)
        // Büyük/küçük harf ve Türkçe İ/ı farkı gözetmez: /Demo, /FİNTELİG vs.
        // hepsi doğru adrese yönlendirilir.
        const sub = matchSubProject(path);
        if (sub) {
            if (!sub.canonical) {
                url.pathname = '/' + sub.name + (sub.rest || '/');
                return Response.redirect(url.toString(), 302);
            }
            return env[sub.binding].fetch(request);
        }

        // API route mu?
        const handler = routes[path];
        if (handler) {
            try {
                return await handler({ request, env, ctx });
            } catch (e) {
                return new Response(JSON.stringify({ error: e.message }), {
                    status: 500,
                    headers: { 'Content-Type': 'application/json' }
                });
            }
        }

        // Değilse statik dosya sun
        return env.ASSETS.fetch(request);
    }
};
