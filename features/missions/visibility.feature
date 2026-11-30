Funcionalidade: Visibilidade da tela de missões e suas abas de “para meu pet” e “para mim”.

Cenário: Visualização da tela de missões:

Dado que o usuário esteja logado no app
E idependente do seu plano de assinatura
Quando acessar o app
Então a tela de Missões (via menu da tabbar) deve estar visível para ele poder acessar.

Cenário: Visualização da aba “Para meu pet” para usuário do plano essencial:

Dado que o usuário esteja logado no app
E seja assinante do plano essencial
Quando acessa a tela de missões
Então a aba “para meu pet” deve aparecer como desabilitada;

Cenário: Visualização da aba “Para meu pet” para usuário do plano vida plena:

Dado que o usuário esteja logado no app
E seja assinante do plano vida plena
Quando acessar a tela de missões
Então a aba “para meu pet” deve aparecer como habilitada;

Cenário: Visualização da aba “para mim”.

Dado que o usuário esteja logado no app
E idependente do seu plano de assinatura
Quando acessar a Tela de Missões;
Então a aba “para mim” deve aparecer como habilitada;