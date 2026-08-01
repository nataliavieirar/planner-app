# Como publicar seu Planner como um app de verdade (gratuito)

Este pacote contém todo o código do seu Planner de Vagas & Estudos, pronto para
virar um site/app independente, acessível de qualquer lugar por um link.

## Passo a passo — Vercel (mais simples, gratuito)

### 1. Crie uma conta
Acesse **vercel.com** e crie uma conta gratuita (pode entrar com Google, GitHub
ou e-mail).

### 2. Suba o projeto
Você tem duas formas de fazer isso:

**Opção A — Arrastar e soltar (mais fácil, sem GitHub)**
1. No painel do Vercel, clique em **"Add New..."** → **"Project"**
2. Procure a opção de **importar uma pasta local** ou arrastar os arquivos
   (o Vercel também aceita você simplesmente arrastar a pasta descompactada
   deste projeto na área de upload)
3. O Vercel detecta automaticamente que é um projeto Vite/React
4. Clique em **"Deploy"**

**Opção B — Via GitHub (recomendado se quiser atualizar depois)**
1. Crie uma conta gratuita em **github.com**, se ainda não tiver
2. Crie um novo repositório (pode ser privado)
3. Suba todos os arquivos desta pasta para o repositório
   (o GitHub tem um botão "Upload files" que aceita arrastar e soltar,
   sem precisar usar linha de comando)
4. Volte ao Vercel, clique em **"Add New..." → "Project"**
5. Conecte sua conta do GitHub e selecione o repositório que você criou
6. O Vercel detecta automaticamente as configurações (Framework: Vite)
7. Clique em **"Deploy"**

### 3. Pronto!
Em cerca de 1 minuto, o Vercel te dá um link tipo:

```
https://planner-vagas-estudos.vercel.app
```

Esse link já é o seu app, funcionando de verdade, independente do Claude.

## Como instalar no celular como se fosse um app

1. Abra o link acima no navegador do celular (Chrome no Android, Safari no
   iPhone)
2. Toque no menu (três pontinhos no Chrome, ou o botão de compartilhar no
   Safari)
3. Toque em **"Adicionar à tela inicial"**
4. Pronto — vai aparecer um ícone na sua tela inicial que abre o Planner em
   tela cheia, como um app nativo

## Importante sobre os dados

Este app salva os dados **no navegador do seu próprio celular/computador**
(chamado de localStorage). Isso significa:

- Os dados ficam salvos mesmo se você fechar o navegador
- **Mas** se você limpar os dados de navegação do celular, ou usar em outro
  aparelho, os dados não aparecem lá — cada aparelho/navegador tem os seus
- Não há um "servidor" guardando seus dados — tudo fica local, o que é bom
  para privacidade, mas significa que não sincroniza entre celular e
  computador automaticamente

Se quiser sincronização entre aparelhos no futuro, dá para evoluir o projeto
com um banco de dados simples (posso te ajudar com isso depois, se quiser).

## Se precisar mexer no código depois

Se quiser me pedir ajustes de cor, texto ou funcionalidade no futuro, é só
voltar nesta conversa e pedir — eu atualizo o código e te mando os arquivos
novos para você repetir o processo de subir no Vercel (leva menos de 2
minutos da segunda vez em diante).
