# Cardápio de Natal — Dragoste Confeitaria

Cardápio digital de Natal da Dragoste Confeitaria Artesanal. Site estático em HTML, CSS e JavaScript puro, sem build.

## Versões

- **Principal:** `index.html` (endereço raiz do site).
- **Versão 2:** `v2.html`, acessível em `/v2` — faixas verdes com a foto na ponta. Usa os mesmos dados de `js/products.js`, então produtos, preços e fotos mudam nas duas ao mesmo tempo.

## Como editar

- **Produtos, preços e fotos:** `js/products.js`. Cada item do array vira um card automaticamente; a foto alterna esquerda/direita sozinha.
- **Contato (WhatsApp, Instagram):** objeto `contact` no mesmo arquivo.
- **Fotos:** `assets/products/` (quadradas, ~600×600 px).
- **Visual:** `css/style.css` (principal), `css/v2.css` (versão 2), `css/zoom.css` (foto ampliada, nas duas).

## Rodar localmente

Abra `index.html` no navegador, ou sirva a pasta:

```
npx serve .
```

## Publicação

Hospedado na Vercel como site estático (sem comando de build, diretório de saída = raiz).
