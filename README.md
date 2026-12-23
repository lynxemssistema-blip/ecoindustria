# Eco Indústria — Site Estático (`ecoindustria.com.br`)

Página institucional estática desenvolvida para a **Eco Indústria** (corte e dobra de chapa, pintura eletrostática e chaparia para painéis elétricos e transformadores), pronta para publicação na **Hostinger**.

## Estrutura de Branches

- **`main`**: código-fonte completo (`src/`, `public/`, `index.html`, `package.json`, `scripts/`).
- **`publicacao`**: contém **somente** os arquivos finais compilados (`index.html`, `assets/`, `.htaccess`, `robots.txt`, `sitemap.xml`, `favicon.png`) prontos para o `public_html` da Hostinger.

## Como editar dados e fotos

- **Dados de contato (WhatsApp, telefone, e-mail, endereço, horário):** edite apenas `src/js/config.js`.
- **Fotos da galeria e serviços:** substitua os arquivos `.webp` dentro de `public/assets/img/` mantendo os mesmos nomes.
- **Logotipos:** `public/assets/logo-eco.png` (fundos claros) e `public/assets/logo-eco-white.png` (fundos escuros).

## Comandos

```bash
# Instalar dependências
npm install

# Rodar localmente em desenvolvimento
npm run dev

# Gerar build estático na pasta dist/
npm run build

# Compilar e atualizar automaticamente a branch "publicacao"
npm run publish:branch

# Enviar as duas branches para o GitHub
git push -u origin main
git push -u origin publicacao
```

## Publicação na Hostinger (via Git)

1. Acesse o **hPanel** da Hostinger → selecione o domínio `ecoindustria.com.br`.
2. Vá em **Avançado → GIT**.
3. Preencha:
   - **Repositório:** `https://github.com/lynxemssistema-blip/ecoindustria.git`
   - **Branch:** `publicacao`
   - **Diretório de instalação:** deixe em branco (para publicar diretamente em `public_html`).
4. Clique em **Criar** e depois em **Implantar** (ou ative a implantação automática via Webhook).
