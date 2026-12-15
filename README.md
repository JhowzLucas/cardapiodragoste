# Cardápio de Natal — Dragoste Confeitaria

Cardápio digital de Natal da Dragoste Confeitaria Artesanal. Site estático em HTML, CSS e JavaScript puro, sem build.

## Como editar

- **Produtos, preços e fotos:** `js/products.js`. Cada item do array vira um card automaticamente; a foto alterna esquerda/direita sozinha.
- **Contato (WhatsApp, Instagram):** objeto `contact` no mesmo arquivo.
- **Fotos:** `assets/products/` (quadradas, ~600×600 px).
- **Visual:** `css/style.css`.

## Rodar localmente

Abra `index.html` no navegador, ou sirva a pasta:

```
npx serve .
```

## Publicação

Hospedado na Vercel como site estático (sem comando de build, diretório de saída = raiz).
