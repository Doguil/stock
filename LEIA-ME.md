# STOCKIUM CARS: colocar online
1. Crie um projeto em supabase.com.
2. Em Authentication, **desative o registo de novos utilizadores** e crie o seu utilizador (Users > Add user).
3. No SQL Editor, execute `schema.sql` (com o seu email na última linha).
4. Preencha `config.js`: URL e chave anon do projeto, WhatsApp, Instagram, etc.
5. Publique a pasta num alojamento estático (Netlify, Vercel, Cloudflare Pages).
6. Em Authentication > URL Configuration, defina o endereço do site e adicione `https://o-seu-dominio/admin.html` aos Redirect URLs.
7. O painel está em `/admin.html`.

## Teste antes de divulgar
- Entrar, recuperar palavra-passe e terminar sessão.
- Criar um rascunho (não deve aparecer no site) e publicá-lo.
- Carregar, ordenar e remover fotografias; editar e eliminar o anúncio.
- Abrir os botões de WhatsApp e Instagram num telemóvel.

## Limites desta versão
- As páginas são geradas no navegador: o SEO é básico e a pré-visualização da ligação nas redes sociais não mostra a foto do carro. Próximo passo: pré-renderização e sitemap.
- O formulário de contacto envia a mensagem pelo WhatsApp.

## Experimentar sem Supabase
Extraia o zip, abra `admin.html` e entre com `demo@stockium.example` / `Demo-Stockium-2026`.
Os anúncios ficam apenas nesse navegador. Este acesso deixa de funcionar quando configurar o Supabase.
